import React, { useCallback, useEffect, useRef, useState } from 'react'
import styles from './index.module.scss'
import classNames from 'classnames'
import RecordButton from '../RecordButton'
import {
  Alert,
  Image as ANTDImage,
  Divider,
  Input,
  message,
  Tooltip,
} from 'antd'
import {
  Tasks,
  WORD_SPELLING_PRACTICE_ATTEMPT_MAX,
  WORD_SPELLING_PRACTICE_AUTO_START_DELAY_MS,
  WORD_SPELLING_PRACTICE_GO_NEXT_DELAY_MS,
  WORD_SPELLING_PRACTICE_ANSWERING_MAX_DURATION_MS,
  WORD_SPELLING_PRACTICE_RETRY_DELAY_MS,
  TaskStatus,
} from '../../constant'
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
import { useAudio, useLatest } from 'react-use'
import { OTPProps, OTPRef } from 'antd/es/input/OTP'
import { useDispatch, useSelector } from 'react-redux'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { selectVocabBank, vocabBankActions } from '../../slice'
import {
  useCallAnswerWordDictation,
  useCallGetVocabGuess,
  useCallGetWordTaskState,
  useCallSkipTask,
} from '~/api/call/studentPlatform/callVocabBankApi'
import Image, { ImageProps } from 'next/image'
// import imgTommy from '~/assets/images/tommy-thumb.png'
import imgMascot from '~/assets/images/vocab-trainer/mascot_fist.png'
import VolumeIcon from '~/assets/icons/VolumeIcon'
import WordScorePanel from '../WordScorePanel'
import { useSelectPracticingWordLatestPractice } from '../../utils'
import { useVocabBankSettings } from '~/pageComponents/settings/utils'
import {
  sentenceTranslationDefault,
  sentenceTranslationOptions,
} from '~/constant/speakExercise'
import { KeyboardIcon } from '~/assets/icons/KeyboardIcon'
import useBreakpoints from '~/hooks/useBreakpoints'
import { formDefnSettingGlobal } from '~/pageComponents/settings/constants'

const placeholder = '-'

export interface SpellingPracticeProps {
  isShowActionGuiding?: boolean
  onAfterFinish?: Function
  onSkipWord?: Function
}

export default function SpellingPractice(props: SpellingPracticeProps) {
  const { isShowActionGuiding = true, onAfterFinish, onSkipWord } = props

  const dispatch = useDispatch()
  const breakpoints = useBreakpoints()

  // const { userSetting } = useSelector(selectAppStudentPlatform)

  const {
    practicingLevelId,
    practicingLevel,
    practicingWordId,
    practicingWord,
    practicingWordProgress,
    taskWordDictation,
  } = useSelector(selectVocabBank)

  const latestPractice = useSelectPracticingWordLatestPractice(
    Tasks.WordDictation.taskKey,
  )

  const practiceDurationRecorderRef = useRef<Date | null>(null)

  const { call: callGetVocabGuess, isLoading: isLoadingGetVocabGuess } =
    useCallGetVocabGuess()
  const {
    call: callAnswerWordDictation,
    isLoading: isLoadingAnswerWordDictation,
  } = useCallAnswerWordDictation()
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

  const isAutoStartAnswering = !!vocabBankSettings['AutoStartAnswering']
  const latestIsAutoStartAnswering = useLatest(isAutoStartAnswering)

  const guidingSentence = `What word does this picture show? Type it out letter by letter!`

  const word = taskWordDictation?.word
  const wordTranslation = taskWordDictation?.wordI18n?.[translationLocale || '']
  const [imageUrl, setImageUrl] = useState('')

  const wordLength = word?.length

  const isShowTranslation = !!sentenceTranslationOptions.find(
    (option) => translationLocale === option.value,
  )?.i18n

  const [inputWord, setInputWord] = useState('')
  const [inputMode, setInputMode] = useState<'audio' | 'keyboard'>(
    // isSupportSpeechRecognition() ? 'audio' : 'keyboard',
    'keyboard',
  )
  const inputRef = useRef<OTPRef>(null)
  const appendInputWordSafe = useCallback(
    (increment: string) =>
      setInputWord((prev) => {
        console.log(prev, increment, prev + increment, wordLength)
        return (prev + increment).slice(0, wordLength)
      }),
    [wordLength],
  )
  const inputWordFormatted = inputWord.toUpperCase()
  const latestInputWord = useLatest(inputWord)
  const latestInputMode = useLatest(inputMode)

  const [hasAnswered, setHasAnswered] = useState(false)
  const [isAnswerCorrect, setIsAnswerCorrect] = useState(false)

  const latestHasAnswered = useLatest(hasAnswered)

  const lastAttemptIndex =
    'number' ==
    typeof practicingWordProgress?.[Tasks.WordDictation.taskKey]?.attempted
      ? (practicingWordProgress?.[Tasks.WordDictation.taskKey]
          ?.attempted as number)
      : -1
  const currentAttemptIndex = lastAttemptIndex + 1

  const latestCurrentAttemptIndex = useLatest(currentAttemptIndex)

  const timerFocus = useRef<NodeJS.Timeout | null>(null)
  const timerFocusDurationMaxMs = 500
  const focusInput = () => {
    if (timerFocus.current) {
      clearTimeout(timerFocus.current)
    }
    timerFocus.current = setTimeout(() => {
      inputRef?.current?.focus()
    }, timerFocusDurationMaxMs)
  }

  const timerStartRef = useRef<NodeJS.Timeout | null>(null)
  const timerStartIntervalMs = 1 * 1000
  const timerStartDurationMaxMs = WORD_SPELLING_PRACTICE_AUTO_START_DELAY_MS
  const [timerStartDurationMs, setTimerStartDurationMs] = useState(0)
  const timerStartDurationSec = millisecondsToSeconds(timerStartDurationMs)
  const timerStartRestDurationSec = millisecondsToSeconds(
    timerStartDurationMaxMs - timerStartDurationMs,
  )

  const timerAnsweringRef = useRef<NodeJS.Timeout | null>(null)
  const timerAnsweringIntervalMs = 1 * 1000
  const timerAnsweringDurationMaxMs =
    WORD_SPELLING_PRACTICE_ANSWERING_MAX_DURATION_MS
  const [timerAnsweringDurationMs, setTimerAnsweringDurationMs] = useState(0)
  const timerAnsweringDurationSec = millisecondsToSeconds(
    timerAnsweringDurationMs,
  )
  const timerAnsweringRestDurationSec = millisecondsToSeconds(
    timerAnsweringDurationMaxMs - timerAnsweringDurationMs,
  )

  // const timerDetectSilenceRef = useRef<NodeJS.Timeout | null>(null)
  // const timerDetectSilenceDurationMaxMs =
  //   WORD_PRACTICE_RECORD_AUDIO_SILENCE_TIMEOUT_MS

  const timerRetryRef = useRef<NodeJS.Timeout | null>(null)
  const timerRetryIntervalMs = 1 * 1000
  const timerRetryDurationMaxMs = WORD_SPELLING_PRACTICE_RETRY_DELAY_MS
  const [timerRetryDurationMs, setTimerRetryDurationMs] = useState(0)
  const timerRetryDurationSec = millisecondsToSeconds(timerRetryDurationMs)
  const timerRetryRestDurationSec = millisecondsToSeconds(
    timerRetryDurationMaxMs - timerRetryDurationMs,
  )

  const timerGoNextRef = useRef<NodeJS.Timeout | null>(null)
  const timerGoNextIntervalMs = 1 * 1000
  const timerGoNextDurationMaxMs = WORD_SPELLING_PRACTICE_GO_NEXT_DELAY_MS
  const [timerGoNextDurationMs, setTimerGoNextDurationMs] = useState(0)
  const timerGoNextDurationSec = millisecondsToSeconds(timerGoNextDurationMs)
  const timerGoNextRestDurationSec = millisecondsToSeconds(
    timerGoNextDurationMaxMs - timerGoNextDurationMs,
  )

  const isRecognitionStoppedByCancelRef = useRef(false)

  const streamRef = useRef<MediaStream | null>(null)
  const recognitionRef = useRef<InstanceType<
    typeof CompatibleSpeechRecognition
  > | null>(null)

  const supportSpeechRecognition = isSupportSpeechRecognition()

  const [isRecognizingUserAudio, setIsRecognizingUserAudio] = useState(false)
  // const [isAssessingUserAnswer, setIsAssessingUserAnswer] = useState(false)
  const isAssessingUserAnswer =
    isLoadingAnswerWordDictation || isLoadingGetWordTaskState

  const latestIsRecognizingUserAudio = useLatest(isRecognizingUserAudio)

  const [isCountingDownStart, setIsCountingDownStart] = useState(false)
  const [isCountingDownAnswering, setIsCountingDownAnswering] = useState(false)
  const [isCountingDownRetry, setIsCountingDownRetry] = useState(false)
  const [isCountingDownGoNext, setIsCountingDownGoNext] = useState(false)

  const latestIsCountingDownStart = useLatest(isCountingDownStart)
  const latestIsCountingDownAnswering = useLatest(isCountingDownAnswering)
  const latestIsCountingDownRetry = useLatest(isCountingDownRetry)
  const latestIsCountingDownGoNext = useLatest(isCountingDownGoNext)

  const [isSkipped, setIsSkipped] = useState(false)

  const isInputDisabled =
    (word && word.length === inputWord.length) ||
    isCountingDownStart ||
    isCountingDownGoNext ||
    isCountingDownRetry
  // || !isCountingDownAnswering

  const [isPlayingAudio, setIsPlayingAudio] = useState(false)

  const refIsAudioAutoPlayed = useRef(false)
  const [audioUrl, setAudioUrl] = useState('')
  const [audio, state, controls, ref] = useAudio({
    src: audioUrl || '',
  })

  const handleAudio = () => {
    console.log('handleAudio', state.playing)
    if (state.playing) {
      controls.pause()
      controls.seek(0)
      return
    } else {
      controls.play()?.catch((err: any) => {
        const msgKey = 'audioPlayBackError'
        message.info({ content: `Audio playback failed`, key: msgKey })
      })
    }
  }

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
  }, [timerGoNextDurationMaxMs, onNext, timerGoNextIntervalMs])
  const endTimerGoNextDurationCounting = () => {
    if (timerGoNextRef.current) {
      clearTimeout(timerGoNextRef.current)
      setIsCountingDownGoNext(false)
    }
  }

  const handleGuessingPictureLoad: ImageProps['onLoad'] = (e) => {
    console.log('handleGuessingPictureLoad', e)
    // TODO:
  }

  const handleGuessingPictureError: ImageProps['onError'] = (e) => {
    console.log('handleGuessingPictureError', e)
    // TODO:
  }

  const handleStartRecognizing = useCallback(() => {
    if (!word) {
      return
    }
    try {
      if (!recognitionRef.current) {
        recognitionRef.current = new CompatibleSpeechRecognition()
        const speechRecognitionList = new CompatibleSpeechGrammarList()
        const grammarName = ''
        const grammarWords = [
          ...Array.from({
            length: 'z'.charCodeAt(0) - 'a'.charCodeAt(0) + 1,
          }).map((_, i) => String.fromCharCode('a'.charCodeAt(0) + i)),
          ...Array.from({
            length: 'Z'.charCodeAt(0) - 'A'.charCodeAt(0) + 1,
          }).map((_, i) => String.fromCharCode('A'.charCodeAt(0) + i)),
        ]
        const grammar = `#JSGF V1.0; grammar ${'letters'}; public <${'letter'}> = ${grammarWords.join(' | ')} ;`
        console.log('grammar', grammar)
        speechRecognitionList.addFromString(grammar, 1)
        recognitionRef.current.grammars = speechRecognitionList
        recognitionRef.current.lang = 'en-US'
        recognitionRef.current.continuous = false
        recognitionRef.current.interimResults = false
        recognitionRef.current.addEventListener('start', (e) => {
          console.log('SpeechRecognition start', e)
          setIsRecognizingUserAudio(true)
        })
        recognitionRef.current.addEventListener('end', (e) => {
          console.log('SpeechRecognition end', e)
          setIsRecognizingUserAudio(false)

          if (isRecognitionStoppedByCancelRef.current) {
            return
          }
          handleStartRecognizing()
        })
        recognitionRef.current.addEventListener('result', (e) => {
          const result = e.results?.[0]?.[0]
          console.log('SpeechRecognition result', e, result)
          if (!result || true !== e.results?.[0]?.isFinal) {
            return
          }
          const transcript = result.transcript
          console.log('result.transcript', transcript)
          const elements = transcript.split(/\s/)
          console.log('elements', elements)

          const letterMap: { [key: string]: string } = {
            bee: 'B',
            be: 'B',
            sea: 'C',
            see: 'C',
            dee: 'D',
            the: 'D',
            ef: 'F',
            je: 'G',
            age: 'G',
            ache: 'H',
            aitch: 'H',
            eye: 'I',
            jay: 'J',
            okay: 'K',
            el: 'L',
            hell: 'L',
            em: 'M',
            en: 'N',
            oh: 'O',
            pee: 'P',
            queue: 'Q',
            are: 'R',
            ess: 'S',
            tea: 'T',
            you: 'U',
            vee: 'V',
            we: 'W',
            double: 'W',
            ex: 'X',
            why: 'Y',
            zed: 'Z',
            zee: 'Z',
          }
          elements.forEach((elem) => {
            const item = (letterMap[elem.toLowerCase()] || elem).toLowerCase()
            console.log(elem, item)

            const inputWord = latestInputWord.current
            // recognize as word
            if (item.length > 1) {
              if (
                item.length <= word.length - inputWord.length &&
                item ===
                  word.slice(inputWord.length, inputWord.length + item.length)
              ) {
                appendInputWordSafe(item)
              }
              return
            }

            // recognizee as letter
            if (1 === item.length) {
              if (/[a-zA-Z]/g.test(item)) {
                appendInputWordSafe(item)
              }
              return
            }
          })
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
      recognitionRef.current?.start()
    } catch (err: any) {
      console.log(`Recognition failed`, err)
      message.info(err?.message || `Recognition failed`)
    }
  }, [appendInputWordSafe, latestInputWord, word])

  const handleEndRecognizing = () => {
    recognitionRef.current?.abort()
    recognitionRef.current = null
  }

  const onInputDone = useCallback(async () => {
    endTimerAnsweringDurationCounting()

    const msgKey = Date.now().toString()
    try {
      const costSeconds = practiceDurationRecorderRef.current
        ? differenceInSeconds(new Date(), practiceDurationRecorderRef.current)
        : 0
      const reqData = {
        vocabWordId: practicingWordId,
        attempt: latestCurrentAttemptIndex.current,
        userInput: latestInputWord.current,
        roundId: practicingLevel?.currentRoundId,
        costSeconds,
      }
      const result = await callAnswerWordDictation(reqData)
      console.log('callAnswerWordDictation', reqData, result)
      const { data, statusCode, error } = result ?? {}
      practiceDurationRecorderRef.current = new Date()
      if (200 !== statusCode || !data) {
        message.error({
          content: error?.message || `Request failed`,
          key: msgKey,
        })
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
  }, [
    callAnswerWordDictation,
    callGetWordTaskState,
    dispatch,
    latestCurrentAttemptIndex,
    latestInputWord,
    practicingWordId,
    practicingLevel?.currentRoundId,
    practicingLevel?.id,
  ])

  const onAnswered = useCallback(() => {
    onInputDone()
  }, [onInputDone])

  const startTimerAnsweringDurationCounting = useCallback(() => {
    const timerIntervalMs = timerAnsweringIntervalMs
    const timerDurationMaxMs = timerAnsweringDurationMaxMs
    endTimerAnsweringDurationCounting()
    setIsCountingDownAnswering(true)
    timerAnsweringRef.current = setTimeout(() => {
      setIsCountingDownAnswering(false)
      setTimerAnsweringDurationMs((prev) => {
        const newDuration = prev + timerIntervalMs
        if (newDuration >= timerDurationMaxMs) {
          onAnswered()
        } else {
          startTimerAnsweringDurationCounting()
        }
        return newDuration
      })
    }, timerAnsweringIntervalMs)
  }, [timerAnsweringDurationMaxMs, timerAnsweringIntervalMs, onAnswered])
  const endTimerAnsweringDurationCounting = () => {
    const timer = timerAnsweringRef.current
    if (timer) {
      clearTimeout(timer)
      setIsCountingDownAnswering(false)
    }
  }

  const onStart = useCallback(() => {
    const inputMode = latestInputMode.current
    // if (latestHasAnswered.current) {
    //   setHasAnswered(false)
    //   setIsAnswerCorrect(false)
    //   setInputWord('')
    // }
    if ('audio' === inputMode) {
      handleStartRecognizing()
    }
    // not affecting, why?
    if ('keyboard' === inputMode) {
      focusInput()
    }

    // whether set time limit for user to answer
    setTimerAnsweringDurationMs(0)
    startTimerAnsweringDurationCounting()
  }, [
    handleStartRecognizing,
    latestInputMode,
    startTimerAnsweringDurationCounting,
  ])

  const startTimerStartDurationCounting = useCallback(() => {
    endTimerStartDurationCounting()
    setIsCountingDownStart(true)
    // setHasAnswered(false)
    // setIsAnswerCorrect(false)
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
  }, [timerStartDurationMaxMs, onStart, timerStartIntervalMs])
  const endTimerStartDurationCounting = () => {
    if (timerStartRef.current) {
      clearTimeout(timerStartRef.current)
      setIsCountingDownStart(false)
    }
  }

  const onAfterPlayAudio = useCallback(() => {
    // TODO:
  }, [])

  const onRetry = useCallback(() => {
    setHasAnswered(false)
    setIsAnswerCorrect(false)
    setInputWord('')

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

  const handleInput: OTPProps['onInput'] = (e) => {
    // console.log('handleInput', e, e.nativeEvent.data)
    const value = Array.prototype.map
      .call(
        inputRef.current?.nativeElement?.querySelectorAll('input') ?? [],
        (elem) => {
          return elem.value || elem.getAttribute('value')
        },
      )
      .join('')
    console.log('handleInput', e, value)
    handleInputChange?.(value)
  }

  const handleInputChange: OTPProps['onChange'] = (v) => {
    console.log('handleInputChange', v)
    setInputWord(v.toLowerCase())
  }

  const handleManualStart = () => {
    const isCountingDownAnswering = latestIsCountingDownAnswering.current
    const isAutoStartAnswering = latestIsAutoStartAnswering.current
    if (!isAutoStartAnswering && !isCountingDownAnswering) {
      setHasAnswered(false)
      setIsAnswerCorrect(false)
      setInputWord('')

      // setTimerStartDurationMs(0)
      // startTimerStartDurationCounting()
      onStart()
    }
  }

  const handleSkipTask = async () => {
    if (!ref.current?.paused) {
      ref.current?.pause()
    }

    isRecognitionStoppedByCancelRef.current = true
    handleEndRecognizing()
    endTimerStartDurationCounting()
    endTimerAnsweringDurationCounting()
    endTimerGoNextDurationCounting()
    endTimerRetryDurationCounting()
    if (timerFocus.current) {
      clearTimeout(timerFocus.current)
    }

    const msgKey = Date.now().toString()
    try {
      const costSeconds = practiceDurationRecorderRef.current
        ? differenceInSeconds(new Date(), practiceDurationRecorderRef.current)
        : 0
      const reqData = {
        roundId: practicingLevel?.currentRoundId as number,
        taskId: Tasks.WordDictation.taskId,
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
        dataWordProgress?.[Tasks.WordDictation.taskKey]?.status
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

  // Fetch initial data
  useEffect(() => {
    const fetch = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = {
          vocabWordId: practicingWordId,
        }
        const result = await callGetVocabGuess(reqData)
        console.log('callGetVocabWord', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        dispatch(vocabBankActions.setState({ taskWordDictation: data }))
        setImageUrl(data.imageUrl)
        setAudioUrl(data.audioUrl)
        // setImageUrl(
        //   `https://www.geron.org/Portals/0/ThemePluginPro/uploads/2023/9/13/Advocacy.jpg`,
        // )
        // setAudioUrl(
        //   `https://dictionary.cambridge.org/media/english/us_pron/d/def/defin/definition.mp3`,
        // )
        practiceDurationRecorderRef.current = new Date()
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
  }, [callGetVocabGuess, dispatch, practicingWordId])

  // Auto start task
  useEffect(() => {
    if (taskWordDictation && latestIsAutoStartAnswering.current) {
      setTimerStartDurationMs(0)
      startTimerStartDurationCounting()
    }
  }, [
    latestIsAutoStartAnswering,
    startTimerStartDurationCounting,
    taskWordDictation,
  ])

  // Clean up
  useEffect(() => {
    return () => {
      if (!ref.current?.paused) {
        ref.current?.pause()
      }

      isRecognitionStoppedByCancelRef.current = true
      handleEndRecognizing()
      endTimerStartDurationCounting()
      endTimerAnsweringDurationCounting()
      endTimerGoNextDurationCounting()
      endTimerRetryDurationCounting()
      if (timerFocus.current) {
        clearTimeout(timerFocus.current)
      }

      dispatch(vocabBankActions.clearWordDictationTaskState())
      dispatch(vocabBankActions.setState({ isSkippingTask: false }))
    }
  }, [])

  // // Autoplay word audio on fetching word audio url done
  // useEffect(() => {
  //   if (audioUrl && !refIsAudioAutoPlayed.current) {
  //     console.log('autoPlay', audioUrl)
  //     controls.play()
  //     refIsAudioAutoPlayed.current = true
  //   }
  // }, [audioUrl, controls])

  // Display word audio playing state
  useEffect(() => {
    const msgKey = 'playingWordAudio'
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

  // Switch inputMode
  useEffect(() => {
    if ('audio' === inputMode) {
      if (latestIsRecognizingUserAudio.current) {
        // TODO:
        return
      }
      // setTimerStartDurationMs(0)
      // startTimerStartDurationCounting()

      return () => {
        endTimerStartDurationCounting()
      }
    } else {
      if (latestIsRecognizingUserAudio.current) {
        isRecognitionStoppedByCancelRef.current = true
        handleEndRecognizing()
      }
    }
    // if ('keyboard' === inputMode) {
    //   focusInput()
    // }
  }, [inputMode, latestIsRecognizingUserAudio, startTimerStartDurationCounting])

  // After user input
  useEffect(() => {
    if (wordLength && inputWord.length === wordLength) {
      if (latestIsRecognizingUserAudio.current) {
        isRecognitionStoppedByCancelRef.current = true
        handleEndRecognizing()
      }

      onInputDone()
    }
  }, [
    inputWord,
    onInputDone,
    startTimerStartDurationCounting,
    startTimerGoNextDurationCounting,
    wordLength,
    latestIsRecognizingUserAudio,
  ])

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
      if (lastAttemptIndex < WORD_SPELLING_PRACTICE_ATTEMPT_MAX - 1) {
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
            `go next task on reached max attempt ${WORD_SPELLING_PRACTICE_ATTEMPT_MAX} by ${lastAttemptIndex}`,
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
      {/* {!supportSpeechRecognition && (
        <div className={styles.operationGuiding}>
          {`Your browser doesn't support speech recognition. You can click the recorder icon to go next ahead of time.`}
        </div>
      )} */}
      {/* {!isAutoStartAnswering &&
        taskWordDictation &&
        !isCountingDownStart &&
        !isCountingDownAnswering &&
        !isCountingDownRetry &&
        !isCountingDownGoNext &&
        !isAssessingUserAnswer &&
        !hasAnswered && (
          <>
            <div
              className={`flex justify-center items-center w-[100px] h-[100px]`}
            >
              <div
                className={`
                  flex justify-center items-center w-[64px] h-[64px] 
                  bg-[#FFFFFFF2] rounded-full cursor-pointer
                  border-4 border-solid border-[#26A347]
                `}
                onClick={handleManualStart}
              >
                <KeyboardIcon
                  className={`w-[40px] h-[40px] *:fill-[#26A347]`}
                />
              </div>
            </div>
            <div className={classNames(styles.operationGuiding)}>
              {`click the button to start answering`}
            </div>
          </>
        )} */}
      {isRecognizingUserAudio && (
        <>
          <RecordButton isRecording={isRecognizingUserAudio} />
          {/* <div
                    className={classNames(
                      `px-4 py-2 min-w-[88px] text-center font-normal text-[14px] leading-[22px] text-[#666666] bg-[#FFFFFF73] rounded-3xl`,
                    )}
                  >
                    {`Please read out each letter of the word in the picture one by one, paying attention to pausing and fluency.`}
                  </div> */}
        </>
      )}
      {isAssessingUserAnswer && (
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
          {/* {!hasAnswered && ( */}
          <div
            className={`flex justify-center items-center w-[100px] h-[100px]`}
          >
            <div
              className={`
                flex justify-center items-center w-[64px] h-[64px]
                text-[#26A347] bg-[#FFFFFFF2] rounded-full
                border-4 border-solid border-[#26A347]
              `}
            >
              {timerStartRestDurationSec}
            </div>
          </div>
          {/* )} */}
          <div className={classNames(styles.operationGuiding)}>
            {'keyboard' === inputMode && `Ready to enter letters of the word`}
            {'audio' === inputMode && `Ready to read out letters of the word`}
          </div>
        </>
      )}
      {isCountingDownAnswering && (
        <div className={classNames(styles.operationGuiding)}>
          <span
            className={`text-[#FD7A24]`}
          >{`${timerAnsweringRestDurationSec}s`}</span>
          {` to answer`}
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
                {`Congratulations! You've passed, `}
                <span
                  className={`text-[#FD7A24]`}
                >{`${timerGoNextRestDurationSec}s`}</span>
                {` to next word`}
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
                {breakpoints.isMobile && (
                  <Divider className={`m-0`} type="horizontal" />
                )}
                <div className={styles.main}>
                  {imageUrl && (
                    <ANTDImage
                      wrapperClassName={styles.guessingPicture}
                      src={imageUrl}
                      alt=""
                      onLoad={handleGuessingPictureLoad}
                      onError={handleGuessingPictureError}
                    />
                  )}
                  {/* <img className={styles.img} src={imageUrl} alt="" /> */}
                </div>
                {((isShowTranslation && wordTranslation) || audioUrl) && (
                  <div className={styles.toolbar}>
                    <div className={styles.main}>
                      {isShowTranslation ? wordTranslation : null}
                    </div>
                    {audioUrl && (
                      <div className={styles.action} onClick={handleAudio}>
                        <VolumeIcon className={styles.icon} />
                      </div>
                    )}
                  </div>
                )}
                {/* {!breakpoints.isMobile &&
                  !isSkipped &&
                  !(hasAnswered && isAnswerCorrect) &&
                  giveUpButtonContainer} */}
              </div>
            </div>
            <div className={styles.trailing}>
              <div className={styles.panel}>
                {!breakpoints.isMobile &&
                  !isSkipped &&
                  !(hasAnswered && isAnswerCorrect) &&
                  skipButtonContainer}
                <div className={styles.main}>
                  <div className={styles.otpWrapper}>
                    <div className={styles.otp}>
                      <Input.OTP
                        ref={inputRef}
                        // status="error"
                        value={inputWordFormatted}
                        length={word?.length}
                        formatter={(v) => v.toUpperCase()}
                        disabled={isInputDisabled}
                        onInput={handleInput}
                        onChange={handleInputChange}
                        onFocus={handleManualStart}
                      />
                    </div>
                  </div>
                </div>
                {breakpoints.isMobile &&
                  !isSkipped &&
                  !(hasAnswered && isAnswerCorrect) && (
                    <div className={`flex justify-center gap-2`}>
                      {/* <div className={`flex-none`}>{giveUpButtonContainer}</div> */}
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
      {audio}
      {latestPractice && (
        <div className={styles.sidePanelWrapper}>
          <WordScorePanel currentTaskKey={Tasks.WordDictation.taskKey} />
        </div>
      )}
    </div>
  )
}
