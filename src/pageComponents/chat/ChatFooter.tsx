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
  useCallClearLessonPractice,
} from '~/api/call/speakExercise/callSpeakExerciseApi'
import { useSelector } from 'react-redux'
import { ResultIcon } from '~/assets/icons/ResultIcon'
import NextLessonIcon from '~/assets/icons/NextLessonIcon'
import PracticeAgainDialog from '~/components/Dialog/PracticeAgainDialog'
import { useRouter } from 'next/router'
import { Flex, message } from 'antd'
import stylesButton from '~/styles/components/button.module.scss'
import { checkMicrophone, ErrorKey, errorMessages } from '~/utils/recordUtils'
import PreviewControlVisible from '~/components/StudentLayout/PreviewControlVisible'
import classNames from 'classnames'
import { recordingDurationMaxMs } from '~/constant/speakExercise'
import { useRollbar } from '@rollbar/react'
import { RoutePatterns } from '~/constant/app'

let chunks: Blob[] = []
let mediaRecorder: MediaRecorder = null!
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

const ChatFooter = () => {
  const router = useRouter()
  const rollbar = useRollbar()
  const refElemAudio = useRef<HTMLAudioElement>(null)
  const [recordingDuration, setRecordingDuration] = useState(0)
  const { callUploadSpeakPractice } = useCallUploadSpeakPractice()
  const { callGetLessonAssessment } = useCallGetLessonAssessment()
  const { callClearLessonPractice } = useCallClearLessonPractice()
  const [showPracticeAgainDialog, setShowPracticeAgainDialog] = useState(false)

  const isRecordStoppedByCancelRef = useRef(false)

  const dispatch = useDispatch()
  const lessonContent = useSelector(selectLessonContent)
  const lessonContentId = lessonContent?.id
  const lessonContentResult = lessonContent?.result
  const nextLessonId = lessonContent?.nextContentId
  const isRecordingUserAudio = useSelector(selectRecordingUserAudio)
  const overallSpeakAssessDialogOpen =
    useSelector(selectExercise).overallSpeakAssessDialog.open

  const studentSentences = useSelectLessonStudentSentences()
  const currentSentence = useSelectCurrentSentence()
  const isRecordBtnDisabled = useSelectIsRecordBtnDisabled()
  const isPracticeDone = useSelectIsPracticeDone()

  const isAppFramedIn = '/exercise' === router.pathname
  const isNextLessonExist = !!nextLessonId

  // useEffect(() => {
  //   if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
  //     console.log('getUserMedia supported')
  //     navigator.mediaDevices
  //       .getUserMedia({
  //         audio: true,
  //       })
  //       .catch((err) => {
  //         console.log('getUserMedia err', err)
  //       })
  //       .then((stream) => {
  //         console.log('getUserMedia', stream)
  //         if (stream) {
  //           mediaRecorder = new MediaRecorder(stream, {
  //             mimeType: 'audio/webm',
  //           })
  //           mediaRecorder.addEventListener(
  //             'dataavailable',
  //             handleMediaRecorderDataAvailable,
  //           )
  //           mediaRecorder.addEventListener('error', handleMediaRecorderError)
  //           mediaRecorder.addEventListener('pause', handleMediaRecorderPause)
  //           mediaRecorder.addEventListener('resume', handleMediaRecorderResume)
  //           mediaRecorder.addEventListener('start', handleMediaRecorderStart)
  //           mediaRecorder.addEventListener('stop', handleMediaRecorderStop)
  //         }
  //       })
  //   }
  // }, [])

  const handleRecorderStop = useCallback(() => {
    // console.log('recorder stop')

    // const { timeStamp } = e
    // recordingEndMs = timeStamp
    // const recordingDuration = (
    //   (recordingEndMs - recordingStartMs) /
    //   1000
    // ).toFixed(1)
    // console.log('recordingDuration', recordingDuration)

    endTimerRecordingDurationCounting()
    dispatch(exerciseAction.setIsRecordingUserAudio(false))
    if (!recorder) {
      return
    }

    // const blob = new Blob(chunks)
    // console.log(chunks, blob)
    // const audioURL = window.URL.createObjectURL(blob)
    const audioBlob = recorder.getBlob()
    const audioURL = window.URL.createObjectURL(audioBlob!)
    console.log('audioBlob', audioBlob, 'audioURL', audioURL)
    recorder.reset()
    // recorder.destroy()
    // recorder = null
    // stream?.getTracks().forEach((track) => {
    //   track.stop()
    //   // track.enabled = false
    // })
    // stream = null

    // ONLY FOR DEV
    const elemAudio = refElemAudio.current
    if (elemAudio) {
      elemAudio.src = audioURL
      elemAudio.play()
    }
    // const downloadLink = document.createElement('a')
    // downloadLink.href = audioURL
    // downloadLink.download = 'audio.wav'
    // document.body.append(downloadLink)
    // downloadLink.click()
    // document.body.removeChild(downloadLink)

    if (isRecordStoppedByCancelRef.current) {
      isRecordStoppedByCancelRef.current = false
      return
    }

    // upload recorded data for assessment
    const formData = new FormData()
    formData.append('sentenceId', currentSentence?.id?.toString() || '')
    formData.append('file', audioBlob!, '.wav')
    ;(async () => {
      dispatch(exerciseAction.setIsAssessingUserAudio(true))
      const result = await callUploadSpeakPractice(formData)
      console.log('callUploadSpeakPractice', formData, result)
      dispatch(exerciseAction.setIsAssessingUserAudio(false))
      const { data, statusCode, error } = result || {}
      if (!data) {
        message.error(error?.message || `Request failed`)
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
    // }, [callUploadSpeakPractice, currentSentence?.id, dispatch, studentSentences])
  }, [
    callUploadSpeakPractice,
    currentSentence?.id,
    currentSentence?.sequence,
    dispatch,
    studentSentences,
  ])

  const startTimerRecordingDurationCounting = useCallback(() => {
    endTimerRecordingDurationCounting()
    timerRecording = setTimeout(() => {
      setRecordingDuration((recordingDuration) => {
        const newRecordingDuration = recordingDuration + timerRecordingInterval
        if (newRecordingDuration >= recordingDurationMaxMs) {
          // mediaRecorder.stop()
          recorder?.stopRecording(() => {
            handleRecorderStop()
          })
        } else {
          startTimerRecordingDurationCounting()
        }
        return newRecordingDuration
      })
    }, timerRecordingInterval)
  }, [handleRecorderStop])
  const endTimerRecordingDurationCounting = () => {
    if (timerRecording) {
      clearTimeout(timerRecording)
    }
  }

  const handleRecorderStart = useCallback(() => {
    // console.log('recorder start')
    // const { timeStamp } = e
    // recordingStartMs = timeStamp
    // chunks = []

    setRecordingDuration(0)
    startTimerRecordingDurationCounting()
    dispatch(exerciseAction.setIsRecordingUserAudio(true))
  }, [dispatch, startTimerRecordingDurationCounting])

  // const handleMediaRecorderDataAvailable = (e: BlobEvent) => {
  //   console.log('mediaRecorder dataavailable', e)
  //   chunks.push(e.data)
  // }
  // const handleMediaRecorderError = (e: Event) => {
  //   console.log('mediaRecorder error', e, mediaRecorder)
  // }

  const handleRecorderStateChanged = (state: string) => {
    // console.log('handleRecorderStateChanged', state)
    if ('inactive' === state) {
      return
    }
    if ('recording' === state) {
      return
    }
    if ('stopped' === state) {
      return
    }
    if ('paused' === state) {
      return
    }
    if ('destroyed' === state) {
      return
    }
  }
  const handleRecordClick = useCallback(async () => {
    if (isRecordingUserAudio && recorder) {
      recorder.stopRecording(() => {
        handleRecorderStop()
      })
      return
    }
    try {
      if (!recorder) {
        // await checkPermissions()
        // const stream = await navigator.mediaDevices.getUserMedia({
        //   audio: true,
        // })
        stream = await checkMicrophone()
        recorder = new RecordRTC(stream, {
          type: 'audio',
          mimeType: 'audio/wav',
          recorderType: RecordRTC.StereoAudioRecorder,
          // recorderType: RecordRTC.MediaStreamRecorder,
          desiredSampRate: 16000,
        })
        recorder.onStateChanged = handleRecorderStateChanged // not invoking, why
        // recorder.setRecordingDuration(recordingDurationMaxMs, () => {
        //   // onRecordingStopped
        //   handleRecorderStop()
        // })
      }
      recorder.startRecording()
      handleRecorderStart()
    } catch (err: any) {
      // console.log(`录音失败`, err)
      message.info(
        errorMessages[err?.message as ErrorKey] || `Recording failed`,
      )
      rollbar.error(err)
    }

    // if (isRecording && mediaRecorder) {
    //   mediaRecorder.stop()
    //   return
    // }
    // // not recording
    // if (mediaRecorder) {
    //   mediaRecorder.start(timerRecordingInterval)
    // }
    // // not assign mediaRecorder
  }, [handleRecorderStart, handleRecorderStop, isRecordingUserAudio, rollbar])

  const handleRecordCancelClick = () => {
    if (isRecordingUserAudio && recorder) {
      isRecordStoppedByCancelRef.current = true
      recorder.stopRecording(() => {
        handleRecorderStop()
      })
    }
  }

  const handlePracticeAgainClick = async () => {
    setShowPracticeAgainDialog(true)
  }

  const handleViewWordListClick = () => {
    // console.log(router)
    if (isAppFramedIn) {
      window.open(
        router.basePath +
          RoutePatterns.WrongWordsList +
          `?lesson=lesson_${lessonContentId}`,
      )
      return
    }
    router.push({
      pathname: RoutePatterns.WrongWordsList,
      query: {
        lesson: `lesson_${lessonContentId}`,
      },
    })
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
    if (isNextLessonExist) {
      router.push(
        `/course/${router.query.courseId}/lesson/${nextLessonId}/exercise`,
      )
    }
  }

  const handlePracticeAgainCancel = () => {
    setShowPracticeAgainDialog(false)
  }
  const handlePracticeAgainConfirm = async () => {
    const reqData = {
      contentId: lessonContentId as number,
    }
    const result = await callClearLessonPractice(reqData)
    // console.log('callClearLessonPractice', reqData, result)
    const { data, statusCode, error } = result || {}
    if (200 !== result?.statusCode) {
      message.error(error?.message || `Request failed`)
      return
    }
    setShowPracticeAgainDialog(false)
    dispatch(exerciseAction.toggleOverallSpeakAssessDialog(false))
    dispatch(exerciseAction.restartLessonPractice())
    // dispatch(exerciseAction.finishCurrentSentence())
    // dispatch(exerciseAction.toggleWelcomeDialog(true))
  }

  useEffect(() => {
    return () => {
      recorder?.destroy()
      recorder = null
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
              <button
                className={classNames(stylesButton['btn-secondary'])}
                onClick={handlePracticeAgainClick}
              >
                <span>{'Try Again'}</span>
              </button>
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
                  <span>{'Result'}</span>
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
      <PracticeAgainDialog
        open={showPracticeAgainDialog}
        onConfirm={handlePracticeAgainConfirm}
        onCancel={handlePracticeAgainCancel}
      />
    </>
  )
}

export default ChatFooter
