import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import styles from '../SentencePickingPractice/index.module.scss'
import classNames from 'classnames'
import RecordButton from '../RecordButton'
import { useAudio, useLatest } from 'react-use'
import { Alert, Divider, message, Skeleton, Tooltip } from 'antd'
import {
  SENTENCE_PICKING_PRACTICE_ATTEMPT_MAX,
  SENTENCE_PICKING_PRACTICE_AUTO_START_DELAY_MS,
  SENTENCE_PICKING_PRACTICE_GO_NEXT_DELAY_MS,
  SENTENCE_PICKING_PRACTICE_ANSWERING_MAX_DURATION_MS,
  SENTENCE_PICKING_PRACTICE_RECORD_AUDIO_SILENCE_TIMEOUT_MS,
  SENTENCE_PICKING_PRACTICE_RETRY_DELAY_MS,
  SentencePickingPractices,
  Tasks,
  SentencePickingPracticeKeys,
  TaskStatus,
} from '../../constant'
import RecordRTC from 'recordrtc'
import {
  checkMicrophone,
  ErrorKey,
  errorMessages,
  getSupportedRecordingMimeTypes,
} from '~/utils/recordUtils'
import { differenceInSeconds, millisecondsToSeconds } from 'date-fns'
import {
  CompatibleSpeechGrammarList,
  CompatibleSpeechRecognition,
  isSupportSpeechRecognition,
} from '~/utils/recognitionUtils'
import {
  ArrowRightOutlined,
  CheckOutlined,
  CloseOutlined,
  LoadingOutlined,
  SyncOutlined,
} from '@ant-design/icons'
import {
  useCallGetWordSentenceOptions,
  useCallGetWordTaskState,
  useCallSkipTask,
  useCallUploadWordSentencePickingUsage,
} from '~/api/call/studentPlatform/callVocabBankApi'
import { useSelector } from 'react-redux'
import { selectVocabBank, vocabBankActions } from '../../slice'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { useDispatch } from 'react-redux'
import Image from 'next/image'
// import imgTommy from '~/assets/images/tommy-thumb.png'
import imgMascot from '~/assets/images/vocab-trainer/mascot_on_court.png'
import { niceBytes, objectToFormData } from '~/utils/utils'
import WordScorePanel from '../WordScorePanel'
import { useSelectPracticingWordLatestPractice } from '../../utils'
import { useVocabBankSettings } from '~/pageComponents/settings/utils'
import useBreakpoints from '~/hooks/useBreakpoints'
import { useRollbar } from '@rollbar/react'

const placeholder = '-'

const isEnableSpeechRecognition = false

let chunks: Blob[] = []
let mediaRecorder: MediaRecorder | null = null
let recordingStartMs = 0
let recordingEndMs = 0

let stream: MediaStream | null = null
let recognition: InstanceType<typeof CompatibleSpeechRecognition> | null = null

export interface SentencePickingPracticeProps {
  name: SentencePickingPracticeKeys
  isShowActionGuiding?: boolean
  onAfterFinish?: Function
  onSkipWord?: Function
}

export default function SentencePickingPractice(
  props: SentencePickingPracticeProps,
) {
  const { name, isShowActionGuiding = true, onAfterFinish, onSkipWord } = props

  const dispatch = useDispatch()
  const breakpoints = useBreakpoints()
  const rollbar = useRollbar()

  const {
    call: callGetWordSentenceOptions,
    isLoading: isLoadingGetWordSentenceOptions,
  } = useCallGetWordSentenceOptions()
  const {
    call: callUploadWordSentencePickingUsage,
    isLoading: isLoadingUploadWordSentencePickingUsage,
  } = useCallUploadWordSentencePickingUsage()
  const { call: callGetWordTaskState, isLoading: isLoadingGetWordTaskState } =
    useCallGetWordTaskState()
  const { call: callSkipTask, isLoading: isLoadingSkipTask } = useCallSkipTask()
  useEffect(() => {
    dispatch(vocabBankActions.setState({ isSkippingTask: isLoadingSkipTask }))
  }, [dispatch, isLoadingSkipTask])

  const taskKey = Tasks[name]?.taskKey || ''
  const latestPractice = useSelectPracticingWordLatestPractice(taskKey)

  // const { userSetting } = useSelector(selectAppStudentPlatform)
  const { vocabBankSettings } = useVocabBankSettings()

  const isAutoStartAnswering = !!vocabBankSettings['AutoStartAnswering']
  const latestIsAutoStartAnswering = useLatest(isAutoStartAnswering)

  const practiceDurationRecorderRef = useRef<Date | null>(null)

  const recordingMimeTypeRef = useRef('')

  const {
    practicingLevelId,
    practicingLevel,
    practicingWordId,
    practicingWord,
    practicingWordProgress,
    taskWordSentencePicking,
  } = useSelector(selectVocabBank)

  const guidingSentence =
    Tasks[SentencePickingPractices.WordUsage.key].taskKey === taskKey
      ? `Pick the sentence that uses the new word correctly, then read it aloud!`
      : [
            Tasks[SentencePickingPractices.WordSpelling1.key].taskKey,
            Tasks[SentencePickingPractices.WordSpelling2.key].taskKey,
          ].includes(taskKey)
        ? `Look for the sentence that spells the new word correctly—then say it out loud!`
        : ``

  // const word = 'advocacy'

  // const [sentences, setSentences] = useState([
  //   { content: `The advocacy on TV sells toys.` },
  //   { content: `He gave me good advocacy about school.` },
  //   { content: `Our advocacy is for clean water.` },
  //   { content: `Her advocacy helps children learn.` },
  // ])
  // const [correctSentenceIndex, setCorrectSentenceIndex] = useState(-1)
  const sentences = useMemo(() => {
    return Array.isArray(taskWordSentencePicking) ? taskWordSentencePicking : []
  }, [taskWordSentencePicking])
  const correctSentenceIndex = sentences.findIndex((item) => item.isCorrect)
  const [readSentenceIndex, setReadSentenceIndex] = useState(-1)

  const latestSentences = useLatest(sentences)

  const [hasAnswered, setHasAnswered] = useState(false)
  const [isAnswerCorrect, setIsAnswerCorrect] = useState(false)
  // const hasAnswered = -1 !== readSentenceIndex
  // const isAnswerCorrect =
  //   readSentenceIndex >= 0 && readSentenceIndex === correctSentenceIndex

  const lastAttemptIndex =
    'number' === typeof practicingWordProgress?.[taskKey]?.attempted
      ? practicingWordProgress?.[taskKey]?.attempted
      : -1
  const currentAttemptIndex = lastAttemptIndex + 1

  const latestCurrentAttemptIndex = useLatest(currentAttemptIndex)

  const timerStartRef = useRef<NodeJS.Timeout | null>(null)
  const timerStartIntervalMs = 1 * 1000
  const timerStartDurationMaxMs = SENTENCE_PICKING_PRACTICE_AUTO_START_DELAY_MS
  const [timerStartDurationMs, setTimerStartDurationMs] = useState(0)
  const timerStartDurationSec = millisecondsToSeconds(timerStartDurationMs)
  const timerStartRestDurationSec = millisecondsToSeconds(
    timerStartDurationMaxMs - timerStartDurationMs,
  )

  const timerAnsweringRef = useRef<NodeJS.Timeout | null>(null)
  const timerAnsweringIntervalMs = 1 * 1000
  const answeringDurationMaxMs =
    SENTENCE_PICKING_PRACTICE_ANSWERING_MAX_DURATION_MS
  const [answeringDurationMs, setAnsweringDurationMs] = useState(0)
  const answeringDurationSec = millisecondsToSeconds(answeringDurationMs)
  const restAnsweringDurationSec = millisecondsToSeconds(
    answeringDurationMaxMs - answeringDurationMs,
  )

  const timerDetectSilenceRef = useRef<NodeJS.Timeout | null>(null)
  const timerDetectSilenceDurationMaxMs =
    SENTENCE_PICKING_PRACTICE_RECORD_AUDIO_SILENCE_TIMEOUT_MS

  const timerRetryRef = useRef<NodeJS.Timeout | null>(null)
  const timerRetryIntervalMs = 1 * 1000
  const timerRetryDurationMaxMs = SENTENCE_PICKING_PRACTICE_RETRY_DELAY_MS
  const [timerRetryDurationMs, setTimerRetryDurationMs] = useState(0)
  const timerRetryDurationSec = millisecondsToSeconds(timerRetryDurationMs)
  const timerRetryRestDurationSec = millisecondsToSeconds(
    timerRetryDurationMaxMs - timerRetryDurationMs,
  )

  const timerGoNextRef = useRef<NodeJS.Timeout | null>(null)
  const timerGoNextIntervalMs = 1 * 1000
  const timerGoNextDurationMaxMs = SENTENCE_PICKING_PRACTICE_GO_NEXT_DELAY_MS
  const [timerGoNextDurationMs, setTimerGoNextDurationMs] = useState(0)
  const timerGoNextDurationSec = millisecondsToSeconds(timerGoNextDurationMs)
  const timerGoNextRestDurationSec = millisecondsToSeconds(
    timerGoNextDurationMaxMs - timerGoNextDurationMs,
  )

  const isRecordStoppedByCancelRef = useRef(false)

  // const recordingStartMsRef = useRef(0)
  // const recordingEndMsRef = useRef(0)
  // const chunksRef = useRef<Blob[]>([])
  // const recorderRef = useRef<MediaRecorder | null>(null)
  // const streamRef = useRef<MediaStream | null>(null)
  // const recognitionRef = useRef<InstanceType<
  //   typeof CompatibleSpeechRecognition
  // > | null>(null)

  const supportSpeechRecognition = isSupportSpeechRecognition()

  const [
    audioRecorded,
    stateAudioRecorded,
    controlsAudioRecorded,
    refAudioRecorded,
  ] = useAudio({
    src: '',
  })

  const [isRecordingUserAudio, setIsRecordingUserAudio] = useState(false)
  // const [isAssessingUserAudio, setIsAssessingUserAudio] = useState(false)
  const isAssessingUserAudio =
    isLoadingUploadWordSentencePickingUsage || isLoadingGetWordTaskState

  const latestIsRecordingUserAudio = useLatest(isRecordingUserAudio)

  const [isCountingDownStart, setIsCountingDownStart] = useState(false)
  const [isCountingDownAnswering, setIsCountingDownAnswering] = useState(false)
  const [isCountingDownRetry, setIsCountingDownRetry] = useState(false)
  const [isCountingDownGoNext, setIsCountingDownGoNext] = useState(false)

  const latestIsCountingDownStart = useLatest(isCountingDownStart)
  const latestIsCountingDownAnswering = useLatest(isCountingDownAnswering)
  const latestIsCountingDownRetry = useLatest(isCountingDownRetry)
  const latestIsCountingDownGoNext = useLatest(isCountingDownGoNext)

  const [isSkipped, setIsSkipped] = useState(false)

  const fetchSentences = useCallback(async () => {
    const msgKey = Date.now().toString()
    const taskType = Object.values(SentencePickingPractices).find(
      ({ key }) => name === key,
    )?.apiKey
    if (!taskType) {
      return
    }
    try {
      const reqData = {
        vocabWordId: practicingWordId,
        taskType,
      }
      const result = await callGetWordSentenceOptions(reqData)
      console.log('callGetWordSentenceOptions', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode || !data) {
        throw new Error(error?.message)
      }
      dispatch(vocabBankActions.setState({ taskWordSentencePicking: data }))
      practiceDurationRecorderRef.current = new Date()
    } catch (err: any) {
      message.error({
        content: err?.message || `Request failed`,
        key: msgKey,
      })
    }
  }, [callGetWordSentenceOptions, dispatch, name, practicingWordId])

  const onNext = useCallback(() => {
    onAfterFinish?.()
  }, [onAfterFinish])

  const startTimerGoNextDurationCounting = useCallback(() => {
    endTimerGoNextDurationCounting()
    setIsCountingDownGoNext(true)
    timerGoNextRef.current = setTimeout(() => {
      setIsCountingDownGoNext(false)
      setTimerGoNextDurationMs((prev) => {
        const newDuration = prev + timerGoNextIntervalMs
        if (newDuration >= timerGoNextDurationMaxMs) {
          onNext()
        } else {
          startTimerGoNextDurationCounting()
        }
        return newDuration
      })
    }, timerGoNextIntervalMs)
  }, [timerGoNextDurationMaxMs, timerGoNextIntervalMs, onNext])
  const endTimerGoNextDurationCounting = () => {
    if (timerGoNextRef.current) {
      clearTimeout(timerGoNextRef.current)
      setIsCountingDownGoNext(false)
    }
  }

  const startRecording = useCallback(async () => {
    chunks = []
    if (!mediaRecorder) {
      stream = await checkMicrophone()
      const mimeType = getSupportedRecordingMimeTypes()[0] || ''
      console.log('recording with mimeType', mimeType)
      recordingMimeTypeRef.current = mimeType
      mediaRecorder = new MediaRecorder(stream, {
        mimeType,
      })
      mediaRecorder.addEventListener(
        'dataavailable',
        handleMediaRecorderDataAvailable,
      )
      mediaRecorder.addEventListener('error', handleMediaRecorderError)
      mediaRecorder.addEventListener('pause', handleMediaRecorderPause)
      mediaRecorder.addEventListener('resume', handleMediaRecorderResume)
      mediaRecorder.addEventListener('start', handleMediaRecorderStart)
      mediaRecorder.addEventListener('stop', handleMediaRecorderStop)
    }
    mediaRecorder.start()
  }, [])

  const stopRecording = useCallback(() => {
    isRecordStoppedByCancelRef.current = false
    mediaRecorder?.stop()
  }, [])

  const cancelRecording = useCallback(() => {
    isRecordStoppedByCancelRef.current = true
    mediaRecorder?.stop()
  }, [])

  const onAnswered = useCallback(() => {
    stopRecording()
  }, [stopRecording])

  const startTimerAnsweringDurationCounting = useCallback(() => {
    endTimerAnsweringDurationCounting()
    setIsCountingDownAnswering(true)
    timerAnsweringRef.current = setTimeout(() => {
      setIsCountingDownAnswering(false)
      setAnsweringDurationMs((prev) => {
        const newDuration = prev + timerAnsweringIntervalMs
        if (newDuration >= answeringDurationMaxMs) {
          onAnswered()
        } else {
          startTimerAnsweringDurationCounting()
        }
        return newDuration
      })
    }, timerAnsweringIntervalMs)
  }, [answeringDurationMaxMs, timerAnsweringIntervalMs, onAnswered])
  const endTimerAnsweringDurationCounting = () => {
    const timer = timerAnsweringRef.current
    if (timer) {
      clearTimeout(timer)
      setIsCountingDownAnswering(false)
    }
  }

  const onRecordDone = useCallback(
    async (blob: Blob) => {
      const msgKey = Date.now().toString()
      try {
        // const formData = new FormData()
        // formData.append('file', blob, '.wav')
        const taskId = Tasks[name]?.taskId
        if (!taskId) {
          return
        }
        const costSeconds = practiceDurationRecorderRef.current
          ? differenceInSeconds(new Date(), practiceDurationRecorderRef.current)
          : 0
        const currentAttemptIndex = latestCurrentAttemptIndex.current
        const sentences = latestSentences.current
        const formData = objectToFormData({
          vocabWordId: practicingWordId,
          attempt: currentAttemptIndex,
          // file: blob,
          sentenceIds: sentences?.map((v) => v.id).join(','),
          taskId,
          roundId: practicingLevel?.currentRoundId,
          costSeconds,
        })
        formData.append(
          'file',
          blob,
          `.${recordingMimeTypeRef.current.split('/')[1]}`,
        )
        const reqData = formData
        const result = await callUploadWordSentencePickingUsage(reqData)
        console.log('callUploadWordSentencePickingUsage', reqData, result)
        const { data, statusCode, error } = result ?? {}
        practiceDurationRecorderRef.current = new Date()
        if (200 !== statusCode || !data) {
          message.error({
            content: error?.message || `Request failed`,
            key: msgKey,
          })
          throw new Error(error?.message)
        }
        if (false === data?.hasSpeech) {
          message.error({
            content: `No speech detected, please try again`,
            key: msgKey,
          })
          throw new Error(error?.message)
        }

        const reqDataWordProgress = {
          roundId: practicingLevel?.currentRoundId as number,
          vocabBankLevelId: practicingLevel?.id,
          vocabWordId: practicingWordId as number,
        }
        const resultWordProgress =
          await callGetWordTaskState(reqDataWordProgress)
        console.log(
          'callGetWordTaskState',
          reqDataWordProgress,
          resultWordProgress,
        )
        const {
          statusCode: statusCodeWordProgress,
          data: dataWordProgress,
          error: errorWordProgress,
        } = resultWordProgress ?? {}
        if (200 !== statusCodeWordProgress || !dataWordProgress) {
          message.error({
            content: errorWordProgress?.message || `Request failed`,
            key: msgKey,
          })
          throw new Error(errorWordProgress?.message)
        }
        dispatch(
          vocabBankActions.setState({
            practicingWordProgress: dataWordProgress,
          }),
        )

        const readSentenceIndex = sentences.findIndex(
          (v) =>
            data?.result?.closest_sentence ===
            v.sentence.replaceAll(
              /<b>|<\/b>|<B>|<\/B>|<br>|<\/br>|<Br>|<\/Br>/g,
              '',
            ),
        )
        const readSentence = sentences[readSentenceIndex]
        console.log(
          'readSentenceIndex',
          readSentenceIndex,
          data?.result?.closest_sentence,
          readSentence,
        )
        setReadSentenceIndex(readSentenceIndex)

        if (TaskStatus.Passed === data.status) {
          setHasAnswered(true)
          setIsAnswerCorrect(true)
          // setReadSentenceIndex(correctSentenceIndex)
        } else {
          if (TaskStatus.Failed === data.status) {
          }
          throw new Error()
        }
      } catch (err: any) {
        console.log('callUploadWordSentencePickingUsage err', err)
        setHasAnswered(true)
        setIsAnswerCorrect(false)
      }
    },
    [
      callGetWordTaskState,
      callUploadWordSentencePickingUsage,
      dispatch,
      latestCurrentAttemptIndex,
      latestSentences,
      name,
      practicingWordId,
      practicingLevel?.currentRoundId,
      practicingLevel?.id,
    ],
  )

  const onRecordingStart = useCallback(() => {
    console.log('onRecordingStart')
    recordingStartMs = Date.now()
    chunks = []

    setAnsweringDurationMs(0)
    startTimerAnsweringDurationCounting()
    setIsRecordingUserAudio(true)
  }, [startTimerAnsweringDurationCounting])

  const onRecordingStopped = useCallback(() => {
    console.log('onRecordingStopped')

    recordingEndMs = Date.now()
    const recordingDurationMs = recordingEndMs - recordingStartMs
    const recordingDuration = (recordingDurationMs / 1000).toFixed(1)
    console.log('recordingDuration', `${recordingDuration}s`)

    endTimerAnsweringDurationCounting()
    setIsRecordingUserAudio(false)

    const mimeType = recordingMimeTypeRef.current
    const audioBlob = new Blob(chunks, { type: mimeType })
    const audioURL = window.URL.createObjectURL(audioBlob)
    console.log('audioBlob', audioBlob, 'audioURL', audioURL)
    console.log('filesize', niceBytes(audioBlob.size))
    // message.info(
    //   `mimeType: ${mimeType},\n
    //   recordingDuration: ${recordingDuration}s,\n
    //   filesize: ${niceBytes(audioBlob.size)}`,
    // )

    mediaRecorder = null
    stream?.getTracks()?.forEach((track) => {
      track?.stop()
    })
    stream = null
    if (isEnableSpeechRecognition) {
      recognition?.abort()
      // recognitionRef.current = null
    }

    // // ONLY FOR DEV
    // const elemAudio = refAudioRecorded.current
    // if (elemAudio) {
    //   elemAudio.src = audioURL
    //   elemAudio.play()
    // }
    // const downloadLink = document.createElement('a')
    // downloadLink.href = audioURL
    // downloadLink.download = 'audio.webm'
    // document.body.append(downloadLink)
    // downloadLink.click()
    // document.body.removeChild(downloadLink)

    // console.log('isRecordStoppedByCancel', isRecordStoppedByCancel)
    if (isRecordStoppedByCancelRef.current) {
      isRecordStoppedByCancelRef.current = false
      return
    }

    onRecordDone(audioBlob)
  }, [onRecordDone, refAudioRecorded])

  const onDetectSilence = useCallback(() => {
    // if (latestIsRecordingUserAudio.current) {
    const isRecordingUserAudio = 'recording' === mediaRecorder?.state
    if (isRecordingUserAudio) {
      stopRecording()
    }
  }, [stopRecording])

  const startTimerDetectSilenceDurationCounting = useCallback(() => {
    endTimerDetectSilenceDurationCounting()
    timerDetectSilenceRef.current = setTimeout(() => {
      onDetectSilence()
    }, timerDetectSilenceDurationMaxMs)
  }, [timerDetectSilenceDurationMaxMs, onDetectSilence])
  const endTimerDetectSilenceDurationCounting = () => {
    if (timerStartRef.current) {
      clearTimeout(timerStartRef.current)
    }
  }

  const handleMediaRecorderDataAvailable = (e: BlobEvent) => {
    console.log('mediaRecorder dataavailable', e)
    chunks.push(e.data)
  }
  const handleMediaRecorderError = useCallback((e: Event) => {
    console.log('mediaRecorder error', e, mediaRecorder)
  }, [])
  const handleMediaRecorderPause = useCallback((e: Event) => {
    console.log('mediaRecorder pause', e, mediaRecorder)
  }, [])
  const handleMediaRecorderResume = useCallback((e: Event) => {
    console.log('mediaRecorder resume', e, mediaRecorder)
  }, [])
  const handleMediaRecorderStart = useCallback(
    (e: Event) => {
      console.log('mediaRecorder start', e, mediaRecorder)
      onRecordingStart()
    },
    [onRecordingStart],
  )
  const handleMediaRecorderStop = useCallback(
    (e: Event) => {
      console.log('mediaRecorder stop', e, mediaRecorder)
      onRecordingStopped()
    },
    [onRecordingStopped],
  )

  const handleRecord = useCallback(async () => {
    // const isRecordingUserAudio = latestIsRecordingUserAudio.current
    const isRecordingUserAudio = 'recording' === mediaRecorder?.state
    console.log('handleRecord', isRecordingUserAudio)
    if (isRecordingUserAudio) {
      stopRecording()
      return
    }
    try {
      await startRecording()
    } catch (err: any) {
      console.log(`recording err`, err)
      message.info(
        errorMessages[err?.message as ErrorKey] || `Recording failed`,
      )
      rollbar.error(err)
    }
    if (isEnableSpeechRecognition) {
      try {
        if (!recognition) {
          recognition = new CompatibleSpeechRecognition()
          // const speechRecognitionList = new CompatibleSpeechGrammarList()
          // const grammarName = ''
          // const grammarWords = []
          // const grammar = `#JSGF V1.0; grammar ${grammarName}; public <${grammarName}> = ${grammarWords.join(' | ')} ;`
          // speechRecognitionList.addFromString(grammar, 1)
          // recognitionRef.current.grammars = speechRecognitionList
          recognition.continuous = true
          recognition.lang = 'en-US'
          recognition.interimResults = false
          recognition.maxAlternatives = 1
          // recognitionRef.current.addEventListener('start', (e) => {
          //   console.log('SpeechRecognition start', e)
          // })
          // recognitionRef.current.addEventListener('end', (e) => {
          //   console.log('SpeechRecognition end', e)
          // })
          recognition.addEventListener('result', (e) => {
            const result = e.results?.[0]?.[0]
            console.log('SpeechRecognition result', e, result)
            if (!result) {
              return
            }
            startTimerDetectSilenceDurationCounting()
          })
          // recognitionRef.current.addEventListener('nomatch', (e) => {
          //   console.log('SpeechRecognition nomatch', e)
          // })
          // recognitionRef.current.addEventListener('error', (e) => {
          //   console.log('SpeechRecognition error', e)
          // })
          // recognitionRef.current.addEventListener('soundstart', (e) => {
          //   console.log('SpeechRecognition soundstart', e)
          // })
          // recognitionRef.current.addEventListener('soundend', (e) => {
          //   console.log('SpeechRecognition soundend', e)
          // })
          // recognitionRef.current.addEventListener('speechstart', (e) => {
          //   console.log('SpeechRecognition speechstart', e)
          // })
          // recognitionRef.current.addEventListener('speechend', (e) => {
          //   console.log('SpeechRecognition speechend', e)
          // })
          // recognitionRef.current.addEventListener('audiostart', (e) => {
          //   console.log('SpeechRecognition audiostart', e)
          // })
          // recognitionRef.current.addEventListener('audioend', (e) => {
          //   console.log('SpeechRecognition audioend', e)
          // })
        }
        recognition?.start()
      } catch (err: any) {
        console.log(`Recognition failed`, err)
        // message.info(
        //   errorMessages[err?.message as ErrorKey] || `Recognition failed`,
        // )
      }
    }
  }, [startRecording, startTimerDetectSilenceDurationCounting, stopRecording])

  const onStart = useCallback(() => {
    handleRecord()
  }, [handleRecord])

  const startTimerStartDurationCounting = useCallback(() => {
    endTimerStartDurationCounting()
    setIsCountingDownStart(true)
    // setHasAnswered(false)
    // setIsAnswerCorrect(false)
    // setReadSentenceIndex(-1)
    timerStartRef.current = setTimeout(() => {
      setIsCountingDownStart(false)
      setTimerStartDurationMs((prev) => {
        const newDuration = prev + timerStartIntervalMs
        if (newDuration >= timerStartDurationMaxMs) {
          onStart()
        } else {
          startTimerStartDurationCounting()
        }
        return newDuration
      })
    }, timerStartIntervalMs)
  }, [timerStartDurationMaxMs, timerStartIntervalMs, onStart])
  const endTimerStartDurationCounting = () => {
    if (timerStartRef.current) {
      clearTimeout(timerStartRef.current)
      setIsCountingDownStart(false)
    }
  }

  const handleCancelRecord = useCallback(() => {
    // if (latestIsRecordingUserAudio.current) {
    const isRecordingUserAudio = 'recording' === mediaRecorder?.state
    if (isRecordingUserAudio) {
      cancelRecording()
    }
  }, [cancelRecording])

  const onRetry = useCallback(async () => {
    fetchSentences().finally(() => {
      setHasAnswered(false)
      setIsAnswerCorrect(false)
      setReadSentenceIndex(-1)

      const isAutoStartAnswering = latestIsAutoStartAnswering.current
      if (isAutoStartAnswering) {
        setTimerStartDurationMs(0)
        startTimerStartDurationCounting()
      }
    })
  }, [
    fetchSentences,
    latestIsAutoStartAnswering,
    startTimerStartDurationCounting,
  ])

  const startTimerRetryDurationCounting = useCallback(() => {
    const intervalMs = timerRetryIntervalMs
    const durationMaxMs = timerRetryDurationMaxMs
    endTimerRetryDurationCounting()
    setIsCountingDownRetry(true)
    timerRetryRef.current = setTimeout(() => {
      setIsCountingDownRetry(false)
      setTimerRetryDurationMs((prev) => {
        const newDuration = prev + intervalMs
        if (newDuration >= durationMaxMs) {
          onRetry()
        } else {
          startTimerRetryDurationCounting()
        }
        return newDuration
      })
    }, intervalMs)
  }, [onRetry, timerRetryDurationMaxMs, timerRetryIntervalMs])
  const endTimerRetryDurationCounting = () => {
    const timer = timerRetryRef.current
    if (timer) {
      clearTimeout(timer)
      setIsCountingDownRetry(false)
    }
  }

  const handleManualStart = () => {
    // const isAutoStartAnswering = latestIsAutoStartAnswering.current
    // if (!isAutoStartAnswering) {
    //   setHasAnswered(false)
    //   setIsAnswerCorrect(false)
    //   setReadSentenceIndex(-1)

    //   setTimerStartDurationMs(0)
    //   startTimerStartDurationCounting()
    // }

    setHasAnswered(false)
    setIsAnswerCorrect(false)
    setReadSentenceIndex(-1)

    if (hasAnswered) {
      // fetchSentences().finally(() => {
      //   // setTimerStartDurationMs(0)
      //   // startTimerStartDurationCounting()
      //   onStart()
      // })
      onRetry()
    } else {
      // setTimerStartDurationMs(0)
      // startTimerStartDurationCounting()
      onStart()
    }
  }

  const handleSkipTask = async () => {
    handleCancelRecord()
    endTimerStartDurationCounting()
    endTimerAnsweringDurationCounting()
    endTimerDetectSilenceDurationCounting()
    endTimerGoNextDurationCounting()
    endTimerRetryDurationCounting()

    const msgKey = Date.now().toString()
    try {
      const costSeconds = practiceDurationRecorderRef.current
        ? differenceInSeconds(new Date(), practiceDurationRecorderRef.current)
        : 0
      const taskId = Tasks[name]?.taskId
      if (!taskId) {
        return
      }
      const reqData = {
        roundId: practicingLevel?.currentRoundId as number,
        taskId,
        vocabWordId: practicingWordId as number,
        costSecond: costSeconds,
      }
      const result = await callSkipTask(reqData)
      console.log(`callSkipTask result`, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }

      const reqDataWordProgress = {
        roundId: practicingLevel?.currentRoundId as number,
        vocabBankLevelId: practicingLevel?.id,
        vocabWordId: practicingWordId as number,
      }
      const resultWordProgress = await callGetWordTaskState(reqDataWordProgress)
      console.log(
        'callGetWordTaskState',
        reqDataWordProgress,
        resultWordProgress,
      )
      const {
        statusCode: statusCodeWordProgress,
        data: dataWordProgress,
        error: errorWordProgress,
      } = resultWordProgress ?? {}
      if (200 !== statusCodeWordProgress) {
        throw new Error(errorWordProgress?.message)
      }
      dispatch(
        vocabBankActions.setState({
          practicingWordProgress: dataWordProgress,
        }),
      )

      const isSkipped =
        TaskStatus.Skipped === dataWordProgress?.[Tasks[name]?.taskKey]?.status
      if (isSkipped) {
        message.info({
          content: `Skipped, ready to go next`,
          key: msgKey,
        })
        setIsSkipped(true)
        startTimerGoNextDurationCounting()
      }
    } catch (err: any) {
      console.log(`callSkipTask err`, err)
      message.error({
        content: err?.message || `Request failed`,
        key: msgKey,
      })
    } finally {
      practiceDurationRecorderRef.current = new Date()
    }
  }

  const handleSkipWord = () => {
    onSkipWord?.()
  }

  // Fetch sentence options initially
  useEffect(() => {
    if (practicingWordId) {
      fetchSentences()
    }
  }, [practicingWordId, fetchSentences])

  // Auto start task
  useEffect(() => {
    if (
      taskWordSentencePicking &&
      !latestIsCountingDownStart.current &&
      latestIsAutoStartAnswering.current
    ) {
      setTimerStartDurationMs(0)
      startTimerStartDurationCounting()
    }
  }, [
    startTimerStartDurationCounting,
    taskWordSentencePicking,
    latestIsCountingDownStart,
    latestIsAutoStartAnswering,
  ])

  // Clean up
  useEffect(() => {
    return () => {
      // if (latestIsRecordingUserAudio.current) {
      const isRecordingUserAudio = 'recording' === mediaRecorder?.state
      if (isRecordingUserAudio) {
        handleCancelRecord()
      }
      stream?.getTracks()?.forEach((track) => track?.stop())
      stream = null
      if (isEnableSpeechRecognition) {
        recognition?.abort()
        recognition = null
      }
      endTimerStartDurationCounting()
      endTimerAnsweringDurationCounting()
      endTimerDetectSilenceDurationCounting()
      endTimerGoNextDurationCounting()
      endTimerRetryDurationCounting()

      dispatch(vocabBankActions.clearWordUsageAndSpellingTaskState())
      dispatch(vocabBankActions.setState({ isSkippingTask: false }))
    }
  }, [])

  // After user answer, go next or retry
  useEffect(() => {
    if (hasAnswered && isAnswerCorrect && !latestIsCountingDownGoNext.current) {
      console.log(
        `go next task on answering correctly, attempted ${lastAttemptIndex}`,
      )
      setTimerGoNextDurationMs(0)
      startTimerGoNextDurationCounting()
      return
    }
    if (hasAnswered && !isAnswerCorrect) {
      if (lastAttemptIndex < SENTENCE_PICKING_PRACTICE_ATTEMPT_MAX - 1) {
        if (!latestIsCountingDownRetry.current) {
          console.log(`retry attempt ${currentAttemptIndex}`)
          const isAutoStartAnswering = latestIsAutoStartAnswering.current
          if (isAutoStartAnswering) {
            setTimerRetryDurationMs(0)
            startTimerRetryDurationCounting()
          }
        }
      } else {
        if (!latestIsCountingDownGoNext.current) {
          console.log(
            `go next task on reached max attempt ${SENTENCE_PICKING_PRACTICE_ATTEMPT_MAX} by ${lastAttemptIndex}`,
          )
          setTimerGoNextDurationMs(0)
          startTimerGoNextDurationCounting()
        }
      }
    }
  }, [
    hasAnswered,
    isAnswerCorrect,
    startTimerGoNextDurationCounting,
    latestIsCountingDownGoNext,
    startTimerRetryDurationCounting,
    latestIsCountingDownRetry,
    currentAttemptIndex,
    lastAttemptIndex,
    fetchSentences,
    latestIsAutoStartAnswering,
  ])

  const guidingArea = (
    <div className={styles.guidingArea}>
      {/* {isRecordingUserAudio && !supportSpeechRecognition && (
        <div className={classNames(styles.operationGuiding)}>
          {`Your browser doesn't support speech recognition. You can click the button above to abort ahead of time.`}
        </div>
      )} */}
      {!isAutoStartAnswering &&
        !isLoadingGetWordSentenceOptions &&
        taskWordSentencePicking &&
        !isCountingDownStart &&
        !isCountingDownAnswering &&
        !isCountingDownRetry &&
        !isCountingDownGoNext &&
        !isAssessingUserAudio &&
        !hasAnswered && (
          <>
            <Tooltip title={`click the button to start answering`}>
              <div>
                <RecordButton onClick={handleManualStart} />
              </div>
            </Tooltip>
            {isShowActionGuiding && (
              <div className={classNames(styles.operationGuiding)}>
                {`click the button to start answering`}
              </div>
            )}
          </>
        )}
      {isRecordingUserAudio && (
        <RecordButton
          isRecording={isRecordingUserAudio}
          onClick={handleRecord}
        />
      )}
      {isAssessingUserAudio && (
        // <div className={`flex justify-center items-center w-[100px] h-[100px]`}>
        <div
          className={`flex justify-center items-center w-[64px] h-[64px] bg-[#FFFFFFF2] rounded-full`}
        >
          <LoadingOutlined className={`text-[40px] text-[#26A347]`} />
        </div>
        // </div>
      )}
      {hasAnswered &&
        (isAnswerCorrect ? (
          <>
            {/* <div
              className={`flex justify-center items-center w-[100px] h-[100px]`}
            > */}
            <div
              className={`flex justify-center items-center w-[64px] h-[64px] bg-[#26A347] rounded-full`}
            >
              <CheckOutlined className={`text-[40px] text-[#fff]`} />
            </div>
            {/* </div> */}
          </>
        ) : (
          <>
            {/* <div
              className={`flex justify-center items-center w-[100px] h-[100px]`}
            > */}
            <Tooltip title="Click the button to try again">
              <div
                className={classNames(
                  `flex justify-center items-center w-[64px] h-[64px] bg-[#F26E6E] rounded-full`,
                  {
                    [`cursor-pointer`]: !isAutoStartAnswering,
                  },
                )}
                onClick={handleManualStart}
              >
                <CloseOutlined className={`text-[40px] text-[#222222]`} />
              </div>
            </Tooltip>
            {/* </div> */}
            {isShowActionGuiding &&
              !isAutoStartAnswering &&
              !isCountingDownGoNext && (
                <div className={classNames(styles.operationGuiding)}>
                  {`Click the button to try again`}
                </div>
              )}
          </>
        ))}
      {isCountingDownStart && (
        <>
          <div
            className={`flex justify-center items-center w-[100px] h-[100px]`}
          >
            <div
              className={`flex justify-center items-center w-[64px] h-[64px]
                text-[#26A347] bg-[#FFFFFFF2] rounded-full
                border-4 border-solid border-[#26A347]
              `}
            >
              {timerStartRestDurationSec}
            </div>
          </div>
          <div className={classNames(styles.operationGuiding)}>
            {`Ready to read the correct sentence`}
          </div>
        </>
      )}
      {isCountingDownAnswering && (
        <div className={classNames(styles.operationGuiding)}>
          <span
            className={`text-[#FD7A24]`}
          >{`${restAnsweringDurationSec}s`}</span>
          {` to read the sentence`}
        </div>
      )}
      {/* {isCountingDownGoNext && (
              <>
                <div
                  className={`flex justify-center items-center w-[100px] h-[100px]`}
                >
                  <div
                    className={`flex justify-center items-center w-[64px] h-[64px] text-[#26A347] bg-[#FFFFFFF2] rounded-full`}
                  >
                    {timerGoNextRestDurationSec}
                  </div>
                </div>
                <div
                  className={classNames(
                    `px-4 py-2 min-w-[88px] text-center font-normal text-[14px] leading-[22px] text-[#666666] bg-[#FFFFFF73] rounded-3xl`,
                  )}
                >
                  <span
                    className={`text-[#FD7A24]`}
                  >{`${timerGoNextRestDurationSec}s`}</span>
                  {` to next task`}
                </div>
              </>
            )} */}
    </div>
  )

  const skipButtonContainer = (
    <div className={`flex justify-end`}>
      <button className={styles.actionButton} onClick={handleSkipTask}>
        <div className={`flex items-center gap-1`}>
          <div className={``}>Skip</div>
          <ArrowRightOutlined />
        </div>
      </button>
    </div>
  )

  const giveUpButtonContainer = (
    <div className={`flex justify-center`}>
      <button
        className={classNames(styles.actionButton, `text-nowrap`)}
        onClick={handleSkipWord}
      >
        <div className={`flex items-center gap-2`}>
          <div className={``}>Regenerate word</div>
          <SyncOutlined />
        </div>
      </button>
    </div>
  )

  return (
    <div className={styles.container}>
      <div className={styles.layout}>
        <div className={styles.main}>
          <div className={styles.mainLayout}>
            <div className={styles.starting}>
              <div className={styles.panel}>
                <div className={styles.main}>
                  <Alert
                    className={styles.alert}
                    message={
                      <div className={styles.layout}>
                        <Image
                          className={styles.img}
                          width={80}
                          src={imgMascot}
                          alt=""
                        />
                        <div className={``}>{guidingSentence}</div>
                      </div>
                    }
                  />
                </div>
                {!breakpoints.isMobile &&
                  !isSkipped &&
                  !(hasAnswered && isAnswerCorrect) &&
                  giveUpButtonContainer}
              </div>
            </div>
            {breakpoints.isMobile && (
              <Divider className={`m-0`} type="horizontal" />
            )}
            <div className={styles.trailing}>
              <div className={styles.panel}>
                {!breakpoints.isMobile &&
                  !isSkipped &&
                  !(hasAnswered && isAnswerCorrect) &&
                  skipButtonContainer}
                <div className={styles.main}>
                  {isLoadingGetWordSentenceOptions ? (
                    <Skeleton active round />
                  ) : (
                    <div className={classNames(styles.sentenceOptions)}>
                      {sentences.map((v, i) => {
                        const isRead = readSentenceIndex === i
                        return (
                          <div
                            key={v.id}
                            className={classNames(
                              styles.sentenceOption,
                              isRead
                                ? isAnswerCorrect
                                  ? styles.correct
                                  : styles.incorrect
                                : '',
                            )}
                          >
                            <div className={`flex items-center gap-2`}>
                              <div className={`flex-auto`}>
                                {v.sentence
                                  .split(
                                    /<b>|<\/b>|<B>|<\/B>|<br>|<\/br>|<Br>|<\/Br>|<BR>|<\/BR>/,
                                  )
                                  .map((part, i) => {
                                    return (
                                      <span
                                        key={i}
                                        className={classNames({
                                          [styles.textHighlight]: 0 !== i % 2,
                                        })}
                                      >
                                        {part}
                                      </span>
                                    )
                                  })}
                              </div>
                              {/* {isRead && (
                          <div className={`flex-none`}>
                            {isAnswerCorrect ? `Correct` : `Incorrect`}
                          </div>
                        )} */}
                              <div></div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
                {breakpoints.isMobile &&
                  !isSkipped &&
                  !(hasAnswered && isAnswerCorrect) && (
                    <div className={`flex justify-center gap-2`}>
                      <div className={`flex-none`}>{giveUpButtonContainer}</div>
                      <div className={`flex-none`}>{skipButtonContainer}</div>
                    </div>
                  )}
                {!breakpoints.isMobile && !isSkipped && guidingArea}
              </div>
            </div>
          </div>
        </div>
        {breakpoints.isMobile && !isSkipped && guidingArea}
      </div>
      {audioRecorded}
      {latestPractice && (
        <div className={styles.sidePanelWrapper}>
          <WordScorePanel currentTaskKey={taskKey} />
        </div>
      )}
    </div>
  )
}
