import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import styles from '../WordPractice/index.module.scss'
import VolumeIcon from '~/assets/icons/VolumeIcon'
import classNames from 'classnames'
import RecordButton from '../RecordButton'
import { useAudio, useLatest } from 'react-use'
import { Alert, Divider, message, Skeleton, Tooltip } from 'antd'
import {
  Tasks,
  WORD_PRACTICE_ATTEMPT_MAX,
  WORD_PRACTICE_AUDIO_AUTOPLAY_DELAY_MS,
  WORD_PRACTICE_AUTO_START_DELAY_MS,
  WORD_PRACTICE_GO_NEXT_DELAY_MS,
  WORD_PRACTICE_ANSWERING_MAX_DURATION_MS,
  WORD_PRACTICE_RECORD_AUDIO_SILENCE_TIMEOUT_MS,
  WORD_PRACTICE_RETRY_DELAY_MS,
  TaskStatus,
  wordPronunciationTaskInfoDefns,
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
import { useDispatch, useSelector } from 'react-redux'
import { selectVocabBank, vocabBankActions } from '../../slice'
import {
  useCallGetVocabWord,
  useCallGetVocabWordImage,
  useCallGetWordTaskState,
  useCallSkipTask,
  useCallUploadWordPronunciation,
} from '~/api/call/studentPlatform/callVocabBankApi'
import { niceBytes, objectToFormData, splitIgnoreCases } from '~/utils/utils'
import { useVocabBankSettings } from '~/pageComponents/settings/utils'
import {
  sentenceTranslationDefault,
  sentenceTranslationOptions,
} from '~/constant/speakExercise'
import {
  formDefnSettingGlobal,
  vocabBankPronunciationDefn,
} from '~/pageComponents/settings/constants'
import useBreakpoints from '~/hooks/useBreakpoints'
import { Image as ANTDImage } from 'antd'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { useRollbar } from '@rollbar/react'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'

const placeholder = '-'

const isEnableSpeechRecognition = false

let chunks: Blob[] = []
let mediaRecorder: MediaRecorder | null = null
let recordingStartMs = 0
let recordingEndMs = 0

let stream: MediaStream | null = null
let recognition: InstanceType<typeof CompatibleSpeechRecognition> | null = null

export interface WordPracticeProps {
  retry?: boolean
  isShowActionGuiding?: boolean
  onStarted?: Function
  onAfterFinish?: Function
  onSkipWord?: Function
}

export default function WordPractice(props: WordPracticeProps) {
  const {
    // retry,
    // onStarted,
    isShowActionGuiding = true,
    onAfterFinish,
    onSkipWord,
  } = props

  const dispatch = useDispatch()
  const breakpoints = useBreakpoints()
  const rollbar = useRollbar()

  const { call: callGetVocabWord, isLoading: isLoadingGetVocabWord } =
    useCallGetVocabWord()
  const { call: callGetVocabWordImage, isLoading: isLoadingGetVocabWordImage } =
    useCallGetVocabWordImage()
  const {
    call: callUploadWordPronunciation,
    isLoading: isLoadingUploadWordPronunciation,
  } = useCallUploadWordPronunciation()
  const { call: callGetWordTaskState, isLoading: isLoadingGetWordTaskState } =
    useCallGetWordTaskState()
  const { call: callSkipTask, isLoading: isLoadingSkipTask } = useCallSkipTask()
  useEffect(() => {
    dispatch(vocabBankActions.setState({ isSkippingTask: isLoadingSkipTask }))
  }, [dispatch, isLoadingSkipTask])

  const { userSetting } = useSelector(selectAppStudentPlatform)

  const { vocabBankSettings } = useVocabBankSettings()
  // const translationLocale = vocabBankSettings.ShowTranslation as string
  const translationLocale =
    userSetting?.[formDefnSettingGlobal.exerciseTranslation.key] ||
    sentenceTranslationDefault

  const pronunciationSettings = useMemo(() => {
    return Object.values(vocabBankPronunciationDefn).filter((v) => {
      const autoPron = vocabBankSettings.AutoPronunciation as
        | { [k: string]: boolean }
        | undefined
      return !!(autoPron && autoPron[v.name])
    })
  }, [vocabBankSettings])
  const isAutoPronunciationEnabled = pronunciationSettings.length > 0
  const latestPronunciationSettings = useLatest(pronunciationSettings)
  const latestIsAutoPronunciationEnabled = useLatest(isAutoPronunciationEnabled)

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
    taskWordInfo,
  } = useSelector(selectVocabBank)

  const word = taskWordInfo?.word || practicingWord
  const wordTranslation = taskWordInfo?.wordI18n?.[translationLocale]
  const partOfSpeech = taskWordInfo?.partOfSpeech
  const phoneticSymbols = taskWordInfo?.pronunciations?.[0]?.pronunciation
  const wordExtra = [
    {
      key: 'partOfSpeech',
      value: partOfSpeech,
    },
    {
      key: 'phoneticSymbols',
      value: phoneticSymbols,
    },
  ]
  const wordExtraValid = wordExtra.filter((v) => !!v.value)
  const isShowWordExtra = wordExtraValid.length > 0

  const imageUrl = taskWordInfo?.imageUrl

  const isShowTranslation = !!sentenceTranslationOptions.find(
    (option) => translationLocale === option.value,
  )?.i18n

  const lastAttemptIndex =
    'number' ===
    typeof practicingWordProgress?.[Tasks.WordPronunciation.taskKey]?.attempted
      ? (practicingWordProgress?.[Tasks.WordPronunciation.taskKey]
          ?.attempted as number)
      : -1
  const currentAttemptIndex = lastAttemptIndex + 1

  const latestCurrentAttemptIndex = useLatest(currentAttemptIndex)

  const definition = `The act of publicly supporting or recommending a particular cause or policy.`
  const exampleSentence = `Her advocacy for education has inspired many.`
  const explanation = `Michelle Obama is known for her advocacy in education, health, and equality.`
  const additionalInfo = `She has used her platform to promote various social causes.`

  const descDefn = useMemo(() => {
    return wordPronunciationTaskInfoDefns.map(
      ({ dataKey, dataItemKeyPrefix, label }) => {
        return {
          key: dataItemKeyPrefix,
          label,
          items:
            taskWordInfo?.[dataKey]?.map((item) => {
              return {
                value: item[dataItemKeyPrefix],
                translation:
                  item[`${dataItemKeyPrefix}I18n`]?.[translationLocale || ''],
                audioUrl: item.audioUrl,
              }
            }) || [],
        }
      },
    )
  }, [taskWordInfo, translationLocale])

  const audios = useMemo(() => {
    return [
      {
        key: vocabBankPronunciationDefn.word.relatedKey,
        // audioUrl:
        //   'https://dictionary.cambridge.org/media/english/us_pron/a/adv/advoc/advocacy.mp3',
        audioUrl: taskWordInfo?.audioUrl,
      },
      ...descDefn.reduce<{ key: string; audioUrl: string }[]>((acc, v) => {
        return [
          ...acc,
          ...v.items.map((item, index) => {
            return { key: `${v.key}${index}`, audioUrl: item.audioUrl }
          }),
        ]
      }, []),
    ].filter(
      (item) =>
        !!item.audioUrl &&
        pronunciationSettings.some(({ relatedKey }) =>
          item.key.includes(relatedKey),
        ),
    )
  }, [descDefn, taskWordInfo?.audioUrl, pronunciationSettings])
  const wordAudio = useMemo(() => {
    return audios.find((audio) =>
      vocabBankPronunciationDefn.word.relatedKey.includes(audio.key),
    )
  }, [audios])

  const timerPlayNextAudioRef = useRef<NodeJS.Timeout | null>(null)
  const timerPlayNextAudioDurationMaxMs = WORD_PRACTICE_AUDIO_AUTOPLAY_DELAY_MS

  const timerStartRef = useRef<NodeJS.Timeout | null>(null)
  const timerStartIntervalMs = 1 * 1000
  const timerStartDurationMaxMs = WORD_PRACTICE_AUTO_START_DELAY_MS
  const [timerStartDurationMs, setTimerStartDurationMs] = useState(0)
  const timerStartDurationSec = millisecondsToSeconds(timerStartDurationMs)
  const timerStartRestDurationSec = millisecondsToSeconds(
    timerStartDurationMaxMs - timerStartDurationMs,
  )

  const timerAnsweringRef = useRef<NodeJS.Timeout | null>(null)
  const timerAnsweringIntervalMs = 1 * 1000
  const timerAnsweringDurationMaxMs = WORD_PRACTICE_ANSWERING_MAX_DURATION_MS
  const [timerAnsweringDurationMs, setTimerAnsweringDurationMs] = useState(0)
  const timerAnsweringDurationSec = millisecondsToSeconds(
    timerAnsweringDurationMs,
  )
  const timerAnsweringRestDurationSec = millisecondsToSeconds(
    timerAnsweringDurationMaxMs - timerAnsweringDurationMs,
  )

  const timerDetectSilenceRef = useRef<NodeJS.Timeout | null>(null)
  const timerDetectSilenceDurationMaxMs =
    WORD_PRACTICE_RECORD_AUDIO_SILENCE_TIMEOUT_MS

  const timerRetryRef = useRef<NodeJS.Timeout | null>(null)
  const timerRetryIntervalMs = 1 * 1000
  const timerRetryDurationMaxMs = WORD_PRACTICE_RETRY_DELAY_MS
  const [timerRetryDurationMs, setTimerRetryDurationMs] = useState(0)
  const timerRetryDurationSec = millisecondsToSeconds(timerRetryDurationMs)
  const timerRetryRestDurationSec = millisecondsToSeconds(
    timerRetryDurationMaxMs - timerRetryDurationMs,
  )

  const timerGoNextRef = useRef<NodeJS.Timeout | null>(null)
  const timerGoNextIntervalMs = 1 * 1000
  const timerGoNextDurationMaxMs = WORD_PRACTICE_GO_NEXT_DELAY_MS
  const [timerGoNextDurationMs, setTimerGoNextDurationMs] = useState(0)
  const timerGoNextDurationSec = millisecondsToSeconds(timerGoNextDurationMs)
  const timerGoNextRestDurationSec = millisecondsToSeconds(
    timerGoNextDurationMaxMs - timerGoNextDurationMs,
  )

  const refIsAudioAutoPlayed = useRef(false)
  const [playingAudio, setPlayingAudio] = useState<
    (typeof audios)[number] | null
  >(null)
  const playingAudioUrl = playingAudio?.audioUrl
  const [audio, state, controls, ref] = useAudio({
    src: playingAudioUrl || '',
  })
  const audioElem = ref.current
  const latestPlayingAudio = useLatest(playingAudio)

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

  const msgKeyPlayAudio = 'playingWordAudio'

  const [isInStageAutoPlayingAudio, setIsInStageAutoPlayingAudio] =
    useState(false)
  // audio actually playing
  const [isPlayingAudio, setIsPlayingAudio] = useState(false)
  const [isRecordingUserAudio, setIsRecordingUserAudio] = useState(false)
  // const [isAssessingUserAudio, setIsAssessingUserAudio] = useState(false)
  const isAssessingUserAudio =
    isLoadingUploadWordPronunciation || isLoadingGetWordTaskState

  const refIsInStageAutoPlayingAudio = useRef(isInStageAutoPlayingAudio)
  const latestIsInStageAutoPlayingAudio = useLatest(isInStageAutoPlayingAudio)
  const latestIsRecordingUserAudio = useLatest(isRecordingUserAudio)

  const [hasAnswered, setHasAnswered] = useState(false)
  const [isAnswerCorrect, setIsAnswerCorrect] = useState(false)

  const [isCountingDownStart, setIsCountingDownStart] = useState(false)
  const [isCountingDownAnswering, setIsCountingDownAnswering] = useState(false)
  const [isCountingDownRetry, setIsCountingDownRetry] = useState(false)
  const [isCountingDownGoNext, setIsCountingDownGoNext] = useState(false)

  const latestIsCountingDownStart = useLatest(isCountingDownStart)
  const latestIsCountingDownAnswering = useLatest(isCountingDownAnswering)
  const latestIsCountingDownRetry = useLatest(isCountingDownRetry)
  const latestIsCountingDownGoNext = useLatest(isCountingDownGoNext)

  const [isSkipped, setIsSkipped] = useState(false)

  const onNext = useCallback(() => {
    onAfterFinish?.()
  }, [onAfterFinish])

  const startTimerGoNextDurationCounting = useCallback(() => {
    const intervalMs = timerGoNextIntervalMs
    const durationMaxMs = timerGoNextDurationMaxMs
    endTimerGoNextDurationCounting()
    setIsCountingDownGoNext(true)
    timerGoNextRef.current = setTimeout(() => {
      setIsCountingDownGoNext(false)
      setTimerGoNextDurationMs((prev) => {
        const newDuration = prev + intervalMs
        if (newDuration >= durationMaxMs) {
          onNext()
        } else {
          startTimerGoNextDurationCounting()
        }
        return newDuration
      })
    }, timerGoNextIntervalMs)
  }, [timerGoNextDurationMaxMs, timerGoNextIntervalMs, onNext])
  const endTimerGoNextDurationCounting = () => {
    const timer = timerGoNextRef.current
    if (timer) {
      clearTimeout(timer)
      setIsCountingDownGoNext(false)
    }
  }

  const handleSkipAudio = () => {
    if (!ref.current?.paused) {
      ref.current?.pause()
    }
    endTimerPlayNextAudio()
    setPlayingAudio(null)
    message.destroy(msgKeyPlayAudio)

    setIsInStageAutoPlayingAudio(false)
    refIsInStageAutoPlayingAudio.current = false

    const isAutoStartAnswering = latestIsAutoStartAnswering.current
    if (isAutoStartAnswering) {
      setTimerStartDurationMs(0)
      startTimerStartDurationCounting()
    }
  }

  const handleAudio = (audio?: (typeof audios)[number]) => {
    console.log('handleAudio', audio, state.playing)
    if (isInStageAutoPlayingAudio) {
      return
    }

    if (state.playing) {
      controls.pause()
      controls.seek(0)

      if (audio && audio !== playingAudio) {
        setPlayingAudio(audio)
        refIsAudioAutoPlayed.current = false
      }
      return
    }
    // not playing
    if (audio && audio === playingAudio) {
      controls.play()
    } else {
      // new audio
      if (audio) {
        setPlayingAudio(audio)
        refIsAudioAutoPlayed.current = false
      }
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

  // const onAnswered = useCallback(() => {
  //   stopRecording()
  // }, [stopRecording])

  const startTimerAnsweringDurationCounting = useCallback(() => {
    const intervalMs = timerAnsweringIntervalMs
    const durationMaxMs = timerAnsweringDurationMaxMs
    endTimerAnsweringDurationCounting()
    setIsCountingDownAnswering(true)
    timerAnsweringRef.current = setTimeout(() => {
      setIsCountingDownAnswering(false)
      setTimerAnsweringDurationMs((prev) => {
        const newDuration = prev + intervalMs
        if (newDuration >= durationMaxMs) {
          // onAnswered()
          stopRecording()
        } else {
          startTimerAnsweringDurationCounting()
        }
        return newDuration
      })
    }, timerAnsweringIntervalMs)
  }, [timerAnsweringDurationMaxMs, timerAnsweringIntervalMs, stopRecording])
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
        const costSeconds = practiceDurationRecorderRef.current
          ? differenceInSeconds(new Date(), practiceDurationRecorderRef.current)
          : 0
        const currentAttemptIndex = latestCurrentAttemptIndex.current
        // const formData = new FormData()
        // formData.append('file', blob, '.wav')
        const formData = objectToFormData({
          vocabWordId: practicingWordId,
          attempt: currentAttemptIndex,
          roundId: practicingLevel?.currentRoundId,
          // file: blob,
          costSeconds,
        })
        formData.append(
          'file',
          blob,
          `.${recordingMimeTypeRef.current.split('/')[1]}`,
        )
        const reqData = formData
        const result = await callUploadWordPronunciation(reqData)
        console.log('callUploadWordPronunciation', reqData, result)
        const { data, statusCode, error } = result ?? {}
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
        practiceDurationRecorderRef.current = new Date()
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

        if (TaskStatus.Passed === data.status) {
          setHasAnswered(true)
          setIsAnswerCorrect(true)
        } else {
          throw new Error()
        }
      } catch (err: any) {
        setHasAnswered(true)
        setIsAnswerCorrect(false)
      }
    },
    [
      latestCurrentAttemptIndex,
      practicingWordId,
      practicingLevel?.currentRoundId,
      practicingLevel?.id,
      callUploadWordPronunciation,
      callGetWordTaskState,
      dispatch,
    ],
  )

  const onRecordingStart = useCallback(() => {
    console.log('onRecordingStart')
    recordingStartMs = Date.now()
    chunks = []

    setTimerAnsweringDurationMs(0)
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
          // const grammar = `#JSGF V1.0; grammar word; public <word> = ${word};`
          // speechRecognitionList.addFromString(grammar, 1)
          // recognitionRef.current.grammars = speechRecognitionList
          recognition.continuous = false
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
            console.log('SpeechRecognition result', e)
            const result = e.results?.[0]?.[0]
            console.log('result', result)
            if (!result.transcript) {
              return
            }
            if ('recording' === mediaRecorder?.state) {
              stopRecording()
            }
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
  }, [stopRecording, startRecording])

  const onStart = useCallback(() => {
    handleRecord()
  }, [handleRecord])

  const startTimerStartDurationCounting = useCallback(() => {
    const intervalMs = timerStartIntervalMs
    const durationMaxMs = timerStartDurationMaxMs
    endTimerStartDurationCounting()
    setIsCountingDownStart(true)
    // setIsInStageAutoPlayingAudio(false)
    // setHasAnswered(false)
    // setIsAnswerCorrect(false)
    timerStartRef.current = setTimeout(() => {
      setIsCountingDownStart(false)
      setTimerStartDurationMs((prev) => {
        const newDuration = prev + intervalMs
        if (newDuration >= durationMaxMs) {
          onStart()
        } else {
          startTimerStartDurationCounting()
        }
        return newDuration
      })
    }, timerStartIntervalMs)
  }, [timerStartDurationMaxMs, onStart, timerStartIntervalMs])
  const endTimerStartDurationCounting = () => {
    const timer = timerStartRef.current
    if (timer) {
      clearTimeout(timer)
      setIsCountingDownStart(false)
    }
  }

  const handleCancelRecord = useCallback(() => {
    const isRecordingUserAudio = 'recording' === mediaRecorder?.state
    // if (latestIsRecordingUserAudio.current) {
    if (isRecordingUserAudio) {
      cancelRecording()
    }
  }, [cancelRecording])

  const onRetry = useCallback(() => {
    setHasAnswered(false)
    setIsAnswerCorrect(false)

    const isAutoStartAnswering = latestIsAutoStartAnswering.current
    if (isAutoStartAnswering) {
      setTimerStartDurationMs(0)
      startTimerStartDurationCounting()
    }
  }, [latestIsAutoStartAnswering, startTimerStartDurationCounting])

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

  const startTimerPlayNextAudio = useCallback(
    (nextAudio: (typeof audios)[number]) => {
      endTimerPlayNextAudio()
      timerPlayNextAudioRef.current = setTimeout(() => {
        setPlayingAudio(nextAudio)
        refIsAudioAutoPlayed.current = false
      }, timerPlayNextAudioDurationMaxMs)
    },
    [timerPlayNextAudioDurationMaxMs],
  )
  const endTimerPlayNextAudio = () => {
    const timer = timerPlayNextAudioRef.current
    if (timer) {
      clearTimeout(timer)
    }
  }

  const endAutoPlayStage = useCallback(() => {
    const isInStageAutoPlayingAudio = refIsInStageAutoPlayingAudio.current
    if (isInStageAutoPlayingAudio) {
      setIsInStageAutoPlayingAudio(false)
      refIsInStageAutoPlayingAudio.current = false

      const isAutoStartAnswering = latestIsAutoStartAnswering.current
      if (isAutoStartAnswering) {
        setTimerStartDurationMs(0)
        startTimerStartDurationCounting()
      }
    }
  }, [latestIsAutoStartAnswering, startTimerStartDurationCounting])

  const onAfterPlayAudio = useCallback(() => {
    const pronunciationSettings = latestPronunciationSettings.current
    const isAutoPronunciationEnabled = latestIsAutoPronunciationEnabled.current
    const isInStageAutoPlayingAudio = refIsInStageAutoPlayingAudio.current

    const playingAudio = latestPlayingAudio.current
    const playingAudioIndex = audios.findIndex(
      (audio) => playingAudio?.key === audio.key,
    )
    const nextAudio = audios[playingAudioIndex + 1]
    const isNextAudioAutoPlay =
      nextAudio &&
      pronunciationSettings.some(({ relatedKey }) =>
        nextAudio?.key?.includes(relatedKey),
      ) &&
      isInStageAutoPlayingAudio
    console.log('playingAudio', playingAudio, 'nextAudio', nextAudio)
    console.log(
      'isAutoPronunciationEnabled',
      isAutoPronunciationEnabled,
      'isInStageAutoPlayingAudio',
      isInStageAutoPlayingAudio,
      'nextAudioAutoPlay',
      isNextAudioAutoPlay,
    )
    if (isNextAudioAutoPlay) {
      startTimerPlayNextAudio(nextAudio)
    } else {
      if (isInStageAutoPlayingAudio) {
        endAutoPlayStage()
      } else {
        // do nothing
      }
    }
  }, [
    latestPronunciationSettings,
    latestIsAutoPronunciationEnabled,
    latestPlayingAudio,
    audios,
    startTimerPlayNextAudio,
    endAutoPlayStage,
  ])

  const handleManualStart = () => {
    const isAutoStartAnswering = latestIsAutoStartAnswering.current
    if (!isAutoStartAnswering) {
      setHasAnswered(false)
      setIsAnswerCorrect(false)

      // setTimerStartDurationMs(0)
      // startTimerStartDurationCounting()
      onStart()
    }
  }

  const handleSkipTask = async () => {
    if (!ref.current?.paused) {
      ref.current?.pause()
    }
    endTimerPlayNextAudio()
    setPlayingAudio(null)
    message.destroy(msgKeyPlayAudio)

    handleCancelRecord()
    endTimerStartDurationCounting()
    endTimerAnsweringDurationCounting()
    // endTimerDetectSilenceDurationCounting()
    endTimerGoNextDurationCounting()
    endTimerRetryDurationCounting()

    const msgKey = Date.now().toString()
    try {
      const costSeconds = practiceDurationRecorderRef.current
        ? differenceInSeconds(new Date(), practiceDurationRecorderRef.current)
        : 0
      const reqData = {
        roundId: practicingLevel?.currentRoundId as number,
        taskId: Tasks.WordPronunciation.taskId,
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
        TaskStatus.Skipped ===
        dataWordProgress?.[Tasks.WordPronunciation.taskKey]?.status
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

  useEffect(() => {
    const fetch = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = {
          id: practicingWordId,
        }
        const result = await callGetVocabWord(reqData)
        console.log('callGetVocabWord', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        dispatch(vocabBankActions.setState({ taskWordInfo: data }))
        practiceDurationRecorderRef.current = new Date()

        if (data.imageUrl) {
          return
        }
        const reqDataImage = {
          vocabWordId: practicingWordId,
        }
        const resultImage = await callGetVocabWordImage(reqDataImage)
        console.log('callGetVocabWordImage', reqDataImage, resultImage)
        const {
          statusCode: statusCodeImage,
          data: dataImage,
          error: errorImage,
        } = resultImage ?? {}
        if (200 === statusCodeImage && dataImage) {
          dispatch(
            vocabBankActions.setTaskWordInfo({
              imageUrl: dataImage,
            }),
          )
        }
      } catch (err: any) {
        message.error({
          content: err?.message || `Request failed`,
          key: msgKey,
        })
      }
    }

    if (practicingWordId) {
      fetch()
    }
  }, [callGetVocabWord, callGetVocabWordImage, dispatch, practicingWordId])

  useEffect(() => {
    if (taskWordInfo) {
      // Auto play
      setIsInStageAutoPlayingAudio(true)
      refIsInStageAutoPlayingAudio.current = true
      onAfterPlayAudio()

      // // Auto recording
      // setTimerStartDurationMs(0)
      // startTimerStartDurationCounting()
    }
  }, [
    onAfterPlayAudio,
    // startTimerStartDuratinCounting,
    taskWordInfo,
  ])

  // Clean up
  useEffect(() => {
    return () => {
      if (!ref.current?.paused) {
        ref.current?.pause()
      }
      endTimerPlayNextAudio()
      setPlayingAudio(null)
      message.destroy(msgKeyPlayAudio)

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
      // endTimerDetectSilenceDurationCounting()
      endTimerGoNextDurationCounting()
      endTimerRetryDurationCounting()

      dispatch(vocabBankActions.clearWordPronunciationTaskState())
      dispatch(vocabBankActions.setState({ isSkippingTask: false }))
    }
  }, [])

  // Autoplay word audio on fetching word audio url done
  useEffect(() => {
    if (playingAudio && !refIsAudioAutoPlayed.current) {
      console.log('autoPlay', playingAudio)
      controls.play()?.catch((err: any) => {
        console.log('audio playback err', err, playingAudio)
        const isInStageAutoPlayingAudio = refIsInStageAutoPlayingAudio.current
        if (!isInStageAutoPlayingAudio) {
          const msgKey = 'audioPlayBackError'
          message.info({ content: `Audio playback failed`, key: msgKey })
        }
        // // try playing next audio
        // onAfterPlayAudio()
        // finish autoplay stage
        endAutoPlayStage()
      })
      refIsAudioAutoPlayed.current = true
    }
  }, [playingAudio, controls, endAutoPlayStage])

  // Display word audio playing state
  useEffect(() => {
    const msgKey = msgKeyPlayAudio
    // if (isLoading) {
    //   message.loading({
    //     key: msgKey,
    //     content: `Loading word pronunciation`,
    //     duration: 0,
    //   })
    //   return
    // }
    if (state.playing) {
      setIsPlayingAudio(true)
      message.info({
        key: msgKey,
        icon: (
          <VolumeIcon className="*:*:fill-[#1890ff] w-[16px] h-[16px] mr-1" />
        ),
        content: `Playing audio`,
        duration: 0,
      })
    } else {
      setIsPlayingAudio(false)
      message.destroy(msgKey)
    }
    return () => {
      message.destroy(msgKey)
    }
  }, [state.playing])

  useEffect(() => {
    if (refIsAudioAutoPlayed.current && ref.current?.ended) {
      onAfterPlayAudio()
    }
  }, [ref, ref.current?.ended, onAfterPlayAudio])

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
      if (lastAttemptIndex < WORD_PRACTICE_ATTEMPT_MAX - 1) {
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
            `go next task on reached max attempt ${WORD_PRACTICE_ATTEMPT_MAX} by ${lastAttemptIndex}`,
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
    latestIsAutoStartAnswering,
  ])

  const guidingArea = (
    <div className={styles.guidingArea}>
      {isInStageAutoPlayingAudio && (
        <>
          {/* <div
            className={`flex justify-center items-center w-[100px] h-[100px]`}
          > */}
          <Tooltip title="Playing audio. Click above to skip">
            <div
              className={`
                      flex justify-center items-center w-[64px] h-[64px] 
                      text-[#26A347] bg-[#FFFFFFF2] rounded-full cursor-pointer
                      border-4 border-solid border-[#26A347]
                    `}
              onClick={handleSkipAudio}
            >
              <VolumeIcon className={`*:*:fill-[#26A347] w-[40px] h-[40px]`} />
            </div>
          </Tooltip>
          {/* </div> */}
          {isShowActionGuiding && (
            <div className={classNames(styles.operationGuiding)}>
              {`Playing audio. Click above to skip`}
            </div>
          )}
        </>
      )}
      {/* {isRecordingUserAudio && !supportSpeechRecognition && (
        <div className={classNames(styles.operationGuiding)}>
          {`Your browser doesn't support speech recognition. You can click the button above to abort ahead of time.`}
        </div>
      )} */}
      {!isAutoStartAnswering &&
        taskWordInfo &&
        !isInStageAutoPlayingAudio &&
        !isCountingDownStart &&
        !isCountingDownAnswering &&
        !isCountingDownRetry &&
        !isCountingDownGoNext &&
        !isAssessingUserAudio &&
        !hasAnswered && (
          <>
            <Tooltip title="click the button to start answering">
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
      {/* {isRecordingUserAudio && (
              <div
                className={classNames(
                  `px-4 py-2 font-normal text-[14px] leading-[22px] text-[#666666] bg-[#FFFFFF73] rounded-3xl`,
                )}
              >
                {`You can start reading the word`}
              </div>
            )} */}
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
            {`Ready to read to word`}
          </div>
        </>
      )}
      {isCountingDownAnswering && (
        <div className={classNames(styles.operationGuiding)}>
          <span
            className={`text-[#FD7A24]`}
          >{`${timerAnsweringRestDurationSec}s`}</span>
          {` to read the word`}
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
                <div className={classNames(styles.operationGuiding)}>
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
                {isLoadingGetVocabWord ? (
                  <Skeleton active round />
                ) : (
                  <div className={styles.infoCardLayout}>
                    <div className={styles.main}>
                      {imageUrl && (
                        <ANTDImage
                          wrapperClassName={styles.guessingPicture}
                          src={imageUrl}
                          alt=""
                        />
                      )}
                      {!imageUrl && isLoadingGetVocabWordImage && (
                        <div
                          className={classNames(
                            styles.guessingPicture,
                            styles.guessingPictureLoading,
                          )}
                        >
                          <LoadingOverlay isLoading={true} />
                        </div>
                      )}
                    </div>
                    <div className={styles.titleLayout}>
                      <div className={styles.titleMainLayout}>
                        <div className={classNames(styles.title, `relative`)}>
                          {word}
                        </div>
                        {isShowTranslation && wordTranslation && (
                          <div className={styles['title-2']}>
                            {wordTranslation}
                          </div>
                        )}
                      </div>
                      {isShowWordExtra && (
                        <div className={styles.titleExtraLayout}>
                          <div className={styles.extraInfo}>
                            {wordExtraValid.map((v, i, arr) => {
                              return (
                                <React.Fragment key={i}>
                                  <div
                                    className={classNames(
                                      'partOfSpeech' === v.key
                                        ? `italic whitespace-nowrap`
                                        : ``,
                                    )}
                                  >
                                    {v.value}
                                  </div>
                                  {arr.length - 1 !== i && (
                                    <Divider
                                      className={`m-0 border-[#999]`}
                                      type="vertical"
                                    />
                                  )}
                                </React.Fragment>
                              )
                            })}
                          </div>
                          {wordAudio && (
                            <div
                              className={classNames(styles.playTrigger, {
                                [styles.playing]:
                                  isPlayingAudio &&
                                  vocabBankPronunciationDefn.word.relatedKey ===
                                    playingAudio?.key,
                                [styles.disabled]: isInStageAutoPlayingAudio,
                              })}
                              onClick={() => handleAudio(wordAudio)}
                            >
                              <VolumeIcon className={styles.icon} />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    {!breakpoints.isMobile &&
                      !isSkipped &&
                      !(hasAnswered && isAnswerCorrect) &&
                      giveUpButtonContainer}
                  </div>
                )}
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
                  <div className={classNames(styles.descriptionCard)}>
                    {isLoadingGetVocabWord ? (
                      <Skeleton active round />
                    ) : (
                      <ul className={styles.descriptionDetail}>
                        {descDefn.map((defn, i) => {
                          const isShowField = defn.items.length > 0
                          if (!isShowField) {
                            return null
                          }
                          return (
                            <li key={defn.label} className={styles.item}>
                              <div className={styles.layout}>
                                <div className={classNames(styles.label)}>
                                  <span className={classNames(`relative`)}>
                                    {defn.label}
                                    {`:`}
                                  </span>
                                </div>
                                {defn.items.map((item, index) => {
                                  const sentence = item.value
                                  const sentenceTranslation = item.translation
                                  const audio = audios.find(
                                    (audio) =>
                                      `${defn.key}${index}` === audio.key,
                                  )
                                  const isPlaying =
                                    isPlayingAudio &&
                                    playingAudio?.key?.includes(defn.key)
                                  return (
                                    <div className={styles.content} key={index}>
                                      <div className={classNames(styles.value)}>
                                        <span className={``}>
                                          {(sentence || '')
                                            ?.split(
                                              /<b>|<\/b>|<B>|<\/B>|<br>|<\/br>|<Br>|<\/Br>|<BR>|<\/BR>/,
                                            )
                                            ?.reduce(
                                              (
                                                acc: {
                                                  text: string
                                                  highlight: boolean
                                                }[],
                                                v: string,
                                                i: number,
                                              ) => {
                                                const isHighlight = 0 !== i % 2
                                                if (isHighlight) {
                                                  acc.push({
                                                    text: v,
                                                    highlight: isHighlight,
                                                  })
                                                } else {
                                                  acc = [
                                                    ...acc,
                                                    ...splitIgnoreCases(
                                                      v,
                                                      word || '',
                                                    ).map((v) => {
                                                      return {
                                                        text: v,
                                                        highlight:
                                                          v.toLowerCase() ===
                                                          word?.toLowerCase(),
                                                      }
                                                    }),
                                                  ]
                                                }
                                                return acc
                                              },
                                              [],
                                            )
                                            ?.map(
                                              (
                                                v: {
                                                  text: string
                                                  highlight: boolean
                                                },
                                                i: number,
                                              ) => {
                                                return (
                                                  <React.Fragment key={i}>
                                                    <span
                                                      className={classNames({
                                                        [styles[
                                                          'text-highlight'
                                                        ]]: v.highlight,
                                                      })}
                                                    >
                                                      {v.text}
                                                    </span>
                                                  </React.Fragment>
                                                )
                                              },
                                            )}
                                          {/* {word
                                            ? splitIgnoreCases(
                                                sentence || '',
                                                word,
                                              ).map((v, i) => {
                                                return (
                                                  <React.Fragment key={i}>
                                                    {word.toLowerCase() ===
                                                    v.toLowerCase() ? (
                                                      <span
                                                        className={
                                                          styles[
                                                            'text-highlight'
                                                          ]
                                                        }
                                                      >
                                                        {v}
                                                      </span>
                                                    ) : (
                                                      <span>{v}</span>
                                                    )}
                                                  </React.Fragment>
                                                )
                                              })
                                            : sentence} */}
                                        </span>
                                        {audio && (
                                          <div
                                            className={classNames(
                                              styles.playTrigger,
                                              {
                                                [styles.playing]: isPlaying,
                                                [styles.disabled]:
                                                  isInStageAutoPlayingAudio,
                                                [styles.hoverToShow]:
                                                  !isInStageAutoPlayingAudio &&
                                                  !isPlaying,
                                              },
                                            )}
                                            onClick={() => handleAudio(audio)}
                                          >
                                            <VolumeIcon
                                              className={styles.icon}
                                            />
                                          </div>
                                        )}
                                      </div>
                                      {isShowTranslation &&
                                        sentenceTranslation && (
                                          <div className={styles.info}>
                                            {(sentenceTranslation || '')
                                              ?.split(
                                                /<b>|<\/b>|<B>|<\/B>|<br>|<\/br>|<Br>|<\/Br>|<BR>|<\/BR>/,
                                              )
                                              ?.reduce(
                                                (
                                                  acc: {
                                                    text: string
                                                    highlight: boolean
                                                  }[],
                                                  v: string,
                                                  i: number,
                                                ) => {
                                                  const isHighlight =
                                                    0 !== i % 2
                                                  if (isHighlight) {
                                                    acc.push({
                                                      text: v,
                                                      highlight: isHighlight,
                                                    })
                                                  } else {
                                                    acc = [
                                                      ...acc,
                                                      ...splitIgnoreCases(
                                                        v,
                                                        wordTranslation || '',
                                                      ).map((v) => {
                                                        return {
                                                          text: v,
                                                          highlight:
                                                            v.toLowerCase() ===
                                                            wordTranslation?.toLowerCase(),
                                                        }
                                                      }),
                                                    ]
                                                  }
                                                  return acc
                                                },
                                                [],
                                              )
                                              ?.map(
                                                (
                                                  v: {
                                                    text: string
                                                    highlight: boolean
                                                  },
                                                  i: number,
                                                ) => {
                                                  return (
                                                    <React.Fragment key={i}>
                                                      <span
                                                        className={classNames({
                                                          [styles[
                                                            'text-highlight'
                                                          ]]: v.highlight,
                                                        })}
                                                      >
                                                        {v.text}
                                                      </span>
                                                    </React.Fragment>
                                                  )
                                                },
                                              )}
                                            {/* {wordTranslation
                                              ? splitIgnoreCases(
                                                  sentenceTranslation || '',
                                                  wordTranslation,
                                                ).map((v, i) => {
                                                  return (
                                                    <React.Fragment key={i}>
                                                      {wordTranslation.toLowerCase() ===
                                                      v.toLowerCase() ? (
                                                        <span
                                                          className={
                                                            styles[
                                                              'text-highlight'
                                                            ]
                                                          }
                                                        >
                                                          {v}
                                                        </span>
                                                      ) : (
                                                        <span>{v}</span>
                                                      )}
                                                    </React.Fragment>
                                                  )
                                                })
                                              : sentenceTranslation} */}
                                          </div>
                                        )}
                                    </div>
                                  )
                                })}
                              </div>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </div>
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
        {audio}
        {audioRecorded}
      </div>
    </div>
  )
}
