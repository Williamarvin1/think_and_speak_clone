import React, { useRef, useState, useMemo, SyntheticEvent } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { Button, Col, Flex, message } from 'antd'
import classNames from 'classnames'
import colors from '~/styles/theme/theme.module.scss'
import { CaretRightFilled, PauseOutlined } from '@ant-design/icons'
import Slider from 'react-slider'
import { ScriptDetailPracticeRecord } from '~/redux/scripts/type'
import { parse, format } from 'date-fns'
import { formatRecordingDuration } from '~/utils/utils'
import { useDispatch } from 'react-redux'
import { scriptsAction } from '~/redux/scripts/slice'
import { getScoreColor } from '~/constant/speakExercise'
import {
  ApiResponseGetDailyScript,
  PracticeVO,
} from '~/api/call/studentPlatform/callScriptsApi'
import useBreakpoints from '~/hooks/useBreakpoints'

export interface DailyScriptPracticeItemProps {
  item?: PracticeVO
}

const DailyScriptPracticeItem: React.FC<DailyScriptPracticeItemProps> = ({
  item,
}) => {
  const dispatch = useDispatch()
  const breakpoints = useBreakpoints()

  const refElemAudio = useRef<HTMLAudioElement>(null)
  const [isAudioPlaying, setIsAudioPlaying] = useState(false)
  const [audioPlayedDurationSec, setAudioPlayedDurationSec] = useState(0)
  const [audioDurationSec, setAudioDurationSec] = useState(0)

  const textAudioPlayedDuration = formatRecordingDuration(
    audioPlayedDurationSec * 1000,
  )
  const textAudioDuration = formatRecordingDuration(audioDurationSec * 1000)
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

  const scoreColor = getScoreColor(item?.score ?? 0)

  const handleTriggerPlayAudio = async () => {
    const msgKey = 'playError'
    try {
      if (isAudioPlaying) {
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

  const handleListItemView = () => {
    // console.log('handleListItemView', item)
    dispatch(
      scriptsAction.setScriptDailyPracticeItemViewDialogProps({
        open: true,
        dataObj: item,
      }),
    )
  }

  return (
    <div className={styles.practiceRecordItem}>
      <div className={styles.practiceRecordItemLayout}>
        <div className={`flex-1`}>
          <Flex vertical={true} gap={breakpoints.isMobile ? 8 : 20}>
            <div className={styles.practiceRecordTime}>
              {/* {item?.practiceTime
                ? format(
                    parse(
                      item.practiceTime,
                      `yyyy-MM-dd'T'HH:mm:ss`,
                      new Date(),
                    ),
                    'yyyy-MM-dd',
                  )
                : ''} */}
              {`Best record`}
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
                  <div className={`flex-auto flex flex-col gap-1`}>
                    <Slider
                      className="botAudioPlayerSlider"
                      thumbClassName="botAudioPlayerSliderThumb"
                      trackClassName="botAudioPlayerSliderTrack"
                      value={playingProgress}
                      onChange={handleAudioControlCurrentTimeChange}
                      min={0}
                      max={100}
                    />
                    <div
                      className={classNames(
                        styles.audioPlayedDuration,
                        `flex justify-between items-center`,
                      )}
                    >
                      <div>{textAudioPlayedDuration}</div>
                      <div>{textAudioDuration}</div>
                    </div>
                  </div>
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
          <Button className={`h-auto`} type="text" onClick={handleListItemView}>
            <div className={`flex flex-col items-center gap-1`}>
              <div className={styles.scoreValue} style={{ color: scoreColor }}>
                {item?.score ?? 0}
              </div>
              <div className={styles.scoreText}>Score</div>
            </div>
          </Button>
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

export default DailyScriptPracticeItem
