import React, { useRef, useState, useMemo, SyntheticEvent } from 'react'
import styles from './PracticeRecordListItem.module.scss'
import { Col, Flex, message } from 'antd'
import classNames from 'classnames'
import colors from '~/styles/theme/theme.module.scss'
import { CaretRightFilled, PauseOutlined } from '@ant-design/icons'
import Slider from 'react-slider'
import { WordDetailPracticeRecord } from '~/redux/words/type'
import { parse, format } from 'date-fns'
import { formatRecordingDuration } from '~/utils/utils'
import { getScoreColor } from '~/constant/speakExercise'

interface Props {
  item: WordDetailPracticeRecord
}

const PracticeRecordListItem: React.FC<Props> = ({ item }) => {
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

  const scoreColor = getScoreColor(item.score)

  const handleTriggerPlayAudio = async () => {
    const msgKey = 'playError'
    try {
      if (isAudioPlaying) {
        return
      }
      if (0 == item.score) {
        message.info({
          key: msgKey,
          content: `Oops! We didn't catch that. Try again!`,
        })
        return
      }
      if (!item?.audioUrl) {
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

  return (
    <div className={styles.practiceRecordItem}>
      <div className={styles.practiceRecordItemLayout}>
        <div className={`flex-1`}>
          <Flex vertical={true} gap={20}>
            <div className={styles.practiceRecordTime}>
              {item.practiceTime
                ? format(
                    parse(
                      item.practiceTime,
                      `yyyy-MM-dd'T'HH:mm:ss`,
                      new Date(),
                    ),
                    'yyyy-MM-dd',
                  )
                : ''}
            </div>
            <div>
              {item?.audioUrl && (
                <div className={`${styles.audioControlLayout}`}>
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
                </div>
              )}
            </div>
          </Flex>
        </div>
        <Flex
          className={classNames(styles.score)}
          vertical={true}
          align="center"
          gap={4}
        >
          <div className={styles.scoreValue} style={{ color: scoreColor }}>
            {item.score}
          </div>
          <div className={styles.scoreText}>Score</div>
        </Flex>
      </div>
      {item?.audioUrl && (
        <audio
          ref={refElemAudio}
          onLoadedMetadata={handleAudioLoadedMetadata}
          onEnded={handleAudioEnded}
          onPause={handleAudioPause}
          onPlay={handleAudioPlay}
          onWaiting={handleAudioWaiting}
          onTimeUpdate={handleAudioTimeUpdate}
          src={item?.audioUrl!}
        ></audio>
      )}
    </div>
  )
}

export default PracticeRecordListItem
