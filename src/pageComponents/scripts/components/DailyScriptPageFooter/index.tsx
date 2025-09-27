import React, { useRef, useState, useCallback, useMemo, useEffect } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import classNames from 'classnames'
import { Flex, Row, Col, message, Tooltip } from 'antd'
import { RecordIcon } from '~/assets/icons/RecordIcon'
import CancelIcon from '~/assets/icons/CancelIcon'
import RecordRTC from 'recordrtc'
import { useDispatch } from 'react-redux'
import {
  selectScripts,
  scriptsAction,
  useSelectScriptDetailContent,
} from '~/redux/scripts/slice'
import { useSelector } from 'react-redux'
import {
  useCallSpeechHighlight,
  useCallUploadScriptPractice,
} from '~/api/call/studentPlatform/callScriptsApi'
import { formatRecordingDuration } from '~/utils/utils'
import { checkMicrophone, ErrorKey, errorMessages } from '~/utils/recordUtils'
import {
  appStudentPlatformActions,
  selectAppStudentPlatform,
} from '~/redux/appStudentPlatform/slice'
import { useCallGetSubscriptionMember } from '~/api/call/studentPlatform/callSubscriptionApi'
import { recordingDurationMaxMs } from '~/constant/scripts'
import { useRollbar } from '@rollbar/react'
import { useLatest } from 'react-use'
import { isSameDay, parse } from 'date-fns'
// import { isEnableHighlight } from '~/pageComponents/personalize-script/constants'
const isEnableHighlight = false

let timerRecording: any
const timerRecordingInterval = 1000

let recorder: RecordRTC | null = null
let stream: MediaStream | null = null

let recorderForChunk: RecordRTC | null = null
let timerRecordingForChunk: any
const timerRecordingForChunkInterval = 1000
let timerRecordingForChunkStartTime: number | null = null
const timerRecordingForChunkDurationMaxMs = 3000

let audioChunks: {
  [k: string]: any
  blob: Blob
  url: string
  startTime: Date | null
  endTime: Date
  duration: number
}[] = []

export interface PageFooterProps {}

const PageFooter: React.FC<PageFooterProps> = (props) => {
  const {} = props

  const dispatch = useDispatch()
  const rollbar = useRollbar()

  const { callUploadScriptPractice, isLoading: isLoadingUploadScriptPractice } =
    useCallUploadScriptPractice()
  const { call: callGetSubscriptionMember } = useCallGetSubscriptionMember()
  const { call: callSpeechHighlight } = useCallSpeechHighlight()

  const uploadInputRef = useRef<HTMLInputElement>(null)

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

  const { userInfo, subscriptionPlanUsage } = useSelector(
    selectAppStudentPlatform,
  )
  const { used, total } = subscriptionPlanUsage
  const userId = userInfo?.id
  const latestUserId = useLatest(userId)

  // const { fragments: scriptFragments } = useSelectScriptDetailContent()
  const scriptFragments = [] as any[]
  const latestScriptFragments = useLatest(scriptFragments)

  const recordingSessionIdRef = useRef('')

  const isRecordStoppedByCancelRef = useRef(false)

  const {
    isRecordingUserAudio,
    isAssessingUserAudio,
    practiceCountMax,
    scriptDaily,
  } = useSelector(selectScripts)
  const latestIsRecordingUserAudio = useLatest(isRecordingUserAudio)

  const dataId = scriptDaily?.id

  // const dataObj = scriptDetailInfo
  // const dataId = dataObj?.id
  // const practiceCount = dataObj?.practiceCount

  const latestScriptContent = useLatest(scriptDaily?.script)

  // const isFreeScript = dataObj?.isFree
  // const isSubscriptionUsageLeftUsed =
  //   isFreeScript ||
  //   ('number' === typeof used && 'number' === typeof total && used < total)
  const isSubscriptionUsageLeftUsed = true

  // const isPracticeCountValid =
  //   'number' === typeof practiceCount && practiceCount < practiceCountMax
  const countPracticed = useMemo(() => {
    const now = new Date()
    const practices = (scriptDaily?.practices ?? []).map((practice) => {
      let practiceTimeObj = null
      try {
        practiceTimeObj = parse(
          practice.practiceTime ?? '',
          `yyyy-MM-dd'T'HH:mm:ss`,
          now,
        )
      } catch (err: any) {}
      return {
        ...practice,
        practiceTimeObj,
      }
    })
    const countPracticed = practices.filter((practice) => {
      return (
        practice.practiceTimeObj && isSameDay(practice.practiceTimeObj, now)
      )
    }).length
    return countPracticed
  }, [scriptDaily?.practices])
  const countMaxAttempts = scriptDaily?.maxAttempts ?? 0
  const isMaxAttemptsValid = 'number' === typeof scriptDaily?.maxAttempts
  const isRestrictAttempt = isMaxAttemptsValid
  const isPracticeCountValid = !scriptDaily?.reachLimit
  const isBtnRecordDisabled =
    (isRestrictAttempt && !isPracticeCountValid) || isAssessingUserAudio
  // || !isSubscriptionUsageLeftUsed

  const startRecording = async () => {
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
        // recorder.onStateChanged = handleRecorderStateChanged // not invoking, why
        // recorder.setRecordingDuration(recordingDurationMaxMs, () => {
        //   // onRecordingStopped
        //   handleRecorderStop()
        // })
      }
      recorder.startRecording()
      recordingSessionIdRef.current = Date.now().toString()
      handleRecorderStart()
    } catch (err: any) {
      console.log(`handleRecordClick err`, err)
      message.info(
        errorMessages[err?.message as ErrorKey] || `Recording failed`,
      )
      rollbar.error(err)
    }
    audioChunks = []
    if (isEnableHighlight) {
      startRecordingForChunk()
    }
  }

  const endRecording = () => {
    const isRecordingUserAudio =
      latestIsRecordingUserAudio.current || recorder?.state === 'recording'
    if (isRecordingUserAudio) {
      recorder?.stopRecording(() => {
        handleRecorderStop()
      })
    }
  }

  const cancelRecording = () => {
    isRecordStoppedByCancelRef.current = true
    endRecording()
  }

  const startTimerRecordingDurationCounting = () => {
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
  }
  const endTimerRecordingDurationCounting = () => {
    if (timerRecording) {
      clearTimeout(timerRecording)
    }
  }

  const handleRecorderStop = () => {
    // console.log('recorder stop')
    endTimerRecordingDurationCounting()
    if (isEnableHighlight) {
      endRecordingForChunk()
    }
    dispatch(scriptsAction.setIsRecordingUserAudio(false))
    recordingSessionIdRef.current = ''
    // ONLY FOR PROD
    dispatch(scriptsAction.setState({ scriptReadResults: [] }))
    if (!recorder) {
      return
    }

    const audioBlob = recorder.getBlob()
    const audioURL = window.URL.createObjectURL(audioBlob!)
    console.log('audioBlob', audioBlob, 'audioURL', audioURL)
    recorder.reset()
    recorder = null
    stream?.getTracks().forEach((track) => {
      track.stop()
    })
    stream = null

    // // ONLY FOR DEV
    // const elemAudio = refElemAudio.current
    // if (elemAudio) {
    //   elemAudio.src = audioURL
    //   elemAudio.play()
    // }

    console.log('isRecordStoppedByCancel', isRecordStoppedByCancelRef.current)
    if (isRecordStoppedByCancelRef.current) {
      if (!isEnableHighlight) {
        isRecordStoppedByCancelRef.current = false
      }
      return
    }

    const fetchUploadScriptPractice = async () => {
      const msgKey = Date.now().toString()
      try {
        const formData = new FormData()
        formData.append('file', audioBlob, '.wav')
        const reqData = {
          userScriptId: String(dataId),
          form: formData,
        }
        dispatch(scriptsAction.setIsAssessingUserAudio(true))
        message.loading({
          key: msgKey,
          duration: 0,
          content: `Assessing pronunciation, please wait`,
        })
        const result = await callUploadScriptPractice(reqData)
        console.log('callUploadScriptPractice', reqData, result)
        dispatch(scriptsAction.setIsAssessingUserAudio(false))
        message.destroy(msgKey)
        const { data, statusCode, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        if (false === data?.hasSpeech) {
          throw new Error(`No speech detected, please try again`)
        }
        if (data.reachLimit) {
          message.info(`Practice Count reached max.`)
          return
        }
        dispatch(
          scriptsAction.setScriptDailyNewRecordResultDialog({ open: true }),
        )
        dispatch(scriptsAction.setState({ scriptDailyNewPracticeResult: data }))

        // update subscription plan usage
        callGetSubscriptionMember(null).then((result) => {
          console.log('callGetSubscriptionMember', result)
          const { statusCode, data, error } = result ?? {}
          if (200 !== statusCode || !data) {
            return
          }
          dispatch(
            appStudentPlatformActions.setState({
              subscriptionPlanUsage: {
                used: data.usedTime,
                total: data.totalTime,
              },
            }),
          )
        })
      } catch (err: any) {
        console.log(`fetchUploadScriptPractice err`, err)
        message.error({
          key: msgKey,
          content: err?.message || `Request failed`,
        })
      }
    }
    fetchUploadScriptPractice()
  }

  const handleRecorderStart = () => {
    // console.log('recorder start')
    // const { timeStamp } = e
    // recordingStartMs = timeStamp
    // chunks = []

    setRecordingDuration(0)
    startTimerRecordingDurationCounting()
    dispatch(scriptsAction.setIsRecordingUserAudio(true))

    // // ONLY FOR DEV
    // dispatch(scriptsAction.setState({ scriptReadResults: [] }))
  }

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

  const handleRecordClick = () => {
    const isRecordingUserAudio = latestIsRecordingUserAudio.current
    if (isRecordingUserAudio) {
      endRecording()
      return
    }

    if (!isPracticeCountValid) {
      message.info(`Practice Count reached max.`)
      return
    }

    startRecording()
  }

  const startRecordingForChunk = async () => {
    try {
      if (!recorderForChunk) {
        const stream = await checkMicrophone()
        recorderForChunk = new RecordRTC(stream, {
          type: 'audio',
          mimeType: 'audio/wav',
          recorderType: RecordRTC.StereoAudioRecorder,
          desiredSampRate: 16000,
        })
        // recorderForChunk.onStateChanged = handleRecorderStateChanged // not invoking, why
        // recorderForChunk.setRecordingDuration(timerRecordingForChunkStartTime, () => {
        //   // onRecordingStopped
        //   handleRecorderForChunkStop()
        // })
      }
      recorderForChunk.startRecording()
      handleRecorderForChunkStart()
    } catch (err: any) {
      console.log(`startRecordingForChunk err`, err)
      // message.info(
      //   errorMessages[err?.message as ErrorKey] || `Recording failed`,
      // )
      // rollbar.error(err)
    }
  }

  const endRecordingForChunk = () => {
    const isRecordingUserAudio =
      latestIsRecordingUserAudio.current ||
      recorderForChunk?.state === 'recording'
    if (isRecordingUserAudio) {
      recorderForChunk?.stopRecording(() => {
        handleRecorderForChunkStop()
      })
    }
  }

  const startTimerRecordingForChunkDurationCounting = () => {
    endTimerRecordingForChunkDurationCounting()
    timerRecordingForChunk = setTimeout(() => {
      if (timerRecordingForChunkStartTime) {
        const duration = Date.now() - timerRecordingForChunkStartTime
        if (duration >= timerRecordingForChunkDurationMaxMs) {
          recorderForChunk?.stopRecording(() => {
            handleRecorderForChunkStop()
          })
        } else {
          startTimerRecordingForChunkDurationCounting()
        }
      } else {
        timerRecordingForChunkStartTime = Date.now()
      }
    }, timerRecordingForChunkInterval)
  }
  const endTimerRecordingForChunkDurationCounting = () => {
    if (timerRecordingForChunk) {
      clearTimeout(timerRecordingForChunk)
    }
  }

  const handleRecorderForChunkStop = () => {
    console.log(
      'handleRecorderForChunkStop',
      isRecordStoppedByCancelRef.current,
    )
    endTimerRecordingForChunkDurationCounting()
    if (!recorderForChunk) {
      return
    }

    const audioBlob = recorderForChunk.getBlob()
    const audioURL = window.URL.createObjectURL(audioBlob!)
    console.log('audioChunkBlob', audioBlob, 'audioChunkURL', audioURL)
    recorderForChunk.reset()
    recorderForChunk = null

    const startTime = timerRecordingForChunkStartTime
      ? new Date(timerRecordingForChunkStartTime)
      : null
    const endTime = new Date()
    const duration = startTime
      ? (endTime.getTime() - startTime.getTime()) / 1000
      : 0

    audioChunks.push({
      blob: audioBlob,
      url: audioURL,
      startTime,
      endTime,
      duration,
    })

    // // ONLY FOR DEV
    // const elemAudio = refElemAudio.current
    // if (elemAudio) {
    //   elemAudio.src = audioURL
    //   elemAudio.play()
    // }

    // if (isRecordStoppedByCancel) {
    //   return
    // }
    console.log('isRecordStoppedByCancel', isRecordStoppedByCancelRef.current)
    if (isRecordStoppedByCancelRef.current) {
      if (isEnableHighlight) {
        isRecordStoppedByCancelRef.current = false
      }
      return
    }

    const isRecordingUserAudio = latestIsRecordingUserAudio.current
    if (isRecordingUserAudio) {
      startRecordingForChunk()
    } else {
      console.log('audioChunks', audioChunks)
    }

    const fetchSpeechHighlight = async () => {
      const msgKey = Date.now().toString()
      try {
        const recordingSessionId = recordingSessionIdRef.current
        const userId = latestUserId.current
        const scriptContent = latestScriptContent.current
        const scriptFragments = latestScriptFragments.current
        const scriptFragmentsUnread = scriptFragments.filter(
          (item) => 'unread' === item.type,
        )
        const scriptContentUnread =
          scriptFragmentsUnread[scriptFragmentsUnread.length - 1]?.content
        const formData = new FormData()
        formData.append('file', audioBlob, '.wav')
        formData.append('text', scriptContentUnread ?? scriptContent)
        formData.append('user_id', String(userId))
        const reqData = formData
        const result = await callSpeechHighlight(reqData)
        console.log('callSpeechHighlight', reqData, result)
        if (!result) {
          throw new Error()
        }
        if (recordingSessionId !== recordingSessionIdRef.current) {
          return
        }
        const readSentence = result?.fragment
        if (readSentence) {
          dispatch(scriptsAction.appendScriptReadResult(result))
        }
      } catch (err: any) {
        console.log(`fetchSpeechHighlight err`, err)
        // message.error({
        //   key: msgKey,
        //   content: err?.message || `Request failed`,
        // })
      }
    }
    fetchSpeechHighlight()
  }

  const handleRecorderForChunkStart = () => {
    timerRecordingForChunkStartTime = Date.now()
    console.log('handleRecorderForChunkStart', timerRecordingForChunkStartTime)
    startTimerRecordingForChunkDurationCounting()
  }

  useEffect(() => {
    return () => {
      cancelRecording()
    }
  }, [])

  return (
    <div className={styles.pageFooter}>
      <Row gutter={10}>
        <Col flex={1}>
          <Tooltip
            title={
              // isSubscriptionUsageLeftUsed
              //   ? ``
              //   : `Reached the maximum of usable practice time of your current subscription plan`
              ``
            }
          >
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
              ) : !isRestrictAttempt || isPracticeCountValid ? (
                <Tooltip
                  title={
                    isRestrictAttempt
                      ? `Remaining ${countMaxAttempts - countPracticed} attempt${countMaxAttempts - countPracticed > 1 ? 's' : ''}`
                      : ''
                  }
                >
                  <Flex justify="center" align="center" gap={10}>
                    <RecordIcon />
                    <div>
                      Tap to Practice
                      {isRestrictAttempt &&
                        ` (${countPracticed}/${countMaxAttempts})`}
                    </div>
                  </Flex>
                </Tooltip>
              ) : (
                <div>Reached the maximum of attempts ({countMaxAttempts})</div>
              )}
            </button>
          </Tooltip>
        </Col>
        {isRecordingUserAudio && (
          <button
            className={stylesButton['btn-secondary']}
            onClick={cancelRecording}
          >
            <Flex align="center" gap={10}>
              <CancelIcon />
              <div>Cancel</div>
            </Flex>
          </button>
        )}
        {/* <input ref={uploadInputRef} type="file" /> */}
      </Row>
      <audio ref={refElemAudio}></audio>
    </div>
  )
}

export default PageFooter
