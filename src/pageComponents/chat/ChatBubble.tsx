import {
  useState,
  useRef,
  useMemo,
  ReactEventHandler,
  SyntheticEvent,
  FormEventHandler,
  ReactNode,
  useEffect,
  useCallback,
} from 'react'
import styles from './ChatBubble.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import BotHolder from '~/components/HtmlStyleHolder/BotHolder'
import UserHolder from '~/components/HtmlStyleHolder/UserHolder'
import SpeakAssessHolder from '~/components/HtmlStyleHolder/SpeakAssessHolder'
import colors from '~/styles/theme/theme.module.scss'
import { CaretRightFilled, PauseOutlined } from '@ant-design/icons'
// import { Slider } from 'antd'
import Slider, { ReactSliderProps } from 'react-slider'
import { useSelector, useDispatch } from 'react-redux'
import { motion } from 'motion/react'
import { ButtonProps, Flex } from 'antd'
import {
  exerciseAction,
  selectCurrentSentenceId,
  selectExercise,
  selectLessonContent,
  selectLessonSentences,
  useSelectIsSentenceAssessing,
  useSelectIsSentenceRecording,
  useSelectSentenceById,
} from '~/redux/exercise/slice'
import useBreakpoints from '~/hooks/useBreakpoints'
import { message as messageANTD } from 'antd'
import { useAutoplayAudio } from '~/hooks/useAutoplayAudio'
import VolumeIcon from '~/assets/icons/VolumeIcon'
import classNames from 'classnames'
import { useLatest } from 'react-use'
import { localeZhHK } from '~/constant/speakExercise'

interface ChatBubbleProps {
  id: number
  icon: ReactNode | null
  message: ReactNode | null
  sender: 'user' | 'bot' | string
  senderName: string
  audioUrl: string | null
  userAudioUrl: string | null
  i18n: { [k: string]: string } | null
}

const ChatBubble: React.FC<ChatBubbleProps> = ({
  id,
  icon,
  message,
  sender,
  senderName,
  audioUrl,
  userAudioUrl,
  i18n,
}) => {
  const dispatch = useDispatch()

  const currentSentenceId = useSelector(selectCurrentSentenceId)
  const sentence = useSelectSentenceById(id)
  const sentences = useSelector(selectLessonSentences)
  const lessonResult = useSelector(selectLessonContent)?.result

  const refElemAudio = useRef<HTMLAudioElement>(null)
  const [isAudioPlaying, setIsAudioPlaying] = useState(false)
  const [audioPlayedDurationSec, setAudioPlayedDurationSec] = useState(0)
  const [audioDurationSec, setAudioDurationSec] = useState(0)

  const refElemUserAudio = useRef<HTMLAudioElement>(null)
  const [isUserAudioPlaying, setIsUserAudioPlaying] = useState(false)
  const [userAudioPlayedDurationSec, setUserAudioPlayedDurationSec] =
    useState(0)
  const [userAudioDurationSec, setUserAudioDurationSec] = useState(0)

  const { lessonContent } = useSelector(selectExercise)
  const translationText = i18n?.[lessonContent?.userDTO?.locale || localeZhHK]
  const showTranslation = !!translationText

  const breakpoints = useBreakpoints()

  const isRecording = useSelectIsSentenceRecording(id)
  const isAssessing = useSelectIsSentenceAssessing(id)

  const isMessageFromBot = 'bot' === sender
  const isMessageFromUser = 'user' === sender

  const isCurrentSentenceActive = id === currentSentenceId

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

  const {
    textAudioPlayedDuration: textUserAudioPlayedDuration,
    playingProgress: userAudioPlayingProgress,
  } = useMemo(() => {
    const audioPlayedDurationFormatMin = Math.floor(
      userAudioPlayedDurationSec / 60,
    )
    const audioPlayedDurationFormatSec = Math.floor(
      userAudioPlayedDurationSec % 60,
    )
    const textAudioPlayedDuration = `${audioPlayedDurationFormatMin}:${audioPlayedDurationFormatSec.toString().padStart(2, '0')}`

    let playingProgress = Math.floor(
      Number.parseFloat(
        (userAudioPlayedDurationSec / userAudioDurationSec).toFixed(3),
      ) * 100,
    )
    if (Number.isNaN(playingProgress)) {
      playingProgress = 0
    }

    return { textAudioPlayedDuration, playingProgress }
  }, [userAudioPlayedDurationSec, userAudioDurationSec])

  const isAutoplayAudio =
    !lessonResult && isMessageFromBot && isCurrentSentenceActive && !!audioUrl

  const handleTriggerStopAudio = useCallback(() => {
    if (!isAudioPlaying) {
      return
    }
    const elemAudio = refElemAudio.current
    if (!elemAudio) {
      return
    }
    elemAudio.pause()
    elemAudio.currentTime = 0
  }, [isAudioPlaying])

  const handleSkipAudio = useCallback(() => {
    // console.log('handleSkipAudio', sentence)
    if (
      !['System', 'Teacher'].includes(sentence?.lessonRole || '') ||
      !audioUrl ||
      // !isAudioPlaying ||
      !isAutoplayAudio ||
      !isCurrentSentenceActive
    ) {
      return
    }
    handleTriggerStopAudio()
    dispatch(exerciseAction.finishCurrentSentence())
  }, [
    sentence?.lessonRole,
    audioUrl,
    // isAudioPlaying,
    isAutoplayAudio,
    isCurrentSentenceActive,
    handleTriggerStopAudio,
    dispatch,
  ])

  const handleTriggerPlayAudio = useCallback(async () => {
    // if chat message has audio url, play directly, or request text-to-speech first
    const msgKey = 'playError'
    try {
      if (isAudioPlaying) {
        return
      }
      if (!audioUrl) {
        messageANTD.info({
          key: msgKey,
          content: `No valid recording detected`,
        })
        return
      }
      const elemAudio = refElemAudio.current
      await elemAudio?.play()
    } catch (err: any) {
      console.log('handleTriggerPlayAudio', err?.message)
      if (isAutoplayAudio) {
        handleSkipAudio()
      } else {
        messageANTD.info({ key: msgKey, content: `Audio playback error` })
      }
    }
  }, [isAudioPlaying, audioUrl, isAutoplayAudio, handleSkipAudio])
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

    if (isMessageFromBot) {
      // check if the latest one
      if (isCurrentSentenceActive) {
        dispatch(exerciseAction.finishCurrentSentence())
      }
    }
    if (isMessageFromUser) {
    }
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
    // TODO:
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

  const handleAudioControlCurrentTimeChange: ReactSliderProps['onChange'] = (
    value,
  ) => {
    const audioPlayedDurationSec = Number.parseFloat(
      ((value / 100) * audioDurationSec).toFixed(3),
    )
    const elemAudio = refElemAudio.current
    if (elemAudio) {
      elemAudio.currentTime = audioPlayedDurationSec
    }
    setAudioPlayedDurationSec(audioPlayedDurationSec)
  }

  const handleTriggerPlayUserAudio = async () => {
    // if chat message has audio url, play directly, or request text-to-speech first
    const msgKey = 'playError'
    try {
      if (isUserAudioPlaying) {
        return
      }
      if (!userAudioUrl) {
        messageANTD.info({
          key: msgKey,
          content: `No valid recording detected`,
        })
        return
      }
      const elemAudio = refElemUserAudio.current
      await elemAudio?.play()
    } catch (err: any) {
      console.log('handleTriggerPlayUserAudio', err?.message)
      messageANTD.info({ key: msgKey, content: `Audio playback error` })
    }
  }
  const handleTriggerPauseUserAudio = () => {
    if (!isUserAudioPlaying) {
      return
    }
    const elemAudio = refElemUserAudio.current
    elemAudio?.pause()
  }

  const handleUserAudioLoadedMetadata = (
    e: SyntheticEvent<HTMLAudioElement, Event>,
  ) => {
    // console.log('handleUserAudioLoadedMetadata', e, refElemUserAudio.current)
    const elemAudio = refElemUserAudio.current
    const duration = elemAudio?.duration
    // console.log('duration', duration)
    setUserAudioDurationSec(duration!)
  }
  const handleUserAudioEnded = (e: SyntheticEvent<HTMLAudioElement, Event>) => {
    // console.log('handleUserAudioEnded', e, refElemUserAudio.current)
    setIsUserAudioPlaying(false)
    setUserAudioPlayedDurationSec(0)

    if (isMessageFromBot) {
    }
    if (isMessageFromUser) {
    }
  }
  const handleUserAudioPause = (e: SyntheticEvent<HTMLAudioElement, Event>) => {
    // console.log('handleUserAudioPause', e, refElemUserAudio.current)
    setIsUserAudioPlaying(false)
  }
  const handleUserAudioPlay = (e: SyntheticEvent<HTMLAudioElement, Event>) => {
    // console.log('handleUserAudioPlay', e, refElemUserAudio.current)
    setIsUserAudioPlaying(true)
  }
  const handleUserAudioWaiting = (
    e: SyntheticEvent<HTMLAudioElement, Event>,
  ) => {
    // console.log('handleUserAudioWaiting', e, refElemUserAudio.current)
    // TODO:
  }
  const handleUserAudioTimeUpdate = (
    e: SyntheticEvent<HTMLAudioElement, Event>,
  ) => {
    // console.log('handleUserAudioTimeUpdate', e, refElemUserAudio.current)
    const elemAudio = refElemUserAudio.current
    const currentTime = elemAudio?.currentTime
    // console.log('currentTime', currentTime)
    setUserAudioPlayedDurationSec(currentTime!)
  }

  const handleUserAudioControlCurrentTimeChange = (value: number) => {
    // console.log('handleUserAudioControlCurrentTimeChange', value)
    const audioPlayedDurationSec = Number.parseFloat(
      ((value / 100) * userAudioDurationSec).toFixed(3),
    )
    const elemAudio = refElemUserAudio.current
    if (elemAudio) {
      elemAudio.currentTime = userAudioPlayedDurationSec
    }
    setUserAudioPlayedDurationSec(audioPlayedDurationSec)
  }

  const handleUserPronounceClick: ButtonProps['onClick'] = (e) => {
    if ((e.target as Element).closest('.slider')) {
      return
    }
    if (isAudioPlaying) {
      handleTriggerPauseAudio()
    } else {
      handleTriggerPlayAudio()
    }
  }

  const handleTeacherDialogueContentAnimationComplete = () => {
    // console.log('handleTeacherDialogueContentAnimationComplete', sentence)
    if (!sentence || 'System' !== sentence.lessonRole) {
      return
    }
    if (id !== currentSentenceId) {
      return
    }
    if (!Array.isArray(sentences)) {
      return
    }
    // const sentenceIndex = sentences.findIndex((sentence) => id === sentence.id)
    const sentenceIndex = sentences.findIndex(
      (sentence) => id === sentence.sequence,
    )
    if (sentences.length - 1 === sentenceIndex) {
      // console.log('last sentence', sentence)
      return
    }
    if (0 === sentenceIndex) {
      // console.log('first sentence', sentence)
      if (sentence.audioUrl) {
        return
      }
    }
    setTimeout(() => {
      dispatch(exerciseAction.finishCurrentSentence())
    }, 3000)
  }

  const motionPropsDialogueBox = useMemo(
    () => ({
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      transition: { duration: 1.2, delay: 0.6 },
    }),
    [],
  )
  const motionPropsDialogueContent = useMemo(
    () => ({
      initial: { opacity: 0, x: -40 },
      animate: { opacity: 1, x: 0 },
      transition: {
        duration: 1.2,
        delay:
          motionPropsDialogueBox.transition.delay +
          motionPropsDialogueBox.transition.duration,
      },
    }),
    [
      motionPropsDialogueBox.transition.delay,
      motionPropsDialogueBox.transition.duration,
    ],
  )
  const motionPropsDialogueFooter = useMemo(
    () => ({
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      transition: {
        duration: 1.2,
        delay:
          motionPropsDialogueContent.transition.delay +
          motionPropsDialogueContent.transition.duration,
      },
    }),
    [
      motionPropsDialogueContent.transition.delay,
      motionPropsDialogueContent.transition.duration,
    ],
  )

  const autoplayAudio = useCallback(() => {
    const timer = setTimeout(
      () => {
        handleTriggerPlayAudio()
      },
      (motionPropsDialogueFooter.transition.delay +
        motionPropsDialogueFooter.transition.duration / 2) *
        1000,
    )
    return () => {
      clearTimeout(timer)
    }
  }, [
    handleTriggerPlayAudio,
    motionPropsDialogueFooter.transition.delay,
    motionPropsDialogueFooter.transition.duration,
  ])

  useAutoplayAudio({
    autoplay: isAutoplayAudio,
    play: autoplayAudio,
  })

  return (
    <>
      {isMessageFromBot && (
        <motion.div {...motionPropsDialogueBox}>
          <div
            className={styles.chatBubble}
            style={{ backgroundColor: colors.otherColor3 }}
          >
            <header data-user={sender}>
              <Flex align="center" gap={10}>
                {icon}
                <span>{senderName}</span>
              </Flex>
              {/* {breakpoints.isMobile && audioUrl && (
                <Flex align="center" gap={8}>
                  {isAudioPlaying ? (
                    <PauseOutlined
                      className={styles.audioPauseButton}
                      style={{
                        color: colors.secondaryColor1,
                      }}
                      onClick={handleTriggerPauseAudio}
                    />
                  ) : (
                    <CaretRightFilled
                      className={styles.audioPlayButton}
                      style={{
                        color: colors.secondaryColor1,
                      }}
                      onClick={handleTriggerPlayAudio}
                    />
                  )}
                  <div className={styles.audioPlayedDuration}>
                    {textAudioPlayedDuration}
                  </div>
                </Flex>
              )} */}
            </header>
            <main>
              <motion.div
                {...motionPropsDialogueContent}
                onAnimationComplete={
                  handleTeacherDialogueContentAnimationComplete
                }
              >
                <div className={`flex flex-col gap-2`}>
                  <BotHolder content={message}></BotHolder>
                  {showTranslation && (
                    <BotHolder content={translationText}></BotHolder>
                  )}
                </div>
              </motion.div>
            </main>
            <footer>
              {audioUrl && (
                <motion.div {...motionPropsDialogueFooter}>
                  <div className={styles.audioPlayer}>
                    {isAudioPlaying ? (
                      <PauseOutlined
                        className={styles.audioPauseButton}
                        style={{
                          color: colors.secondaryColor1,
                        }}
                        onClick={handleTriggerPauseAudio}
                      />
                    ) : (
                      <CaretRightFilled
                        className={styles.audioPlayButton}
                        style={{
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
                          `flex items-center gap-1`,
                        )}
                      >
                        <div className={`flex-auto`}>
                          {textAudioPlayedDuration}
                        </div>
                        {audioUrl &&
                          isCurrentSentenceActive &&
                          isAudioPlaying &&
                          isAutoplayAudio && (
                            <div
                              className={`text-[#444] underline cursor-pointer`}
                              onClick={handleSkipAudio}
                            >
                              {`Skip`}
                            </div>
                          )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </footer>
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
          </div>
        </motion.div>
      )}
      {isMessageFromUser && (
        <motion.div {...motionPropsDialogueBox}>
          <div
            className={styles.chatBubble}
            style={{ backgroundColor: '#c1def7' }}
          >
            <header data-user={sender}>
              <div className={`flex items-center gap-2`}>
                {icon}
                <span>{senderName}</span>
              </div>
              {audioUrl && (
                <div className={`flex items-center gap-2`}>
                  {/* {isAudioPlaying ? (
                    <PauseOutlined
                      className={styles.audioPauseButton}
                      style={{
                        color: colors.primaryColor600,
                      }}
                      onClick={handleTriggerPauseAudio}
                    />
                  ) : (
                    <CaretRightFilled
                      className={styles.audioPlayButton}
                      style={{
                        color: colors.primaryColor600,
                      }}
                      onClick={handleTriggerPlayAudio}
                    />
                  )}
                  <div className={styles.audioPlayedDuration}>
                    {textAudioPlayedDuration}
                  </div> */}
                  <button
                    className={stylesButton['btn-primary-light']}
                    style={{ width: breakpoints.isMobile ? 150 : 200 }}
                    onClick={handleUserPronounceClick}
                  >
                    <div className={`flex items-center gap-2`}>
                      <VolumeIcon />
                      {isAudioPlaying ? (
                        <div className={`flex-auto`}>
                          <Slider
                            className="userAudioPlayerSlider sm slider"
                            thumbClassName="userAudioPlayerSliderThumb sm"
                            trackClassName="whiteAudioPlayerSliderTrack sm"
                            value={playingProgress}
                            onChange={handleAudioControlCurrentTimeChange}
                            min={0}
                            max={100}
                          />
                        </div>
                      ) : (
                        <div>Pronounce</div>
                      )}
                    </div>
                  </button>
                </div>
              )}
            </header>
            <main>
              <motion.div {...motionPropsDialogueContent}>
                <div className={`flex flex-col gap-2`}>
                  <UserHolder content={message}></UserHolder>
                  {showTranslation && (
                    <UserHolder content={translationText}></UserHolder>
                  )}
                </div>
              </motion.div>
            </main>
            <footer>
              <audio
                ref={refElemUserAudio}
                onLoadedMetadata={handleUserAudioLoadedMetadata}
                onEnded={handleUserAudioEnded}
                onPause={handleUserAudioPause}
                onPlay={handleUserAudioPlay}
                onWaiting={handleUserAudioWaiting}
                onTimeUpdate={handleUserAudioTimeUpdate}
                src={userAudioUrl!}
              ></audio>
              <div>
                {isRecording || isAssessing ? (
                  <Flex
                    className={styles.userRecordingLoader}
                    justify="center"
                    align="center"
                    gap={32}
                  >
                    <div>
                      {isRecording
                        ? 'recording audio'
                        : isAssessing
                          ? 'assessing audio'
                          : null}
                    </div>
                    <div className="dots-loader"></div>
                  </Flex>
                ) : (
                  <div
                    className={`flex flex-col gap-${breakpoints.isMobile ? 3 : 5}`}
                  >
                    {userAudioUrl ? (
                      <div className={styles.audioPlayer}>
                        {isUserAudioPlaying ? (
                          <PauseOutlined
                            className={styles.audioPauseButton}
                            style={{
                              color: colors.primaryColor600,
                            }}
                            onClick={handleTriggerPauseUserAudio}
                          />
                        ) : (
                          <CaretRightFilled
                            className={styles.audioPlayButton}
                            style={{
                              color: colors.primaryColor600,
                            }}
                            onClick={handleTriggerPlayUserAudio}
                          />
                        )}
                        <div className={`flex-auto flex flex-col gap-1`}>
                          <Slider
                            className="userAudioPlayerSlider"
                            thumbClassName="userAudioPlayerSliderThumb"
                            trackClassName="userAudioPlayerSliderTrack"
                            value={userAudioPlayingProgress}
                            onChange={handleUserAudioControlCurrentTimeChange}
                            min={0}
                            max={100}
                          />
                          <div className={styles.audioPlayedDuration}>
                            {textUserAudioPlayedDuration}
                          </div>
                        </div>
                      </div>
                    ) : null}
                    {sentence?.result ? (
                      <SpeakAssessHolder sentenceId={id}></SpeakAssessHolder>
                    ) : null}
                  </div>
                )}
              </div>
            </footer>
          </div>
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
        </motion.div>
      )}
    </>
  )
}

export default ChatBubble
