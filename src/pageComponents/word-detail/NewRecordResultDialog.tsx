import React, {
  FC,
  SyntheticEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Flex, message, Modal } from 'antd'
import styles from './NewRecordResultDialog.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import Image from 'next/image'
import { useSelector } from 'react-redux'
import { useDispatch } from 'react-redux'
import { selectWords, wordsAction } from '~/redux/words/slice'
import { formatRecordingDuration } from '~/utils/utils'
import { CaretRightFilled, PauseOutlined } from '@ant-design/icons'
import colors from '~/styles/theme/theme.module.scss'
import Slider from 'react-slider'
import ScoreIcon from '~/assets/icons/ScoreIcon'
import { motion } from 'motion/react'
import { easeQuadInOut } from 'd3-ease'
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'
import { parse } from 'date-fns'
import { getScoreColor } from '~/constant/speakExercise'
import AnimatedProgressProvider from '~/components/AnimatedProgressProvider'
import { WORD_TYPE_ARCHIVED_SCORE_MIN } from '~/constant/words'
import { useRouter } from 'next/router'
import { RoutePatterns } from '~/constant/app'

export const PracticeFeedback = ({ score }: { score?: number }) => {
  if ('number' !== typeof score) {
    return null
  }
  if (90 <= score && score <= 100) {
    return (
      <>
        <div>Congratulations!</div>
        <div>You got a High Score!</div>
      </>
    )
  }
  if (70 <= score && score < 90) {
    return <div>Great Job!</div>
  }
  if (60 <= score && score < 70) {
    return <div>Nice Try!</div>
  }
  if (50 <= score && score < 60) {
    return <div>Satisfactory!</div>
  }
  if (30 <= score && score < 50) {
    return (
      <>
        <div>Good Try!</div>
        <div>You can do better!</div>
      </>
    )
  }
  if (1 <= score && score < 30) {
    return (
      <>
        <div>Good effort!</div>
        <div>Try again!</div>
      </>
    )
  }
  if (0 === score) {
    return (
      <>
        <div>Try Harder!</div>
        <div>You got this!</div>
      </>
    )
  }
}

interface Props {}

const NewRecordResultDialog: FC<Props> = ({}) => {
  const router = useRouter()
  const dispatch = useDispatch()

  const {
    newRecordResultDialog,
    wordDetailNewPracticeResult: dataObj,
    wordDetailInfo,
    wordDetailPracticeRecords: practiceRecords,
  } = useSelector(selectWords)
  const { open } = newRecordResultDialog

  const lastScore = useMemo(() => {
    const practiceRecordsSorted = practiceRecords.toSorted(
      (a, b) =>
        parse(b.practiceTime, `yyyy-MM-dd'T'HH:mm:ss`, new Date()).getTime() -
        parse(a.practiceTime, `yyyy-MM-dd'T'HH:mm:ss`, new Date()).getTime(),
    )
    return practiceRecordsSorted[0]?.score
  }, [practiceRecords])
  // const bestScore = wordDetailInfo?.bestScore

  const refElemAudio = useRef<HTMLAudioElement>(null)
  const [isAudioPlaying, setIsAudioPlaying] = useState(false)
  const [audioPlayedDurationSec, setAudioPlayedDurationSec] = useState(0)
  const [audioDurationSec, setAudioDurationSec] = useState(0)

  const textAudioPlayedDuration = formatRecordingDuration(
    audioPlayedDurationSec * 1000,
  )

  const { playingProgress } = useMemo(() => {
    let playingProgress = Math.floor(
      Number.parseFloat(
        (audioPlayedDurationSec / audioDurationSec).toFixed(3),
      ) * 100,
    )
    if (Number.isNaN(playingProgress)) {
      playingProgress = 0
    }

    return { playingProgress }
  }, [audioPlayedDurationSec, audioDurationSec])

  useEffect(() => {
    if (refElemAudio.current) {
      refElemAudio.current.pause()
    }
    setIsAudioPlaying(false)
    setAudioPlayedDurationSec(0)
    setAudioDurationSec(0)
  }, [dataObj?.audioUrl])

  const scoreColor = getScoreColor(dataObj?.score)

  const percent = dataObj?.score

  const motionPropsProgressBarContainer = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay: 0 },
  }
  const motionPropsScoreValue = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay: 0.6 },
  }
  const motionPropsScoreText = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay: 0.6 },
  }

  const handleTriggerPlayAudio = async () => {
    const msgKey = 'playError'
    try {
      if (isAudioPlaying) {
        return
      }
      if (0 == dataObj?.score) {
        message.info({
          key: msgKey,
          content: `Oops! We didn't catch that. Try again!`,
        })
        return
      }
      if (!dataObj?.audioUrl) {
        message.info({
          key: msgKey,
          content: `No valid recording detected`,
        })
        return
      }
      const elemAudio = refElemAudio.current
      await elemAudio?.play()
    } catch (err: any) {
      console.log('handleTriggerPlayAudio', err?.message)
      message.info({ key: msgKey, content: `Audio playback error` })
    }
  }
  const handleTriggerPauseAudio = () => {
    if (!isAudioPlaying) {
      return
    }
    const elemAudio = refElemAudio.current
    elemAudio?.pause()
  }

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

  const handleBtnCloseClick = () => {
    dispatch(wordsAction.toggleNewRecordResultDialog(false))
    if ((dataObj?.score ?? 0) > WORD_TYPE_ARCHIVED_SCORE_MIN) {
      router.push({
        pathname: RoutePatterns.WrongWordsList,
      })
    } else {
      dispatch(wordsAction.setRefreshWordDetail(true))
    }
  }

  return (
    <Modal
      className={styles.dialog}
      open={open}
      centered={true}
      closable={false}
      keyboard={false}
      mask={true}
      footer={null}
      title={null}
      destroyOnClose
    >
      <div className={styles.dialogBody}>
        <div className={styles.dialogBodyLayout}>
          <div className={`${styles.scoreLayout}`}>
            <div className={styles.title}>
              <PracticeFeedback score={dataObj?.score} />
            </div>
            <motion.div
              className={`flex justify-center`}
              {...motionPropsProgressBarContainer}
            >
              <div className={styles.progressWrapper}>
                <AnimatedProgressProvider
                  valueStart={0}
                  valueEnd={percent ?? 0}
                  duration={1.4}
                  easingFunction={easeQuadInOut}
                  repeat={false}
                >
                  {(value) => {
                    const roundedValue = Math.round(value)
                    return (
                      <CircularProgressbar
                        value={value}
                        strokeWidth={12}
                        /* This is important to include, because if you're fully managing the
            animation yourself, you'll want to disable the CSS animation. */
                        styles={buildStyles({
                          pathTransition: 'none',
                          strokeLinecap: 'butt',
                          // pathColor: '#31d05b',
                          pathColor: scoreColor,
                          trailColor: '#f0f0f0',
                        })}
                      />
                    )
                  }}
                </AnimatedProgressProvider>
                <Flex
                  className={styles.overallScoreWrapper}
                  vertical={true}
                  align="center"
                  gap={12}
                >
                  <motion.div
                    className={styles.overallScoreValue}
                    style={{ color: scoreColor }}
                    {...motionPropsScoreValue}
                  >
                    {percent}
                  </motion.div>
                  <motion.div
                    className={styles.overallScoreText}
                    {...motionPropsScoreText}
                  >
                    Score
                  </motion.div>
                </Flex>
              </div>
            </motion.div>
            <Flex justify="center" align="center" gap={6}>
              <div style={{ width: 20, height: 20 }}>
                <ScoreIcon />
              </div>
              <div>Last Score: {lastScore}/100</div>
            </Flex>
          </div>
          <div>
            {dataObj?.audioUrl && (
              <Flex align="flex-start" gap={32}>
                {isAudioPlaying ? (
                  <PauseOutlined
                    className={styles.audioPauseButton}
                    style={{
                      fontSize: 40,
                      color: colors.secondaryColor1,
                    }}
                    onClick={handleTriggerPauseAudio}
                  />
                ) : (
                  <CaretRightFilled
                    className={styles.audioPlayButton}
                    style={{
                      fontSize: 40,
                      color: colors.secondaryColor1,
                    }}
                    onClick={handleTriggerPlayAudio}
                  />
                )}
                <Flex className={`flex-1`} vertical={true} gap={4}>
                  <Slider
                    className="botAudioPlayerSlider"
                    thumbClassName="botAudioPlayerSliderThumb"
                    trackClassName="botAudioPlayerSliderTrack"
                    value={playingProgress}
                    onChange={handleAudioControlCurrentTimeChange}
                    min={0}
                    max={100}
                  />
                  <div className={styles.audioPlayedDuration}>
                    {textAudioPlayedDuration}
                  </div>
                </Flex>
              </Flex>
            )}
          </div>
          <Flex justify="center">
            <button
              className={stylesButton['btn-primary']}
              style={{ width: '240px' }}
              onClick={handleBtnCloseClick}
            >
              {'Close'}
            </button>
          </Flex>
        </div>
      </div>
      {dataObj?.audioUrl && (
        <audio
          ref={refElemAudio}
          onLoadedMetadata={handleAudioLoadedMetadata}
          onEnded={handleAudioEnded}
          onPause={handleAudioPause}
          onPlay={handleAudioPlay}
          onWaiting={handleAudioWaiting}
          onTimeUpdate={handleAudioTimeUpdate}
          src={dataObj?.audioUrl!}
        ></audio>
      )}
    </Modal>
  )
}

export default NewRecordResultDialog
