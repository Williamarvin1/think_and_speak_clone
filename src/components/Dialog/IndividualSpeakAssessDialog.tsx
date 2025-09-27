import React, {
  FC,
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from 'react'
import { Divider, Flex, message, Modal, Progress } from 'antd'
import { CloseOutlined } from '@ant-design/icons'
import styles from './IndividualSpeakAssessDialog.module.scss'
import { useSelector } from 'react-redux'
import { useDispatch } from 'react-redux'
import { exerciseAction, selectExercise } from '~/redux/exercise/slice'
import { motion } from 'motion/react'
import { easeQuadInOut } from 'd3-ease'
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'
import useBreakpoints from '~/hooks/useBreakpoints'
import { getFeedbackByScore, getScoreColor } from '~/constant/speakExercise'
import VolumeIcon from '~/assets/icons/VolumeIcon'
import classNames from 'classnames'
import { useAudio } from 'react-use'
import { AzureWord } from '~/redux/exercise/types'
import { useCallGetWordVoice } from '~/api/call/speakExercise/callSpeakExerciseApi'
import { WORD_COLLECT_SCORE_MAX } from '~/constant/words'
import AnimatedProgressProvider from '../AnimatedProgressProvider'

const getAssessClassNameByScore = (score: number) => {
  const assessStyles = [
    { style: styles.assessBlue, min: 91, max: 100 },
    { style: styles.assessGreen, min: 71, max: 90 },
    { style: styles.assessYellow, min: 61, max: 70 },
    { style: styles.assessOrange, min: 51, max: 60 },
    { style: styles.assessRed, min: 0, max: 50 },
  ]
  return assessStyles.find(
    ({ min, max }) => Math.floor(score) >= min && Math.floor(score) <= max,
  )?.style
}

export const getWordClassNameByScore = (score: number) => {
  const assessStyles = [
    {
      style: classNames(styles.wordAssess, styles.wordBlue),
      min: 91,
      max: 100,
    },
    {
      style: classNames(styles.wordAssess, styles.wordGreen),
      min: 71,
      max: 90,
    },
    {
      style: classNames(styles.wordAssess, styles.wordYellow),
      min: 61,
      max: 70,
    },
    {
      style: classNames(styles.wordAssess, styles.wordOrange),
      min: 51,
      max: 60,
    },
    { style: classNames(styles.wordAssess, styles.wordRed), min: 1, max: 50 },
    { style: classNames(styles.wordAssess, styles.wordGray), min: 0, max: 0 },
  ]
  return assessStyles.find(
    ({ min, max }) => Math.floor(score) >= min && Math.floor(score) <= max,
  )?.style
}

interface IndividualSpeakAssessDialogProps {}

const IndividualSpeakAssessDialog: FC<
  IndividualSpeakAssessDialogProps
> = ({}) => {
  const dispatch = useDispatch()

  const breakpoints = useBreakpoints()
  const styleViewport = breakpoints.isMobile
    ? 'mobile'
    : breakpoints.isTablet
      ? 'tablet'
      : ''

  const { call, isLoading } = useCallGetWordVoice()

  const { open, sentence } =
    useSelector(selectExercise).individualSpeakAssessDialog

  const refIsWordAutoPlayed = useRef(false)
  const [activeWord, setActiveWord] = useState<AzureWord | null>(null)
  const [wordAudioUrl, setWordAudioUrl] = useState('')
  const [audio, state, controls, ref] = useAudio({
    src: wordAudioUrl,
    autoPlay: true,
  })

  const handleModalCancel = () => {
    dispatch(exerciseAction.toggleIndividualSpeakAssessDialog(false))
  }

  const handleWordAudio = useCallback(
    (item: AzureWord) => {
      console.log('handleWordAudio', item)
      if (!activeWord) {
        setActiveWord(item)
        return
      }
      if (activeWord.wordAudioUrl === item.wordAudioUrl) {
        if (state.playing) {
          controls.pause()
          controls.seek(0)
        } else {
          controls.play()
        }
        return
      }

      setActiveWord(item)
      if (state.playing) {
        controls.pause()
      }
    },
    [activeWord, controls, state.playing],
  )

  const {
    score,
    pronScore,
    fluencyScore,
    prosodyScore,
    accuracyScore,
    completenessScore,
    assessmentWords,
  } = useMemo(() => {
    let assessmentResult = sentence?.result
    // console.log('assessmentResult', assessmentResult)
    // let score = assessmentResult?.score
    let score =
      assessmentResult?.nbest?.[0]?.pronunciationAssessment?.pronScore || 0
    let pronScore =
      assessmentResult?.nbest?.[0]?.pronunciationAssessment?.pronScore || 0
    let fluencyScore =
      assessmentResult?.nbest?.[0]?.pronunciationAssessment?.fluencyScore || 0
    let prosodyScore =
      assessmentResult?.nbest?.[0]?.pronunciationAssessment?.prosodyScore || 0
    let accuracyScore =
      assessmentResult?.nbest?.[0]?.pronunciationAssessment?.accuracyScore || 0
    let completenessScore =
      assessmentResult?.nbest?.[0]?.pronunciationAssessment
        ?.completenessScore || 0
    let assessmentWords = assessmentResult?.nbest[0]?.words?.map(
      (item, index) => {
        const { word, pronunciationAssessment, wordAudioUrl } = item
        const score = pronunciationAssessment.accuracyScore
        return (
          <div
            key={index}
            className={getWordClassNameByScore(score)}
            data-score={score}
          >
            <span className={``}>{score}</span>
            <span className={styles.tag}>
              <div className={styles.layout}>
                <div>{word}</div>
                {wordAudioUrl && score <= WORD_COLLECT_SCORE_MAX && (
                  <div
                    className={styles.playButton}
                    onClick={() => handleWordAudio(item)}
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
    return {
      score,
      pronScore,
      fluencyScore,
      prosodyScore,
      accuracyScore,
      completenessScore,
      assessmentWords,
    }
  }, [handleWordAudio, sentence?.result])

  // Fetch word audio url
  useEffect(() => {
    const fetchWordAudio = async () => {
      try {
        const reqData = { word: activeWord?.word }
        const result = await call(reqData)
        console.log('call', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        setWordAudioUrl(data)
        refIsWordAutoPlayed.current = false
      } catch (err: any) {
        console.log(`fetchWordAudio err`, err)
        message.error(err?.message || 'Request failed')
      }
    }

    if (!activeWord?.word) {
      setWordAudioUrl('')
      return
    }
    fetchWordAudio()
  }, [activeWord?.word, call])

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

  const scoreColor = getScoreColor(score)

  const feedback = getFeedbackByScore(score)

  const motionPropsMascotImageContainer = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay: 0 },
  }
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
  const motionPropsScoreFluency = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay: 0 },
  }
  const motionPropsScoreAccuracy = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay: 0.6 },
  }
  const motionPropsScoreCompleteness = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay: 1.2 },
  }
  const motionPropsScorePron = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay: 1.8 },
  }
  // const motionPropsScoreProsody = {
  //   initial: { opacity: 0, y: 60 },
  //   animate: { opacity: 1, y: 0 },
  //   transition: { duration: 0.6, delay: 2.4 },
  // }
  const motionPropsScoreProsody = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay: 1.8 },
  }
  const motionPropsDivider = {
    initial: { width: 0 },
    animate: { width: '100%' },
    // transition: { duration: 0.6, delay: 1.8 },
    transition: { duration: 0.6, delay: 2.4 },
  }
  const motionPropsWords = {
    initial: { opacity: 0, x: -40 },
    animate: { opacity: 1, x: 0 },
    // transition: { duration: 1.2, delay: 1.8 },
    transition: { duration: 0.6, delay: 2.4 },
  }

  const percent = score
  // const [percent, setPercent] = useState(0)
  // useEffect(() => {
  //   let interval
  //   const timeout = setTimeout(() => {
  //     interval = setInterval(() => {
  //       setPercent((prevPercent) => {
  //         if (prevPercent >= score || prevPercent >= 100) {
  //           clearInterval(interval)
  //           return prevPercent
  //         }
  //         return prevPercent + 1
  //       })
  //     }, 20)
  //   }, 1000)
  //   return () => {
  //     clearTimeout(timeout)
  //     clearInterval(interval)
  //   }
  // }, [score])

  return (
    <Modal
      className={`${styles.individualSpeakAssessDialog} ${styleViewport}`}
      open={open}
      centered={true}
      closable={true}
      closeIcon={<CloseOutlined style={{ color: '#222222' }}></CloseOutlined>}
      keyboard={false}
      mask={true}
      footer={null}
      title={null}
      // width={breakpoints.isMobile ? '100%' : '791px'}
      destroyOnClose={true}
      onCancel={handleModalCancel}
    >
      <div className={styles.individualSpeakAssessDialogBody}>
        <Flex vertical={true} gap={24}>
          <Flex
            justify="center"
            align="center"
            gap={breakpoints.isMobile ? 24 : 40}
          >
            <motion.div
              className={styles.mascotImageWrapper}
              {...motionPropsMascotImageContainer}
            >
              {feedback?.carton}
            </motion.div>
            <motion.div
              {...motionPropsProgressBarContainer}
              style={{ display: 'flex', justifyContent: 'center' }}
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
                        strokeWidth={breakpoints.isMobile ? 8 : 12}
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
          </Flex>
          <div className={styles.assessmentHolder}>
            <div>
              <motion.div
                {...motionPropsScoreFluency}
                className={getAssessClassNameByScore(fluencyScore!)}
                data-score={fluencyScore}
              >
                <span>{fluencyScore}</span>
                <span>Fluency</span>
              </motion.div>
              <motion.div
                {...motionPropsScoreAccuracy}
                className={getAssessClassNameByScore(accuracyScore!)}
                data-score={accuracyScore}
              >
                <span>{accuracyScore}</span>
                <span>Accuracy</span>
              </motion.div>
              <motion.div
                {...motionPropsScoreCompleteness}
                className={getAssessClassNameByScore(completenessScore!)}
                data-score={completenessScore}
              >
                <span>{completenessScore}</span>
                <span>Completeness</span>
              </motion.div>
              {/* <motion.div
                {...motionPropsScorePron}
                className={getAssessClassNameByScore(pronScore!)}
                data-score={pronScore}
              >
                <span>{pronScore}</span>
                <span>Pron</span>
              </motion.div> */}
              <motion.div
                {...motionPropsScoreProsody}
                className={getAssessClassNameByScore(prosodyScore!)}
                data-score={prosodyScore}
              >
                <span>{prosodyScore}</span>
                <span>Intonation</span>
              </motion.div>
            </div>
          </div>
        </Flex>
        <motion.div {...motionPropsDivider}>
          <Divider />
        </motion.div>
        <div className={styles.paragraphHolder}>
          <motion.div {...motionPropsWords}>{assessmentWords}</motion.div>
        </div>
      </div>
      {audio}
    </Modal>
  )
}

export default IndividualSpeakAssessDialog
