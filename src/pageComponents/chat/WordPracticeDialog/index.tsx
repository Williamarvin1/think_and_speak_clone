import React, {
  SyntheticEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Button, Flex, message, Modal } from 'antd'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import useBreakpoints from '~/hooks/useBreakpoints'
import classNames from 'classnames'
import { useDispatch, useSelector } from 'react-redux'
import { exerciseAction, selectExercise } from '~/redux/exercise/slice'
import {
  useCallGetInfoWord,
  useCallUploadWordPractice,
} from '~/api/call/studentPlatform/callWordsApi'
import { SortOrder } from '~/api/call/type'
import VolumeIcon from '~/assets/icons/VolumeIcon'
import PracticeRecordListItem from '~/pageComponents/word-detail/PracticeRecordListItem'
import { selectWords, wordsAction } from '~/redux/words/slice'
import CancelIcon from '~/assets/icons/CancelIcon'
import { RecordIcon } from '~/assets/icons/RecordIcon'
import RecordRTC from 'recordrtc'
import { formatRecordingDuration } from '~/utils/utils'
import { checkMicrophone, ErrorKey, errorMessages } from '~/utils/recordUtils'
import { parse } from 'date-fns'
import PreviewControlVisible from '~/components/StudentLayout/PreviewControlVisible'
import {
  recordingDurationMaxMs,
  WORD_TYPE_ARCHIVED_SCORE_MIN,
} from '~/constant/words'
import { useRollbar } from '@rollbar/react'

let timerRecording: any
const timerRecordingInterval = 1000
let isRecordStoppedByCancel = false

let recorder: RecordRTC | null = null

export interface WordPracticeDialogProps {}

const WordPracticeDialog = ({}: WordPracticeDialogProps) => {
  const dispatch = useDispatch()

  const rollbar = useRollbar()

  const breakpoints = useBreakpoints()
  const styleViewport = breakpoints.isMobile
    ? 'mobile'
    : breakpoints.isTablet
      ? 'tablet'
      : ''

  const { callGetInfoWord, isLoading: isLoadingGetInfoWord } =
    useCallGetInfoWord()
  const { callUploadWordPractice, isLoading: isLoadingUploadWordPractice } =
    useCallUploadWordPractice()

  const { open, dataId, dataObj, listData } =
    useSelector(selectExercise).wordPracticeDialog
  const { isRecordingUserAudio, isAssessingUserAudio, practiceCountMax } =
    useSelector(selectWords)
  const practiceCount = dataObj?.practiceCount
  const bestScore = dataObj?.bestScore
  const isArchived = (bestScore ?? 0) >= WORD_TYPE_ARCHIVED_SCORE_MIN
  const audioUrl = dataObj?.audioUrl

  const isPracticeCountValid =
    'number' === typeof practiceCount && practiceCount < practiceCountMax
  const isBtnRecordDisabled =
    !isPracticeCountValid || isAssessingUserAudio || isArchived

  const refIsDataFetched = useRef(false)

  const practiceRecordsSorted = useMemo(() => {
    return dataObj?.practices?.toSorted((a, b) => {
      try {
        const prevTime = parse(
          a['practiceTime'] as string,
          `yyyy-MM-dd'T'HH:mm:ss`,
          new Date(),
        )
        const nextTime = parse(
          b['practiceTime'] as string,
          `yyyy-MM-dd'T'HH:mm:ss`,
          new Date(),
        )
        return nextTime.getTime() - prevTime.getTime()
      } catch (err: any) {
        return 0
      }
    })
  }, [dataObj?.practices])
  const latestPractice = practiceRecordsSorted?.[0]
  const phonemeScores = latestPractice?.phonemeScores
  const isPhonemeExist = (phonemeScores?.length as number) > 0
  const phonemeWhole = (
    <div className={styles.wordPhoneme}>
      /
      {phonemeScores?.map((item, index) => {
        return <span key={item.phoneme + index}>{item.phoneme}</span>
      })}
      /
    </div>
  )

  const isRecording = isRecordingUserAudio
  const [isNewRecordsFetched, setIsNewRecordsFetched] = useState(false)

  const fetchInfoWord = useCallback(async () => {
    try {
      const reqData = {
        userVocabularyId: dataId as string,
        ...{ sortField: 'createTime', sortOrder: SortOrder.DESC },
      }
      const result = await callGetInfoWord(reqData)
      console.log('callGetInfoWord', reqData, result)
      refIsDataFetched.current = true
      const { data, statusCode, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      dispatch(
        exerciseAction.setWordPracticeProps({
          dataObj: data,
          listData: data?.practices || [],
        }),
      )
      if (dataObj?.id) {
        setIsNewRecordsFetched(true)
      }
    } catch (err: any) {
      message.error(err.message || `Request failed`)
    }
  }, [callGetInfoWord, dataId, dispatch, dataObj])

  const refElemAudio = useRef<HTMLAudioElement>(null)
  const [isAudioPlaying, setIsAudioPlaying] = useState(false)
  const [audioPlayedDurationSec, setAudioPlayedDurationSec] = useState(0)
  const [audioDurationSec, setAudioDurationSec] = useState(0)

  const [recordingDuration, setRecordingDuration] = useState(0)
  const textRecordingDuration = formatRecordingDuration(recordingDuration)
  const restRecordingDuration = recordingDurationMaxMs - recordingDuration
  const textRestRecordingDuration = formatRecordingDuration(
    restRecordingDuration,
  )
  const textMaxRecordingDuration = formatRecordingDuration(
    recordingDurationMaxMs,
  )

  const { textAudioPlayedDuration, playingProgress } = useMemo(() => {
    const audioPlayedDurationFormatMin = Math.floor(audioPlayedDurationSec / 60)
    const audioPlayedDurationFormatSec = Math.floor(audioPlayedDurationSec % 60)
    const textAudioPlayedDuration = `${audioPlayedDurationFormatMin}:${audioPlayedDurationFormatSec.toString().padStart(2, '0')}`

    let playingProgress = Math.floor(
      Number.parseFloat(
        (audioPlayedDurationSec / audioDurationSec).toFixed(3),
      ) * 100,
    )
    if (Number.isNaN(playingProgress)) {
      playingProgress = 0
    }

    return { textAudioPlayedDuration, playingProgress }
  }, [audioPlayedDurationSec, audioDurationSec])

  const handleTriggerPlayAudio = () => {
    if (isAudioPlaying) {
      return
    }
    if (refElemAudio.current) {
      refElemAudio.current.play()
    }
  }
  const handleTriggerPauseAudio = () => {
    if (!isAudioPlaying) {
      return
    }
    if (refElemAudio.current) {
      refElemAudio.current.pause()
    }
  }
  const handleTriggerStopAudio = useCallback(() => {
    if (!isAudioPlaying) {
      return
    }
    if (refElemAudio.current) {
      refElemAudio.current.pause()
      refElemAudio.current.currentTime = 0
    }
  }, [isAudioPlaying])

  const handleAudioLoadedMetadata = (
    e: SyntheticEvent<HTMLAudioElement, Event>,
  ) => {
    // console.log('handleAudioLoadedMetadata', e, refElemAudio.current)
    const elemAudio = refElemAudio.current
    const duration = elemAudio?.duration
    // console.log('duration', duration)
    setAudioDurationSec(duration!)
  }
  const handleAudioEnded = (e: SyntheticEvent<HTMLAudioElement, Event>) => {
    // console.log('handleAudioEnded', e, refElemAudio.current)
    setIsAudioPlaying(false)
    setAudioPlayedDurationSec(0)
  }
  const handleAudioPause = (e: SyntheticEvent<HTMLAudioElement, Event>) => {
    // console.log('handleAudioPause', e, refElemAudio.current)
    setIsAudioPlaying(false)
  }
  const handleAudioPlay = (e: SyntheticEvent<HTMLAudioElement, Event>) => {
    // console.log('handleAudioPlay', e, refElemAudio.current)
    setIsAudioPlaying(true)
  }
  const handleAudioWaiting = (e: SyntheticEvent<HTMLAudioElement, Event>) => {
    // console.log('handleAudioWaiting', e, refElemAudio.current)
  }
  const handleAudioTimeUpdate = (
    e: SyntheticEvent<HTMLAudioElement, Event>,
  ) => {
    // console.log('handleAudioTimeUpdate', e, refElemAudio.current)
    const elemAudio = refElemAudio.current
    const currentTime = elemAudio?.currentTime
    // console.log('currentTime', currentTime)
    setAudioPlayedDurationSec(currentTime!)
  }

  const handleAudioControlCurrentTimeChange = (value: number) => {
    // console.log('handleAudioControlCurrentTimeChange', value)
    const audioPlayedDurationSec = Number.parseFloat(
      ((value / 100) * audioDurationSec).toFixed(3),
    )
    const elemAudio = refElemAudio.current
    if (elemAudio) {
      elemAudio.currentTime = audioPlayedDurationSec
    }
    setAudioPlayedDurationSec(audioPlayedDurationSec)
  }

  const handleRecorderStop = useCallback(() => {
    // console.log('recorder stop')
    endTimerRecordingDurationCounting()
    dispatch(wordsAction.setIsRecordingUserAudio(false))
    if (!recorder) {
      return
    }
    // console.log('isRecordStoppedByCancel', isRecordStoppedByCancel)
    if (isRecordStoppedByCancel) {
      recorder.reset()
      isRecordStoppedByCancel = false
      return
    }
    const audioBlob = recorder.getBlob()
    const audioURL = window.URL.createObjectURL(audioBlob!)
    // console.log('audioBlob', audioBlob, 'audioURL', audioURL)
    recorder.reset()
    recorder = null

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
        if (200 !== statusCode) {
          throw new Error(error?.message)
        }
        if (false === data?.hasSpeech) {
          throw new Error(`No speech detected, please try again`)
        }
        fetchInfoWord()
      } catch (err: any) {
        console.log(`fetchUploadWordPractice err`, err)
        message.error({
          key: msgKey,
          content: err?.message || `Request failed`,
        })
      }
    }

    fetchUploadWordPractice()
  }, [callUploadWordPractice, dataId, dispatch, fetchInfoWord])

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

  const handleRecord = async () => {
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
        const stream = await checkMicrophone()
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
  }

  const handleCancelRecord = useCallback(() => {
    if (isRecordingUserAudio && recorder) {
      isRecordStoppedByCancel = true
      recorder.stopRecording(() => {
        handleRecorderStop()
      })
    }
  }, [handleRecorderStop, isRecordingUserAudio])

  const handlePronounce = () => {
    if (isAudioPlaying) {
      handleTriggerStopAudio()
    } else {
      handleTriggerPlayAudio()
    }
  }

  const handleHideResultChoice = () => {
    setIsNewRecordsFetched(false)
  }

  const handleCancel = () => {
    dispatch(exerciseAction.setWordPracticeProps({ open: false }))
  }

  useEffect(() => {
    if (open && dataId && !refIsDataFetched.current) {
      setIsNewRecordsFetched(false)
      fetchInfoWord()
    }
  }, [open, dataId, fetchInfoWord])

  useEffect(() => {
    if (!open) {
      refIsDataFetched.current = false
      // cancel playing audio
      if (isAudioPlaying) {
        handleTriggerStopAudio()
      }
      // cancel recording
      if (isRecordingUserAudio) {
        handleCancelRecord()
      }
    }
  }, [
    open,
    isAudioPlaying,
    handleTriggerStopAudio,
    isRecordingUserAudio,
    handleCancelRecord,
  ])

  return (
    <Modal
      className={classNames(styles.dialog, styleViewport)}
      open={open}
      centered={true}
      closable={!isRecordingUserAudio || !isAssessingUserAudio}
      keyboard={false}
      mask={true}
      footer={null}
      title={null}
      width={breakpoints.isMobile ? '100%' : '791px'}
      onCancel={handleCancel}
    >
      <div className={styles.dialogBody}>
        <div
          className={styles.dialogTitle}
        >{`Mispronounced word exercises`}</div>
        <div
          className={classNames(
            styles.header,
            `flex justify-center items-start gap-3`,
          )}
        >
          <div className={`flex flex-col items-center gap-2`}>
            <div className={styles.wordTitle}>{dataObj?.vocabulary}</div>
            {isPhonemeExist && phonemeWhole}
          </div>
          <div className={styles.playButton} onClick={handlePronounce}>
            <VolumeIcon className={styles.icon} />
          </div>
        </div>
        <div className={classNames(styles.main, ``)}>
          <div className={styles.listContainer}>
            <div className={styles.listHeader}>
              <div className={styles.listTitle}>
                Practice Records ({practiceCount}/{practiceCountMax})
              </div>
            </div>
            <div className={styles.listMain}>
              <div className={classNames(styles.list)}>
                {listData.map((item, index) => {
                  return (
                    <PracticeRecordListItem
                      key={item.practiceTime}
                      item={item}
                    />
                  )
                })}
              </div>
            </div>
          </div>
        </div>
        <div className={classNames(styles.footer, `flex items-center gap-5`)}>
          {isRecording ? (
            <>
              <div className={`flex-1`}>
                <button
                  className={classNames(
                    stylesButton['btn-primary'],
                    stylesButton['btn-block'],
                  )}
                  onClick={handleRecord}
                >
                  <div className={`flex items-center gap-2`}>
                    <RecordIcon />
                    <div className={`flex-auto text-left`}>
                      {textRecordingDuration}/{textMaxRecordingDuration}
                    </div>
                    <div>{`Stop`}</div>
                  </div>
                </button>
              </div>
              <div className={`flex-1`}>
                <button
                  className={classNames(
                    stylesButton['btn-secondary'],
                    stylesButton['btn-block'],
                  )}
                  onClick={handleCancelRecord}
                >
                  <div className={`flex justify-center items-center gap-2`}>
                    <CancelIcon />
                    <div>{`Cancel`}</div>
                  </div>
                </button>
              </div>
            </>
          ) : isNewRecordsFetched ? (
            <>
              <div className={`flex-1`}>
                <button
                  className={classNames(
                    stylesButton['btn-secondary'],
                    stylesButton['btn-block'],
                  )}
                  onClick={handleHideResultChoice}
                >
                  <div>{`Try Again`}</div>
                </button>
              </div>
              <div className={`flex-1`}>
                <button
                  className={classNames(
                    stylesButton['btn-primary'],
                    stylesButton['btn-block'],
                  )}
                  onClick={handleCancel}
                >
                  <div>{`Complete`}</div>
                </button>
              </div>
            </>
          ) : (
            <PreviewControlVisible>
              <div className={`flex-1`}>
                <button
                  className={classNames(
                    stylesButton['btn-primary'],
                    stylesButton['btn-block'],
                  )}
                  disabled={isBtnRecordDisabled}
                  onClick={handleRecord}
                >
                  {isArchived ? (
                    <div>{`You've mastered this word`}</div>
                  ) : (
                    <div>{`Tap to Practice`}</div>
                  )}
                </button>
              </div>
            </PreviewControlVisible>
          )}
        </div>
      </div>
      {audioUrl && (
        <audio
          ref={refElemAudio}
          onLoadedMetadata={handleAudioLoadedMetadata}
          onEnded={handleAudioEnded}
          onPause={handleAudioPause}
          onPlay={handleAudioPlay}
          onWaiting={handleAudioWaiting}
          onTimeUpdate={handleAudioTimeUpdate}
          src={audioUrl!}
        ></audio>
      )}
    </Modal>
  )
}
export default WordPracticeDialog
