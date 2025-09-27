import React, { useEffect, useRef, useState } from 'react'
import styles from './index.module.scss'
import Button from '../Button'
import { RightCircleOutlined } from '@ant-design/icons'
import videojs from 'video.js'
import 'video.js/dist/video-js.min.css'
import { formatDuration, intervalToDuration } from 'date-fns'
import {
  useCallGetTaskContent,
  useCallGetTaskWithUserData,
  useCallUpdateTaskStatus,
  useCallUpdateTaskVideo,
  useCallUpdateTaskWithUserData,
} from '~/api/call/studentPlatform/callThinkAndSpeakApi'
import { message } from 'antd'
import { TaskContentVideo } from '../../type'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { subtitleLanguages, TaskStatus, TaskType } from '../../constant'
import classNames from 'classnames'
import PreviewControlVisible from '~/components/StudentLayout/PreviewControlVisible'
import { useSelector } from 'react-redux'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { useLatest } from 'react-use'

const formatDurationFromSeconds = (seconds: number) => {
  return formatDuration(intervalToDuration({ start: 0, end: seconds * 1000 }))
}

export interface TaskVideoProps {
  taskId?: number
  taskName?: string
  onAfterSkip?: Function
  onAfterNext?: Function
}

const TaskVideo = (props: TaskVideoProps) => {
  const { taskId, taskName, onAfterSkip, onAfterNext } = props

  const {
    call: callGetTaskContent,
    isLoading: isLoadingGetTaskContent,
    data: dataTaskContent,
  } = useCallGetTaskContent()
  const {
    call: callGetTaskWithUserData,
    isLoading: isLoadingGetTaskWithUserData,
    data: dataTaskWithUserData,
  } = useCallGetTaskWithUserData()
  const {
    call: callUpdateTaskStatus,
    isLoading: isLoadingUpdateTaskStatus,
    data: dataUpdateTaskStatus,
  } = useCallUpdateTaskStatus()
  // const {
  //   call: callUpdateTaskVideo,
  //   isLoading: isLoadingUpdateTaskVideo,
  //   data: dataUpdateTaskVideo,
  // } = useCallUpdateTaskVideo()
  const {
    call: callUpdateTaskWithUserData,
    isLoading: isLoadingUpdateTaskWithUserData,
    data: dataUpdateTaskWithUserData,
  } = useCallUpdateTaskWithUserData()

  const { isPreviewing } = useSelector(selectAppStudentPlatform)

  const videoRef = useRef<HTMLVideoElement>(null)
  const playerRef = useRef<ReturnType<typeof videojs> | null>(null)
  const playedTimeSecRef = useRef(0)
  const videoHasStartedRef = useRef(false)
  const hasRestoredLastPlayedTimeRef = useRef(false)

  const [isPlaying, setIsPlaying] = useState(false)
  const [isPlayEnded, setIsPlayEnded] = useState(false)

  const taskContent = dataTaskContent?.content as TaskContentVideo
  const latestTaskContent = useLatest(taskContent)

  const [isResourceLoadFailed, setIsResourceLoadFailed] = useState(false)

  // 添加字幕轨道的函数
  const addSubtitleTrack = (subtitleData: {
    src: string
    label: string
    srclang: string
    default?: boolean
  }) => {
    const player = playerRef.current
    if (player) {
      const track = player.addRemoteTextTrack(
        {
          kind: 'subtitles',
          src: subtitleData.src,
          srclang: subtitleData.srclang,
          label: subtitleData.label,
          default: subtitleData.default || false,
        },
        false,
      )

      console.log('添加字幕轨道:', subtitleData.label)
      return track
    }
  }

  // 移除字幕轨道的函数
  const removeSubtitleTrack = (track: any) => {
    const player = playerRef.current
    if (player && track) {
      player.removeRemoteTextTrack(track)
      console.log('移除字幕轨道')
    }
  }

  // 切换字幕显示/隐藏
  const toggleSubtitles = () => {
    const player = playerRef.current
    if (player) {
      const tracks = player.remoteTextTracks()
      for (let i = 0; i < (tracks as any).length; i++) {
        const track = (tracks as any)[i]
        if (track.mode === 'showing') {
          track.mode = 'hidden'
        } else if (track.mode === 'hidden') {
          track.mode = 'showing'
        }
      }
    }
  }

  const taskTitle = dataTaskContent?.taskName || taskName
  // const resourceUrl = `http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4`
  const resourceUrl = taskContent?.videoUrl
  const lastPlayedTimeSec = dataTaskWithUserData?.practice?.currentSecond ?? 0
  const lastPlayedTimeSecRef = useLatest(lastPlayedTimeSec)

  const isTaskCompleted =
    dataTaskWithUserData?.status === TaskStatus.Pass.key ||
    dataTaskWithUserData?.status === TaskStatus.Skip.key
  const isTaskPassed = dataTaskWithUserData?.status === TaskStatus.Pass.key
  const latestIsTaskPassed = useLatest(isTaskPassed)

  const markIncomplete = async () => {
    const msgKey = Date.now().toString()
    try {
      const reqData = {
        taskId: taskId!,
        taskStatus: TaskStatus.Skip.key,
      }
      const result = await callUpdateTaskStatus(reqData)
      console.log(`markIncomplete`, reqData, result)
      const { statusCode, error, data } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
    } catch (err: any) {
      console.log(`markIncomplete`, err)
      message.error({ content: err.message || `Request failed`, key: msgKey })
    }
  }

  const markComplete = async () => {
    const msgKey = Date.now().toString()
    try {
      const reqData = {
        taskId: taskId!,
        taskStatus: TaskStatus.Pass.key,
      }
      const result = await callUpdateTaskStatus(reqData)
      console.log(`markComplete`, reqData, result)
      const { statusCode, error, data } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
    } catch (err: any) {
      console.log(`markComplete`, err)
      message.error({ content: err.message || `Request failed`, key: msgKey })
    }
  }

  const handleSkip = () => {
    markIncomplete().then(() => {
      onAfterSkip?.()
    })
  }

  const handleNext = () => {
    markComplete().then(() => {
      onAfterNext?.()
    })
  }

  useEffect(() => {
    const fetchTaskContent = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = { taskId: taskId! }
        const result = await callGetTaskContent(reqData)
        console.log(`fetchTaskContent`, reqData, result)
        const { statusCode, error, data } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
      } catch (err: any) {
        console.log(`fetchTaskContent`, err)
        message.error({ content: err.message || `Request failed`, key: msgKey })
      }
    }

    if (!taskId) {
      return
    }
    fetchTaskContent()
  }, [taskId, callGetTaskContent])

  useEffect(() => {
    const fetchTaskData = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = { taskId: taskId! }
        const result = await callGetTaskWithUserData(reqData)
        console.log(`fetchTaskData`, reqData, result)
        const { statusCode, error, data } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
      } catch (err: any) {
        console.log(`fetchTaskData`, err)
        message.error({ content: err.message || `Request failed`, key: msgKey })
      }
    }

    if (!taskId) {
      return
    }
    fetchTaskData()
  }, [taskId, callGetTaskWithUserData])

  useEffect(() => {
    const fetchUpdateTask = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = {
          taskId: taskId!,
          type: TaskType.Video.key,
          data: {
            currentSeconds: playedTimeSecRef.current,
          },
        }
        const result = await callUpdateTaskWithUserData(reqData)
        console.log(`callUpdateTaskWithUserData`, reqData, result)
        const { statusCode, error, data } = result ?? {}
        if (200 !== statusCode) {
          throw new Error(error?.message)
        }
      } catch (err: any) {
        console.log(`fetchUpdateTask err`, err)
        // message.error({ content: err.message || `Request failed`, key: msgKey })
      }
    }

    return () => {
      if (!taskId) {
        return
      }
      if (isPreviewing) {
        return
      }
      fetchUpdateTask()
    }
  }, [taskId, callUpdateTaskWithUserData, isPreviewing])

  useEffect(() => {
    if (!dataTaskContent || !dataTaskWithUserData) {
      return
    }
    const player = playerRef.current
    if (player) {
      player.currentTime(lastPlayedTimeSec)
    } else {
      const elemVideo = videoRef.current
      if (elemVideo) {
        elemVideo.currentTime = lastPlayedTimeSec
      }
    }
  }, [dataTaskContent, dataTaskWithUserData, lastPlayedTimeSec])

  useEffect(() => {
    const elemVideo = videoRef.current
    if (elemVideo && resourceUrl) {
      playerRef.current = videojs(
        elemVideo,
        {
          language: 'en',
          controls: true,
          autoplay: false,
          muted: false,
          preload: 'auto',
          // 添加字幕控制配置
          controlBar: {
            children: [
              'playToggle',
              'volumePanel',
              'currentTimeDisplay',
              'timeDivider',
              'durationDisplay',
              'progressControl',
              'liveDisplay',
              'remainingTimeDisplay',
              'customControlSpacer',
              'playbackRateMenuButton',
              'subtitlesButton', // 字幕按钮
              'fullscreenToggle',
            ],
            // subsCapsButton: true, // 显示字幕/字幕设置按钮
            // fullscreenToggle: true,
          },
          sources: [
            {
              src: resourceUrl,
              // type: 'video/mp4',
            },
          ],
        },
        () => {
          const player = playerRef.current

          // 添加字幕控制功能
          if (player) {
            const subtitleList = latestTaskContent.current?.subtitleList ?? []
            // const subtitleList = [
            //   {
            //     url: 'https://fast.wistia.net/embed/captions/s12h7h86ir.vtt?language=eng',
            //     lang: 'eng',
            //   },
            // ]
            const subtitleDefault = subtitleList?.[0]

            // 添加字幕轨道
            subtitleList.forEach((subtitle) => {
              if (subtitle.url) {
                const subtitleLang = Object.values(subtitleLanguages).find(
                  (item) => item.key === subtitle.lang,
                )
                const subtitleTrack = {
                  src: subtitle.url,
                  label: subtitleLang?.label ?? '',
                  srclang: subtitleLang?.label ?? '',
                  default: subtitleDefault === subtitle,
                }
                addSubtitleTrack(subtitleTrack)
              }
            })

            // 获取字幕轨道
            const tracks = player.remoteTextTracks()

            // 监听字幕轨道变化
            tracks.addEventListener('change', () => {
              console.log('字幕轨道发生变化:', (tracks as any).length || 0)
            })

            // 添加播放速度控制
            const playbackRates = [0.5, 0.75, 1, 1.25, 1.5, 2]
            player.playbackRates(playbackRates)

            // 添加键盘快捷键
            player.ready(() => {
              // 空格键播放/暂停
              player.on('keydown', (event: KeyboardEvent) => {
                if (event.code === 'Space') {
                  event.preventDefault()
                  if (player.paused()) {
                    player.play()
                  } else {
                    player.pause()
                  }
                }
                // 左右箭头键快进/快退
                if (event.code === 'ArrowLeft') {
                  event.preventDefault()
                  const currentTime = player.currentTime()
                  if (currentTime !== undefined) {
                    player.currentTime(currentTime - 10)
                  }
                }
                if (event.code === 'ArrowRight') {
                  event.preventDefault()
                  const currentTime = player.currentTime()
                  if (currentTime !== undefined) {
                    player.currentTime(currentTime + 10)
                  }
                }
                // M键静音/取消静音
                if (event.code === 'KeyM') {
                  event.preventDefault()
                  player.muted(!player.muted())
                }
                // S键切换字幕
                if (event.code === 'KeyS') {
                  event.preventDefault()
                  toggleSubtitles()
                }
              })
            })
          }

          player?.on('loadedmetadata', () => {
            console.log('video loadedmetadata')
            const duration = player?.duration()
            console.log(
              'duration',
              duration,
              formatDurationFromSeconds(duration as number),
            )
          })
          player?.on('play', () => {
            const currentTime = player?.currentTime() as number
            const duration = player?.duration() as number
            console.log(
              'video play',
              currentTime,
              `${((currentTime / duration) * 100).toFixed(1)}%`,
            )
            setIsPlaying(true)

            // const lastPlayedTimeSec = lastPlayedTimeSecRef.current
            // if (!videoHasStartedRef.current && lastPlayedTimeSec > 0) {
            //   player?.currentTime(lastPlayedTimeSec)
            // }

            videoHasStartedRef.current = true
          })
          player?.on('pause', () => {
            const currentTime = player?.currentTime() as number
            const duration = player?.duration() as number
            console.log(
              'video pause',
              currentTime,
              `${((currentTime / duration) * 100).toFixed(1)}%`,
            )
            setIsPlaying(false)
          })
          player?.on('ended', () => {
            const currentTime = player?.currentTime() as number
            const duration = player?.duration() as number
            console.log(
              'video ended',
              player?.currentTime(),
              player?.duration(),
              `${((currentTime / duration) * 100).toFixed(1)}%`,
            )
            setIsPlaying(false)
            setIsPlayEnded(true)
          })
          player?.on('timeupdate', () => {
            const currentTime = player?.currentTime() as number
            const playedTime = playedTimeSecRef.current
            console.log('video timeupdate', currentTime, playedTime)

            // below are for timeupdate sometime occurs before play and sometimes after play based on metadata loaded
            if (!videoHasStartedRef.current) {
              return
            }
            if (
              !latestIsTaskPassed.current &&
              hasRestoredLastPlayedTimeRef.current &&
              currentTime - playedTime > 1
            ) {
              console.log('jumping forward from', currentTime, 'to', playedTime)
              player?.currentTime(playedTime)
              message.warning({
                content: `Jumping forward is not allowed`,
                key: 'invalidForward',
              })
              return
            }
            if (!hasRestoredLastPlayedTimeRef.current) {
              hasRestoredLastPlayedTimeRef.current = true
            }

            // just record, not relating to the logic above
            playedTimeSecRef.current = currentTime
          })
        },
      )
    }

    return () => {
      playerRef.current?.dispose()
    }
  }, [resourceUrl])

  return (
    <div
      className={classNames(styles.root, {
        [styles.showingFooter]: !isPreviewing,
      })}
    >
      <div className={styles.headerWrapper}>
        <div className={styles.header}>{taskTitle}</div>
      </div>
      <div className={styles.main}>
        <div className={styles.videoWrapper}>
          <video
            className={`video-js`}
            ref={videoRef}
            // src={resourceUrl}
            // controls={true}
            // autoPlay={true}
            // muted={false}
          />
        </div>
      </div>
      <PreviewControlVisible>
        <div className={styles.footer}>
          <div className={styles.markButtonGroup}>
            {!isTaskPassed && isResourceLoadFailed && (
              <Button onClick={handleSkip}>MARK INCOMPLETE</Button>
            )}
            {(isTaskPassed || isPlayEnded) && (
              <Button
                type="primary"
                icon={<RightCircleOutlined />}
                onClick={handleNext}
              >
                CONTINUE
              </Button>
            )}
          </div>
        </div>
      </PreviewControlVisible>
      <LoadingOverlay
        isLoading={
          isLoadingGetTaskContent ||
          isLoadingGetTaskWithUserData ||
          isLoadingUpdateTaskStatus
        }
      />
    </div>
  )
}

export default TaskVideo
