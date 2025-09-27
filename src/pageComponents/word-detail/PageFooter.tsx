import React, { useRef, useState, useCallback, useMemo } from 'react'
import styles from './PageFooter.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import classNames from 'classnames'
import { Flex, Row, Col, message } from 'antd'
import { RecordIcon } from '~/assets/icons/RecordIcon'
import CancelIcon from '~/assets/icons/CancelIcon'
import RecordRTC from 'recordrtc'
import { useDispatch } from 'react-redux'
import { selectWords, wordsAction } from '~/redux/words/slice'
import { useSelector } from 'react-redux'
import { useCallUploadWordPractice } from '~/api/call/studentPlatform/callWordsApi'
import { formatRecordingDuration } from '~/utils/utils'
import { checkMicrophone, ErrorKey, errorMessages } from '~/utils/recordUtils'
import {
  recordingDurationMaxMs,
  WORD_TYPE_ARCHIVED_SCORE_MIN,
} from '~/constant/words'
import { useRollbar } from '@rollbar/react'

let timerRecording: any
const timerRecordingInterval = 1000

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

interface Props {}

const PageFooter: React.FC<Props> = ({}) => {
  const dispatch = useDispatch()
  const rollbar = useRollbar()

  const { callUploadWordPractice, isLoading: isLoadingUploadWordPractice } =
    useCallUploadWordPractice()

  const refElemAudio = useRef<HTMLAudioElement>(null)
  const [recordingDuration, setRecordingDuration] = useState(0)
  const textRecordingDuration = formatRecordingDuration(recordingDuration)
  const restRecordingDuration = recordingDurationMaxMs - recordingDuration
  const textRestRecordingDuration = formatRecordingDuration(
    restRecordingDuration,
  )
  const textMaxRecordingDuration = formatRecordingDuration(
    recordingDurationMaxMs,
  )

  const { wordDetailInfo } = useSelector(selectWords)
  const dataObj = wordDetailInfo
  const dataId = dataObj?.id
  const practiceCount = dataObj?.practiceCount
  const bestScore = dataObj?.bestScore
  const isArchived = (bestScore ?? 0) >= WORD_TYPE_ARCHIVED_SCORE_MIN
  const { isRecordingUserAudio, isAssessingUserAudio, practiceCountMax } =
    useSelector(selectWords)

  const isRecordStoppedByCancelRef = useRef(false)

  const isPracticeCountValid =
    'number' === typeof practiceCount && practiceCount < practiceCountMax
  const isBtnRecordDisabled =
    !isPracticeCountValid || isAssessingUserAudio || isArchived

  const handleRecorderStop = useCallback(() => {
    // console.log('recorder stop')
    endTimerRecordingDurationCounting()
    dispatch(wordsAction.setIsRecordingUserAudio(false))
    if (!recorder) {
      return
    }
    // console.log('isRecordStoppedByCancel', isRecordStoppedByCancel)
    if (isRecordStoppedByCancelRef.current) {
      recorder.reset()
      isRecordStoppedByCancelRef.current = false
      return
    }
    const audioBlob = recorder.getBlob()
    const audioURL = window.URL.createObjectURL(audioBlob!)
    // console.log('audioBlob', audioBlob, 'audioURL', audioURL)
    recorder.reset()
    recorder = null
    stream?.getTracks().forEach((track) => {
      track.stop()
      track.enabled = false
    })
    stream = null

    // // ONLY FOR DEV
    // const elemAudio = refElemAudio.current
    // if (elemAudio) {
    //   elemAudio.src = audioURL
    //   elemAudio.play()
    // }

    const fetchUploadWordPractice = async () => {
      const msgKey = Date.now().toString()
      try {
        const formData = new FormData()
        formData.append('file', audioBlob, '.wav')
        const reqData = {
          userVocabularyId: String(dataId),
          data: formData,
        }
        dispatch(wordsAction.setIsAssessingUserAudio(true))
        message.loading({
          key: msgKey,
          duration: 0,
          content: `Assessing pronunciation, please wait`,
        })
        const result = await callUploadWordPractice(reqData)
        console.log('callUploadWordPractice', reqData, result)
        dispatch(wordsAction.setIsAssessingUserAudio(false))
        message.destroy(msgKey)
        const { data, statusCode, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        if (false === data?.hasSpeech) {
          throw new Error(`No speech detected, please try again`)
        }
        dispatch(wordsAction.toggleNewRecordResultDialog(true))
        dispatch(wordsAction.setWordDetailNewPracticeResult(data))
      } catch (err: any) {
        console.log(`fetchUploadWordPractice err`, err)
        message.error({
          key: msgKey,
          content: err?.message || `Request failed`,
        })
      }
    }

    fetchUploadWordPractice()
  }, [callUploadWordPractice, dataId, dispatch])

  const startTimerRecordingDurationCounting = useCallback(() => {
    endTimerRecordingDurationCounting()
    timerRecording = setTimeout(() => {
      setRecordingDuration((recordingDuration) => {
        const newRecordingDuration = recordingDuration + timerRecordingInterval
        if (newRecordingDuration >= recordingDurationMaxMs) {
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
    dispatch(wordsAction.setIsRecordingUserAudio(true))
  }, [dispatch, startTimerRecordingDurationCounting])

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
    if (!isPracticeCountValid) {
      message.info(`Practice Count reached max.`)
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
  }, [
    handleRecorderStart,
    handleRecorderStop,
    isPracticeCountValid,
    isRecordingUserAudio,
    rollbar,
  ])

  const handleRecordCancelClick = () => {
    if (isRecordingUserAudio && recorder) {
      isRecordStoppedByCancelRef.current = true
      recorder.stopRecording(() => {
        handleRecorderStop()
      })
    }
  }

  return (
    <div className={styles.pageFooter}>
      <Row gutter={10}>
        <Col flex={1}>
          <button
            className={classNames(
              stylesButton['btn-primary'],
              stylesButton['btn-block'],
            )}
            onClick={handleRecordClick}
            disabled={isBtnRecordDisabled}
          >
            {isRecordingUserAudio ? (
              <Flex justify="space-between" align="center" gap={10}>
                <Flex align="center" gap={10}>
                  <RecordIcon />
                  <div>
                    {textRecordingDuration}/{textMaxRecordingDuration}
                  </div>
                </Flex>
                <div>Stop</div>
              </Flex>
            ) : isArchived ? (
              <div>{`You've mastered this word`}</div>
            ) : (
              <Flex justify="center" align="center" gap={10}>
                <RecordIcon />
                <div>Tap to Practice</div>
              </Flex>
            )}
          </button>
        </Col>
        {isRecordingUserAudio && (
          <button
            className={stylesButton['btn-secondary']}
            onClick={handleRecordCancelClick}
          >
            <Flex align="center" gap={10}>
              <CancelIcon />
              <div>Cancel</div>
            </Flex>
          </button>
        )}
      </Row>
      <audio ref={refElemAudio}></audio>
    </div>
  )
}

export default PageFooter
