import React, { useEffect, useRef, useState } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { Input, InputProps, message } from 'antd'
import IconChatAudioInput from '~/assets/icons/ChatAudioInput'
import IconChatSend from '~/assets/icons/ChatSend'
import IconChatTextInput from '~/assets/icons/ChatTextInput'
import { RecordIcon } from '~/assets/icons/RecordIcon'
import { useDispatch } from 'react-redux'
import { chatAIActions, selectChatAI } from '~/redux/chatAI/slice'
import { useSelector } from 'react-redux'
import { TextAreaProps } from 'antd/lib/input'
import IconStudentPlatformAvatar from '~/assets/icons/StudentPlatformAvatar'
import RecordRTC from 'recordrtc'
import { checkMicrophone, ErrorKey, errorMessages } from '~/utils/recordUtils'
import {
  INPUT_AUDIO_MAX_DURATION,
  INPUT_TEXT_MAX_LENGTH,
} from '~/constant/aiChat'
import useBreakpoints from '~/hooks/useBreakpoints'
import { formatRecordingDuration } from '~/utils/utils'
import { useRollbar } from '@rollbar/react'

const recordingDurationMaxMs = 1000 * INPUT_AUDIO_MAX_DURATION
let timerRecording: any
const timerRecordingInterval = 1000
let isRecordStoppedByCancel = false

let recorder: RecordRTC | null = null
let stream: MediaStream | null = null

interface Props {
  onSendText?: (text: string) => any
  onSendAudio?: (audio: Blob) => any
}

export default function ChatFooter({ onSendText, onSendAudio }: Props) {
  const dispatch = useDispatch()
  const rollbar = useRollbar()
  const breakpoints = useBreakpoints()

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

  const {
    isSystemThinking,
    isSystemAnswering,
    isSystemAborting,
    isSystemPlaying,
    isUserSending,
    isUserRecordingAudio,
    isUserTransScripting,
  } = useSelector(selectChatAI)

  const [inputMode, setInputMode] = useState<'text' | 'audio'>('text')
  const [inputText, setInputText] = useState('')

  const isServerProcessing =
    isSystemThinking ||
    isSystemAnswering ||
    isSystemAborting ||
    isUserSending ||
    isUserTransScripting

  const isBtnSendTextDisabled =
    isServerProcessing || !(inputText.trim().length > 0)

  const isBtnRecordingDisabled = isServerProcessing

  const isBtnSwitchDisabled = isUserRecordingAudio

  const handelTextInputChange: TextAreaProps['onChange'] = (e) => {
    // console.log('handelTextInputChange', {
    //   e,
    //   newValue,
    //   prevValue,
    //   diff,
    // })
    const prevValue = inputText
    const newValue = e.target.value
    const diff = newValue.slice(prevValue.length)
    if ('\n' === diff) {
      return
    }
    setInputText(newValue)
  }

  const handleTextInputKeyDown: TextAreaProps['onKeyDown'] = (e) => {
    // console.log('handleTextInputKeyDown', e)
    if ('enter' === e.key.toLocaleLowerCase()) {
      if (e.ctrlKey || e.altKey) {
        setInputText((value) => value + '\n')
      } else {
        if (!isBtnSendTextDisabled) {
          handleSendText()
        }
      }
    }
  }

  const handleSendText = () => {
    setInputText('')
    onSendText?.(inputText)

    if (isSystemPlaying) {
      dispatch(chatAIActions.setState({ isUserStopSystemPlayingAudio: true }))
    }
  }

  const handleSendAudio = (audioBlob: Blob) => {
    onSendAudio?.(audioBlob)
  }

  const handleRecorderStop = () => {
    endTimerRecordingDurationCounting()
    dispatch(chatAIActions.setState({ isUserRecordingAudio: false }))
    if (!recorder) {
      return
    }

    const audioBlob = recorder.getBlob()
    const audioURL = window.URL.createObjectURL(audioBlob)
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

    if (isRecordStoppedByCancel) {
      isRecordStoppedByCancel = false
      return
    }

    handleSendAudio(audioBlob)
  }
  const handleRecorderStart = () => {
    if (isSystemPlaying) {
      dispatch(chatAIActions.setState({ isUserStopSystemPlayingAudio: true }))
    }

    setRecordingDuration(0)
    startTimerRecordingDurationCounting()
    dispatch(chatAIActions.setState({ isUserRecordingAudio: true }))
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

  const handleTriggerRecording = () => {
    if (isUserRecordingAudio) {
      if (recorder) {
        recorder.stopRecording(() => {
          handleRecorderStop()
        })
      }
    } else {
      handleStartRecording()
    }
  }

  const handleStartRecording = async () => {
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
      message.info(
        errorMessages[err?.message as ErrorKey] || `Recording failed`,
      )
      rollbar.error(err)
    }
  }

  const handleCancelRecording = () => {
    if (isUserRecordingAudio && recorder) {
      isRecordStoppedByCancel = true
      recorder.stopRecording(() => {
        handleRecorderStop()
      })
    }
  }

  return (
    <div className={styles.chatFooter}>
      {'text' === inputMode && (
        <div className={styles.chatFooterLayout}>
          <div className={styles.buttonWrapper}>
            <button
              className={`${styles.chatControlButton} tour-target-ai-tutor-voice`}
              disabled={isBtnSwitchDisabled}
              onClick={() => setInputMode('audio')}
            >
              <IconChatAudioInput />
            </button>
          </div>
          <div className={`flex-auto`}>
            <Input.TextArea
              className={styles.chatInputTextArea}
              value={inputText}
              placeholder={
                breakpoints.isMobile
                  ? `Talk with AI teacher`
                  : `You can talk freely with the AI teacher`
              }
              maxLength={INPUT_TEXT_MAX_LENGTH}
              autoSize={true}
              onChange={handelTextInputChange}
              onKeyDown={handleTextInputKeyDown}
            />
          </div>
          <div className={styles.buttonWrapper}>
            <button
              className={`${styles.chatControlButton} ${styles.primary}`}
              disabled={isBtnSendTextDisabled}
              onClick={handleSendText}
            >
              <IconChatSend />
            </button>
          </div>
        </div>
      )}
      {'audio' === inputMode && (
        <div className={styles.chatFooterLayout}>
          <div className={styles.buttonWrapper}>
            <button
              className={styles.chatControlButton}
              disabled={isBtnSwitchDisabled}
              onClick={() => setInputMode('text')}
            >
              <IconChatTextInput />
            </button>
          </div>
          <div className={`flex-auto`}>
            <button
              className={`${stylesButton['btn-primary']} ${stylesButton['btn-block']}`}
              disabled={isBtnRecordingDisabled}
              onClick={handleTriggerRecording}
            >
              {isUserRecordingAudio ? (
                <div className={`flex justify-between items-center`}>
                  <div className={`flex items-center gap-2`}>
                    <RecordIcon />
                    <div>
                      {textRecordingDuration}/{textMaxRecordingDuration}
                    </div>
                  </div>
                  <IconChatSend />
                </div>
              ) : (
                <div className={`flex justify-center`}>{`Tap to Practice`}</div>
              )}
            </button>
          </div>
          {isUserRecordingAudio && (
            <button
              className={stylesButton['btn-secondary']}
              onClick={handleCancelRecording}
            >
              <div className={`flex items-center gap-2`}>
                {!breakpoints.isMobile && <IconStudentPlatformAvatar />}
                <span>{`Cancel`}</span>
              </div>
            </button>
          )}
        </div>
      )}
      <audio ref={refElemAudio}></audio>
    </div>
  )
}
