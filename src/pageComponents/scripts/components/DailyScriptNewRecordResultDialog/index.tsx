import React, {
  FC,
  SyntheticEvent,
  useMemo,
  useRef,
  useState,
  useEffect,
  useCallback,
} from 'react'
import { Divider, Flex, message, Modal } from 'antd'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import Image from 'next/image'
import { useSelector } from 'react-redux'
import { useDispatch } from 'react-redux'
import { selectScripts, scriptsAction } from '~/redux/scripts/slice'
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
import useBreakpoints from '~/hooks/useBreakpoints'
import { getScoreColor } from '~/constant/speakExercise'
import classNames from 'classnames'
import AnimatedProgressProvider from '~/components/AnimatedProgressProvider'
import { WORD_COLLECT_SCORE_MAX } from '~/constant/words'
import VolumeIcon from '~/assets/icons/VolumeIcon'
import { useAudio } from 'react-use'
import { useCallGetWordVoice } from '~/api/call/studentPlatform/callWordsApi'
import { getMascotByScore } from '~/pageComponents/assessment/utils'
import ModuleSwitch from '../../../script-detail/ModuleSwitch'
import {
  scriptPracticeReviewTabs,
  scriptPracticeReviewTabsOptions,
} from '~/pageComponents/personalize-script/constants'

export const getWordClassNameByScore = (score: number) => {
  const assessStyles = [
    { style: styles.wordBlue, min: 91, max: 100 },
    { style: styles.wordGreen, min: 71, max: 90 },
    { style: styles.wordYellow, min: 61, max: 70 },
    { style: styles.wordOrange, min: 51, max: 60 },
    { style: styles.wordRed, min: 1, max: 50 },
    { style: styles.wordGray, min: 0, max: 0 },
  ]
  return assessStyles.find(
    ({ min, max }) => Math.floor(score) >= min && Math.floor(score) <= max,
  )?.style
}

export const PracticeFeedback = ({ score }: { score?: number }) => {
  if ('number' !== typeof score) {
    return null
  }
  const scoreInt = Math.floor(score)
  if (91 <= scoreInt && scoreInt <= 100) {
    return (
      <>
        <div>Congratulations!</div>
        <div>You got a High Score!</div>
      </>
    )
  }
  if (71 <= scoreInt && scoreInt <= 90) {
    return <div>Great Job!</div>
  }
  if (61 <= scoreInt && scoreInt <= 70) {
    return <div>Nice Try!</div>
  }
  if (51 <= scoreInt && scoreInt <= 60) {
    return <div>Satisfactory!</div>
  }
  if (31 <= scoreInt && scoreInt <= 50) {
    return (
      <>
        <div>Good Try!</div>
        <div>You can do better!</div>
      </>
    )
  }
  if (1 <= scoreInt && scoreInt <= 30) {
    return (
      <>
        <div>Good effort!</div>
        <div>Try again!</div>
      </>
    )
  }
  if (0 === scoreInt) {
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
  const dispatch = useDispatch()
  const {
    scriptDailyNewRecordResultDialog,
    scriptDailyNewPracticeResult: dataObj,
    scriptDaily,
  } = useSelector(selectScripts)
  const { open } = scriptDailyNewRecordResultDialog

  const breakpoints = useBreakpoints()

  const { call: callGetWordVoice, isLoading: isLoadingGetWordVoice } =
    useCallGetWordVoice()

  const practiceRecords = scriptDaily?.practices
  const lastPractice = useMemo(() => {
    const practiceRecordsSorted = practiceRecords?.toSorted(
      (a, b) =>
        parse(
          b.practiceTime ?? '',
          `yyyy-MM-dd'T'HH:mm:ss`,
          new Date(),
        ).getTime() -
        parse(
          a.practiceTime ?? '',
          `yyyy-MM-dd'T'HH:mm:ss`,
          new Date(),
        ).getTime(),
    )
    return practiceRecordsSorted?.[0]
  }, [practiceRecords])
  const lastScore = lastPractice?.score
  // const bestScore = scriptDetailInfo?.bestScore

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

  const mascot = getMascotByScore(dataObj?.score ?? 0)

  const [activeTab, setActiveTab] = useState<string>(
    scriptPracticeReviewTabs.Details.value,
  )

  const refIsWordAutoPlayed = useRef(false)
  const [activeWord, setActiveWord] = useState<string | null>(null)
  const [wordAudioUrl, setWordAudioUrl] = useState('')
  const [audio, state, controls, ref] = useAudio({
    src: wordAudioUrl,
    autoPlay: true,
  })

  const [wordAudioDict, setWordAudioDict] = useState<Record<string, string>>({})

  const handleWordAudio = useCallback(
    (word: string) => {
      console.log('handleWordAudio', word)
      if (!activeWord) {
        setActiveWord(word)
        return
      }
      if (activeWord === word) {
        if (state.playing) {
          controls.pause()
          controls.seek(0)
        } else {
          controls.play()
        }
        return
      }

      setActiveWord(word)
      if (state.playing) {
        controls.pause()
      }
    },
    [activeWord, controls, state.playing],
  )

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

  const assessmentWords = useMemo(() => {
    const assessmentWords = dataObj?.result?.NBest[0]?.Words?.map(
      (item, index) => {
        const { Word: word, PronunciationAssessment } = item ?? {}
        const score = PronunciationAssessment.AccuracyScore
        return (
          <div
            key={index}
            className={getWordClassNameByScore(score)}
            data-score={score}
          >
            <span className={``}>{score}</span>
            {/* <span className={``}>{Word}</span> */}
            <span className={styles.tag}>
              <div className={styles.layout}>
                <div>{word}</div>
                {word && score <= WORD_COLLECT_SCORE_MAX && (
                  <div
                    className={styles.playButton}
                    onClick={() => handleWordAudio(word)}
                  >
                    <VolumeIcon className={styles.icon} />
                  </div>
                )}
              </div>
            </span>
          </div>
        )
      },
    )

    return assessmentWords
  }, [dataObj?.result, handleWordAudio])

  const wrongWords = useMemo(() => {
    const wrongWords =
      dataObj?.result?.NBest[0]?.Words?.filter((item: any, index: number) => {
        return (
          item.PronunciationAssessment.AccuracyScore <= WORD_COLLECT_SCORE_MAX
        )
      }) ?? []
    return wrongWords
  }, [dataObj?.result])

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
    dispatch(scriptsAction.setScriptDailyNewRecordResultDialog({ open: false }))
    dispatch(
      scriptsAction.setState({
        refreshScriptDaily: true,
      }),
    )
  }

  useEffect(() => {
    if (open) {
      setActiveWord(null)
      setWordAudioUrl('')
      refIsWordAutoPlayed.current = false
      setWordAudioDict({})
      setActiveTab(scriptPracticeReviewTabs.Details.value)
    }
  }, [open])

  // Fetch word audio url
  useEffect(() => {
    const fetchWordAudio = async () => {
      try {
        const reqData = { word: activeWord as string }
        const result = await callGetWordVoice(reqData)
        console.log('call', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        setWordAudioUrl(data)
        refIsWordAutoPlayed.current = false
        setWordAudioDict((prev) => ({ ...prev, [activeWord as string]: data }))
      } catch (err: any) {
        console.log(`fetchWordAudio err`, err)
        message.error(err?.message || 'Request failed')
      }
    }

    if (!activeWord) {
      setWordAudioUrl('')
      return
    }
    if (wordAudioDict[activeWord as string]) {
      setWordAudioUrl(wordAudioDict[activeWord as string])
      return
    }
    fetchWordAudio()
  }, [activeWord, callGetWordVoice, wordAudioDict])

  // Autoplay word audio on fetching word audio url done
  useEffect(() => {
    if (activeWord && wordAudioUrl && !refIsWordAutoPlayed.current) {
      controls.play()
      refIsWordAutoPlayed.current = true
    }
  }, [activeWord, wordAudioUrl, controls])

  // Display word audio playing state
  useEffect(() => {
    const msgKey = 'playingWordAudio'
    // if (isLoading) {
    //   message.loading({
    //     key: msgKey,
    //     content: `Loading word pronunciation`,
    //     duration: 0,
    //   })
    //   return
    // }
    if (state.playing) {
      message.info({
        key: msgKey,
        icon: (
          <VolumeIcon className="*:*:fill-[#1890ff] w-[16px] h-[16px] mr-1" />
        ),
        content: 'Playing word pronunciation',
        duration: 0,
      })
    } else {
      message.destroy(msgKey)
    }
    return () => {
      message.destroy(msgKey)
    }
  }, [state.playing])

  useEffect(() => {
    const msgKey = 'loadingWordAudio'
    if (isLoadingGetWordVoice) {
      message.loading({
        key: msgKey,
        content: `Loading word pronunciation`,
        duration: 0,
      })
    } else {
      message.destroy(msgKey)
    }

    return () => {
      message.destroy(msgKey)
    }
  }, [isLoadingGetWordVoice])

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
        <div
          className={`h-full flex flex-col ${breakpoints.isMobile ? 'gap-5' : 'gap-10'}`}
        >
          <div className={`flex justify-center`}>
            <ModuleSwitch
              className={classNames(
                breakpoints.isMobile ? 'w-full *:w-full' : '',
              )}
              options={scriptPracticeReviewTabsOptions}
              value={activeTab}
              onChange={setActiveTab}
            />
          </div>
          {activeTab === scriptPracticeReviewTabs.Details.value && (
            <div className={styles.mainLayout}>
              <div className={styles.scoreContainer}>
                <div
                  className={`flex flex-col ${breakpoints.isMobile ? 'gap-5' : 'gap-10'}`}
                >
                  <Flex vertical={true} gap={24}>
                    <div className={styles.title}>
                      <PracticeFeedback score={dataObj?.score} />
                    </div>
                    <motion.div
                      className={`flex justify-center items-center ${!breakpoints.isDesktop ? `flex-wrap` : ''}`}
                      {...motionPropsProgressBarContainer}
                    >
                      {mascot?.img && (
                        <div className={styles.mascotImageWrapper}>
                          <Image src={mascot?.img} alt="" />
                        </div>
                      )}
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
                    {lastPractice && (
                      <Flex justify="center" align="center" gap={6}>
                        <div style={{ width: 20, height: 20 }}>
                          <ScoreIcon />
                        </div>
                        <div>Last Score: {lastScore}/100</div>
                      </Flex>
                    )}
                  </Flex>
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
                          <div
                            className={classNames(
                              styles.audioPlayedDuration,
                              `flex justify-between items-center`,
                            )}
                          >
                            <div>{textAudioPlayedDuration}</div>
                            <div>{textAudioDuration}</div>
                          </div>
                        </Flex>
                      </Flex>
                    )}
                  </div>
                </div>
              </div>
              <Divider
                className={styles.mainLayoutSeparator}
                type={breakpoints.isMobile ? 'horizontal' : 'vertical'}
              />
              <div className={styles.paragraphContainer}>
                <div
                  className={`max-h-full overflow-y-auto py-3 ${styles.paragraphHolder}`}
                >
                  {assessmentWords}
                </div>
              </div>
            </div>
          )}
          {activeTab === scriptPracticeReviewTabs.Words.value && (
            <div
              className={`flex-auto rounded-[12px] bg-[#FAFAFA] px-8 py-10 overflow-hidden flex flex-col gap-6`}
            >
              <div
                className={`flex-none`}
              >{`Total ${wrongWords.length} words`}</div>
              <div
                className={`flex-auto overflow-auto flex flex-col gap-3 p-3`}
              >
                {wrongWords.map((word: any, index: number) => {
                  return (
                    <React.Fragment key={index}>
                      <div
                        className={`flex justify-between items-center px-6 py-1 rounded-[24px] transition-all hover:bg-[#AFDAF9]`}
                      >
                        <div className={`font-semibold`}>{word.Word}</div>
                        <div
                          className={`cursor-pointer *:*:*:fill-[#1890ff]`}
                          onClick={() => handleWordAudio(word.Word)}
                        >
                          <VolumeIcon className={``} />
                        </div>
                      </div>
                    </React.Fragment>
                  )
                })}
              </div>
            </div>
          )}
          <div className={`flex justify-center`}>
            <button
              className={stylesButton['btn-primary']}
              style={{ width: '240px' }}
              onClick={handleBtnCloseClick}
            >
              {'Close'}
            </button>
          </div>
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
      {audio}
    </Modal>
  )
}

export default NewRecordResultDialog
