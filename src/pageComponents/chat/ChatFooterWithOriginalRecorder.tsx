import ModalControlButton from '~/components/Button/ModalControlButton'
import styles from './ChatFooter.module.scss'
import RecordButton from '~/components/Button/RecordButton'
import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import { TipsIcon } from '~/assets/icons/TipsIcon'
import RecordRTC from 'recordrtc'
import { useDispatch } from 'react-redux'
import { AppState } from '~/redux/store'
import {
  exerciseAction,
  selectLessonContent,
  selectLessonSentences,
  useSelectLessonStudentSentences,
  selectRecordingUserAudio,
  useSelectCurrentSentence,
  useSelectIsPracticeDone,
  useSelectIsRecordBtnDisabled,
  selectExercise,
} from '~/redux/exercise/slice'
import {
  useCallUploadSpeakPractice,
  useCallGetLessonAssessment,
} from '~/api/call/speakExercise/callSpeakExerciseApi'
import { useSelector } from 'react-redux'
import { ResultIcon } from '~/assets/icons/ResultIcon'
import NextLessonIcon from '~/assets/icons/NextLessonIcon'
import PracticeAgainDialog from '~/components/Dialog/PracticeAgainDialog'
import { useRouter } from 'next/router'
import { Flex, message, Tooltip } from 'antd'
import stylesButton from '~/styles/components/button.module.scss'
import {
  checkMicrophone,
  ErrorKey,
  errorMessages,
  getSupportedRecordingMimeTypes,
} from '~/utils/recordUtils'
import PreviewControlVisible from '~/components/StudentLayout/PreviewControlVisible'
import classNames from 'classnames'
import { recordingDurationMaxMs } from '~/constant/speakExercise'
import { useRollbar } from '@rollbar/react'
import { useLatest } from 'react-use'
import { niceBytes } from '~/utils/utils'
import useBreakpoints from '~/hooks/useBreakpoints'

let chunks: Blob[] = []
let mediaRecorder: MediaRecorder | null = null
let timerRecording: any
const timerRecordingInterval = 1000
let recordingStartMs = 0
let recordingEndMs = 0

let recorder: RecordRTC | null = null
let stream: MediaStream | null = null

async function checkPermissions() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    stream.getTracks().forEach((track) => track.stop())
    // console.log('录音权限已授予')
  } catch (err) {
    // console.log(`无法获取录音权限`, err)
    throw err
  }
}

const TipsButton = () => {
  return (
    <ModalControlButton
      text={'Tips'}
      icon={<TipsIcon></TipsIcon>}
    ></ModalControlButton>
  )
}

export interface ChatFooterProps {
  onNext?: Function | null
  onPracticeAgain?: Function | null
  onViewWordList?: Function | null
}

const ChatFooter = (props: ChatFooterProps) => {
  const { onNext, onPracticeAgain, onViewWordList } = props

  const breakpoints = useBreakpoints()
  const router = useRouter()
  const rollbar = useRollbar()
  const refElemAudio = useRef<HTMLAudioElement>(null)
  const [recordingDuration, setRecordingDuration] = useState(0)
  const { callUploadSpeakPractice } = useCallUploadSpeakPractice()
  const { callGetLessonAssessment } = useCallGetLessonAssessment()

  const isRecordStoppedByCancelRef = useRef(false)

  const recordingMimeTypeRef = useRef('')

  const dispatch = useDispatch()
  const lessonContent = useSelector(selectLessonContent)
  const lessonContentId = lessonContent?.id
  const lessonContentResult = lessonContent?.result
  const nextLessonId = lessonContent?.nextContentId
  const isRecordingUserAudio = useSelector(selectRecordingUserAudio)
  const { overallSpeakAssessDialog } = useSelector(selectExercise)
  const overallSpeakAssessDialogOpen = overallSpeakAssessDialog.open

  const practiceCount = lessonContent?.practiceCount || 0
  const maxAttempts = lessonContent?.maxAttempts || 0
  const isAbleToPracticeAgain =
    maxAttempts > 0 ? practiceCount < maxAttempts : true

  const studentSentences = useSelectLessonStudentSentences()
  const currentSentence = useSelectCurrentSentence()
  const isRecordBtnDisabled = useSelectIsRecordBtnDisabled()
  const isPracticeDone = useSelectIsPracticeDone()

  const latestStudentSentences = useLatest(studentSentences)
  const latestCurrentSentence = useLatest(currentSentence)

  const isAppFramedIn = '/exercise' === router.pathname
  const isNextLessonExist = 'function' === typeof onNext || !!nextLessonId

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

  const startTimerRecordingDurationCounting = useCallback(() => {
    endTimerRecordingDurationCounting()
    timerRecording = setTimeout(() => {
      setRecordingDuration((recordingDuration) => {
        const newRecordingDuration = recordingDuration + timerRecordingInterval
        if (newRecordingDuration >= recordingDurationMaxMs) {
          stopRecording()
        } else {
          startTimerRecordingDurationCounting()
        }
        return newRecordingDuration
      })
    }, timerRecordingInterval)
  }, [stopRecording])
  const endTimerRecordingDurationCounting = () => {
    if (timerRecording) {
      clearTimeout(timerRecording)
    }
  }

  const onRecordingStart = useCallback(() => {
    console.log('onRecordingStart')
    recordingStartMs = Date.now()
    chunks = []

    setRecordingDuration(0)
    startTimerRecordingDurationCounting()
    dispatch(exerciseAction.setIsRecordingUserAudio(true))
  }, [dispatch, startTimerRecordingDurationCounting])

  const onRecordingStopped = useCallback(() => {
    console.log('onRecordingStopped')

    recordingEndMs = Date.now()
    const recordingDurationMs = recordingEndMs - recordingStartMs
    const recordingDuration = (recordingDurationMs / 1000).toFixed(1)
    console.log('recordingDuration', `${recordingDuration}s`)

    endTimerRecordingDurationCounting()
    dispatch(exerciseAction.setIsRecordingUserAudio(false))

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

    // // ONLY FOR DEV
    // const elemAudio = refElemAudio.current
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

    if (isRecordStoppedByCancelRef.current) {
      isRecordStoppedByCancelRef.current = false
      return
    }

    // upload recorded data for assessment
    const studentSentences = latestStudentSentences.current
    const currentSentence = latestCurrentSentence.current
    const formData = new FormData()
    formData.append('sentenceId', currentSentence?.id?.toString() || '')
    formData.append(
      'file',
      audioBlob!,
      `.${recordingMimeTypeRef.current.split('/')[1]}`,
    )
    ;(async () => {
      const msgKey = Date.now().toString()
      dispatch(exerciseAction.setIsAssessingUserAudio(true))
      const result = await callUploadSpeakPractice(formData)
      console.log('callUploadSpeakPractice', formData, result)
      dispatch(exerciseAction.setIsAssessingUserAudio(false))
      const { data, statusCode, error } = result || {}
      if (200 !== statusCode || !data) {
        message.error(error?.message || `Request failed`)
        return
      }

      if (false === data?.hasSpeech) {
        message.error({
          content: `No speech detected, please try again`,
          key: msgKey,
        })
        return
      }

      const userAudioUrl = data.userAudioUrl
      dispatch(
        exerciseAction.updateStudentSentenceAudioAndAssessment({
          // sentenceId: currentSentence?.id,
          sentenceId: currentSentence?.sequence,
          userAudioUrl,
          assessmentResult: data,
        }),
      )
      // if halfway, show halfway dialog
      // else continue
      let isHalfway = false
      if (studentSentences.length >= 2) {
        const currentSentenceIndex = studentSentences.findIndex(
          // (sentence) => currentSentence?.id === sentence.id,
          (sentence) => currentSentence?.sequence === sentence.sequence,
        )
        if (0 === studentSentences.length % 2) {
          isHalfway = currentSentenceIndex + 1 === studentSentences.length / 2
        } else {
          isHalfway =
            currentSentenceIndex + 1 === Math.ceil(studentSentences.length / 2)
        }
        // console.log(currentSentenceIndex, studentSentences.length, isHalfway)
      }
      if (isHalfway) {
        setTimeout(() => {
          dispatch(exerciseAction.toggleHalfwayDialog(true))
        }, 1000)
      } else {
        setTimeout(() => {
          dispatch(exerciseAction.finishCurrentSentence())
        }, 1500)
      }
    })()
  }, [
    callUploadSpeakPractice,
    dispatch,
    latestCurrentSentence,
    latestStudentSentences,
  ])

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

  const handleRecordClick = useCallback(async () => {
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
  }, [startRecording, stopRecording, isRecordingUserAudio, rollbar])

  const handleRecordCancelClick = () => {
    if (isRecordingUserAudio) {
      cancelRecording()
    }
  }

  const handlePracticeAgainClick = async () => {
    onPracticeAgain?.()
  }

  const handleViewWordListClick = () => {
    onViewWordList?.()
  }

  const handleViewResultClick = async () => {
    // // check if result existed
    // if (!lessonContentResult) {
    //   const result = await callGetLessonAssessment({
    //     contentId: lessonContentId as number,
    //   })
    //   // console.log('callGetLessonAssessment', result)
    //   if (!result || 200 !== result?.statusCode) {
    //     message.error(result?.error?.message || `Request failed`)
    //     return
    //   }
    //   const { data } = result
    //   // save result to store
    //   dispatch(exerciseAction.updateLessonAssessment(data))
    // }

    // overall assessment dialog
    dispatch(exerciseAction.toggleOverallSpeakAssessDialog(true))
  }

  const handleNextLessonClick = () => {
    if ('function' === typeof onNext) {
      onNext()
      return
    }
    if (isNextLessonExist) {
      router.push(
        `/course/${router.query.courseId}/lesson/${nextLessonId}/exercise`,
      )
    }
  }

  useEffect(() => {
    return () => {
      isRecordStoppedByCancelRef.current = true
      mediaRecorder?.stop()
      mediaRecorder = null
      stream?.getTracks()?.forEach((track) => {
        track?.stop()
      })
      stream = null
    }
  }, [])

  const buttonsPracticeNotDone = []

  return (
    <>
      <div
        className={styles.chatFooter}
        data-record={isRecordingUserAudio}
        data-done={isPracticeDone}
        data-viewing-result={overallSpeakAssessDialogOpen}
        data-no-next-lesson={!isNextLessonExist}
      >
        {isPracticeDone ? (
          <>
            <PreviewControlVisible>
              <Tooltip
                title={
                  isAbleToPracticeAgain
                    ? ''
                    : `You have reached the maximum of attempts (${maxAttempts})`
                }
              >
                <button
                  className={classNames(stylesButton['btn-secondary'])}
                  onClick={handlePracticeAgainClick}
                  disabled={!isAbleToPracticeAgain}
                >
                  <span>
                    {'Try Again' +
                      (maxAttempts > 0 && !breakpoints.isMobile
                        ? ` (${practiceCount}/${maxAttempts})`
                        : '')}
                  </span>
                </button>
              </Tooltip>
            </PreviewControlVisible>
            <button
              className={classNames(stylesButton['btn-secondary'])}
              onClick={handleViewWordListClick}
            >
              <span>{'Word List'}</span>
            </button>
            {overallSpeakAssessDialogOpen ? (
              !isAppFramedIn &&
              isNextLessonExist && (
                <button
                  className={classNames(stylesButton['btn-success'])}
                  onClick={handleNextLessonClick}
                >
                  <Flex justify="center" align="center" gap={10}>
                    <span>{'Next'}</span>
                    <NextLessonIcon />
                  </Flex>
                </button>
              )
            ) : (
              <button
                className={classNames(stylesButton['btn-success'])}
                onClick={handleViewResultClick}
              >
                <Flex justify="center" align="center" gap={10}>
                  <ResultIcon />
                  <span>
                    {breakpoints.isDesktop ? 'View Result' : 'Result'}
                  </span>
                </Flex>
              </button>
            )}
          </>
        ) : (
          <>
            <RecordButton
              className={`w-full`}
              isRecording={isRecordingUserAudio}
              disabled={isRecordBtnDisabled}
              recordingDuration={recordingDuration}
              onRecordClick={handleRecordClick}
            ></RecordButton>
            {isRecordingUserAudio && ( //When recording
              <button
                className={classNames(stylesButton['btn-secondary'])}
                onClick={handleRecordCancelClick}
              >
                <span>{'Cancel'}</span>
              </button>
            )}
          </>
        )}
      </div>
      <audio ref={refElemAudio}></audio>
    </>
  )
}

export default ChatFooter
