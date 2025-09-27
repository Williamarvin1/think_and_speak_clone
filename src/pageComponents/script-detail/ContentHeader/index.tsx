import React, { useRef, useState, useMemo, SyntheticEvent } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { Flex, Col, message } from 'antd'
import { useSelector } from 'react-redux'
import { selectScripts, scriptsAction } from '~/redux/scripts/slice'
import VolumeIcon from '~/assets/icons/VolumeIcon'
import Slider from 'react-slider'
import { capitalize } from 'lodash'
import { useDispatch } from 'react-redux'
import classNames from 'classnames'

interface Props {}

const ContentHeader: React.FC<Props> = ({}) => {
  const dispatch = useDispatch()
  const { scriptDetailInfo } = useSelector(selectScripts)
  const audioUrl = scriptDetailInfo?.audioUrl

  const refElemAudio = useRef<HTMLAudioElement>(null)
  const [isAudioPlaying, setIsAudioPlaying] = useState(false)
  const [audioPlayedDurationSec, setAudioPlayedDurationSec] = useState(0)
  const [audioDurationSec, setAudioDurationSec] = useState(0)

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

  const handleTriggerPlayAudio = async () => {
    const msgKey = 'playError'
    try {
      if (isAudioPlaying) {
        return
      }
      if (!audioUrl) {
        message.info({
          key: msgKey,
          content: `No valid recording detected`,
        })
        return
      }
      if (refElemAudio.current) {
        await refElemAudio.current.play()
      }
    } catch (err: any) {
      console.log('handleTriggerPlayAudio', err?.message)
      message.info({ key: msgKey, content: `Audio playback error` })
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
  const handleTriggerStopAudio = () => {
    if (!isAudioPlaying) {
      return
    }
    if (refElemAudio.current) {
      refElemAudio.current.pause()
      refElemAudio.current.currentTime = 0
    }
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

  const handlePronounceClick = () => {
    if (isAudioPlaying) {
      handleTriggerStopAudio()
    } else {
      handleTriggerPlayAudio()
    }
  }

  return (
    <Flex vertical={true} gap={24}>
      <Flex justify="space-between" align="center">
        <Flex align="center" gap={24}>
          <div className={styles.textTitle}>{scriptDetailInfo?.name}</div>
        </Flex>
        <Flex align="center" gap={20}>
          <button
            className={stylesButton['btn-primary']}
            style={{ width: 230 }}
            onClick={handlePronounceClick}
          >
            <Flex align="center" gap={10}>
              <VolumeIcon />
              {isAudioPlaying ? (
                <Col flex={1}>
                  <Slider
                    className="whiteAudioPlayerSlider"
                    thumbClassName="whiteAudioPlayerSliderThumb"
                    trackClassName="whiteAudioPlayerSliderTrack"
                    value={playingProgress}
                    onChange={handleAudioControlCurrentTimeChange}
                    min={0}
                    max={100}
                  />
                </Col>
              ) : (
                <div>Pronounce</div>
              )}
            </Flex>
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
          </button>
        </Flex>
      </Flex>
      <div className={styles.textScript}>{scriptDetailInfo?.script}</div>
    </Flex>
  )
}

export default ContentHeader
