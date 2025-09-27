import { useEffect, useRef, useState } from 'react'
import styles from './LessonResult.module.scss'
import { CompleteIcon } from '~/assets/icons/CompleteIcon'
import { motion, useAnimate } from 'motion/react'
import { GameCoinIcon } from '~/assets/icons/GameCoinIcon'
import { StarIcon } from '~/assets/icons/StarIcon'
import { StarDarkIcon } from '~/assets/icons/StarDarkIcon'
import { Flex, Grid, Row } from 'antd'
import { AppState } from '~/redux/store'
import { useSelector } from 'react-redux'
import useBreakpoints from '~/hooks/useBreakpoints'
import {
  exerciseAction,
  selectExercise,
  selectLessonContent,
} from '~/redux/exercise/slice'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import {
  getFeedbackByScore,
  getScoreColor,
  sentenceTranslationOptions,
} from '~/constant/speakExercise'
import { CaretUpFilled } from '@ant-design/icons'
import classNames from 'classnames'
import AISummary from './AISummary'

const placeholder = '-'

const nonI18NOption = sentenceTranslationOptions.filter(
  (option) => !option.i18n,
)?.[0]
const originalLanguage = nonI18NOption?.value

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

const transitionDurationSec = 0.6

const LessonResult = () => {
  const breakpoints = useBreakpoints()

  const { isAssessingLessonResult } = useSelector(selectExercise)

  const lessonContent = useSelector(selectLessonContent)
  const result = lessonContent?.result

  const isSummaryExist = result?.summary || result?.suggestion
  const summaryText = originalLanguage
    ? result?.summary?.[originalLanguage]
    : null
  const summaryTranslatedText = lessonContent?.userDTO?.locale
    ? result?.summary?.[lessonContent?.userDTO?.locale]
    : null
  const suggestionText = originalLanguage
    ? result?.suggestion?.[originalLanguage]
    : null
  const suggestionTranslatedText = lessonContent?.userDTO?.locale
    ? result?.suggestion?.[lessonContent?.userDTO?.locale]
    : null

  // const score = result?.score
  const score = result?.pronScore || 0

  const fluencyScore = result?.fluencyScore || 0
  const accuracyScore = result?.accuracyScore || 0
  const completenessScore = result?.completenessScore || 0
  const pronScore = result?.pronScore || 0
  const prosodyScore = result?.prosodyScore || 0
  const missingWords = result?.missingWord
  const wordToImprove = result?.wordToImprove
  const improveWords = result?.improveWords

  const scoreColor = getScoreColor(score)

  // const refNodeCompleteIcon = useRef()
  // const refNodeScoreOverall = useRef()
  // const refNodeRatingStar1 = useRef()
  // const refNodeRatingStar2 = useRef()
  // const refNodeRatingStar3 = useRef()
  // const refNodeScoreFluency = useRef()
  // const refNodeScoreAccuracy = useRef()
  // const refNodeScoreCompleteness = useRef()
  // const refNodeScorePron = useRef()
  // const refNodeScoreProsody = useRef()
  // const refNodeWordsMissing = useRef()
  // const refNodeWordsToImprove = useRef()
  // const refNodeGamePoints = useRef()

  const [refNodeCompleteIcon, animateCompleteIcon] = useAnimate()
  const [refNodeScoreOverall, animateScoreOverall] = useAnimate()
  const [refNodeRatingStar1, animateRatingStar1] = useAnimate()
  const [refNodeRatingStar2, animateRatingStar2] = useAnimate()
  const [refNodeRatingStar3, animateRatingStar3] = useAnimate()
  const [refNodeScoreFluency, animateScoreFluency] = useAnimate()
  const [refNodeScoreAccuracy, animateScoreAccuracy] = useAnimate()
  const [refNodeScoreCompleteness, animateScoreCompleteness] = useAnimate()
  const [refNodeScorePron, animateScorePron] = useAnimate()
  const [refNodeScoreProsody, animateScoreProsody] = useAnimate()
  const [refNodeWordsMissing, animateWordsMissing] = useAnimate()
  const [refNodeWordsToImprove, animateWordsToImprove] = useAnimate()
  const [refNodeGamePoints, animateGamePoints] = useAnimate()

  const [animationEndOverallScore, setAnimationEndOverallScore] =
    useState(false)
  const [animationEndStarIcon1, setAnimationEndStarIcon1] = useState(false)
  const [animationEndStarIcon2, setAnimationEndStarIcon2] = useState(false)
  const [animationEndStarIcon3, setAnimationEndStarIcon3] = useState(false)

  const handleAnimationCompleteOverallScore = () => {
    setAnimationEndOverallScore(true)
  }
  const handleAnimationCompleteStarIcon1 = () => {
    setAnimationEndStarIcon1(true)
  }
  const handleAnimationCompleteStarIcon2 = () => {
    setAnimationEndStarIcon2(true)
  }
  const handleAnimationCompleteStarIcon3 = () => {
    setAnimationEndStarIcon3(true)
  }

  const motionPropsMascotImageContainer = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: transitionDurationSec, delay: 0 },
  }
  const motionPropsCompleteIcon = {
    initial: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1 },
    transition: {
      duration: transitionDurationSec,
      delay:
        motionPropsMascotImageContainer.transition.delay +
        motionPropsMascotImageContainer.transition.duration,
    },
  }
  const motionPropsFeedbackText = {
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: transitionDurationSec,
      delay:
        motionPropsCompleteIcon.transition.delay +
        motionPropsCompleteIcon.transition.duration,
    },
  }
  const motionPropsOverallScore = {
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: transitionDurationSec,
      delay:
        motionPropsFeedbackText.transition.delay +
        motionPropsFeedbackText.transition.duration,
    },
  }
  const motionPropsStarIcon1 = {
    initial: { opacity: 0, x: 40 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: transitionDurationSec, delay: 0 },
  }
  const motionPropsStarIcon2 = {
    initial: { opacity: 0, x: 40 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: transitionDurationSec, delay: 0 },
  }
  const motionPropsStarIcon3 = {
    initial: { opacity: 0, x: 40 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: transitionDurationSec, delay: 0 },
  }
  const motionPropsScoreFluency = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: transitionDurationSec,
      delay:
        motionPropsOverallScore.transition.delay +
        motionPropsOverallScore.transition.duration,
    },
  }
  const motionPropsScoreAccuracy = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: transitionDurationSec,
      delay:
        motionPropsScoreFluency.transition.delay +
        motionPropsScoreFluency.transition.duration,
    },
  }
  const motionPropsScoreCompleteness = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: transitionDurationSec,
      delay:
        motionPropsScoreAccuracy.transition.delay +
        motionPropsScoreAccuracy.transition.duration,
    },
  }
  const motionPropsScorePron = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: transitionDurationSec,
      delay:
        motionPropsScoreCompleteness.transition.delay +
        motionPropsScoreCompleteness.transition.duration,
    },
  }
  const motionPropsScoreProsody = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: transitionDurationSec,
      delay:
        motionPropsScoreCompleteness.transition.delay +
        motionPropsScoreCompleteness.transition.duration,
    },
  }
  const motionPropsWordsMissing = {
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: transitionDurationSec,
      delay:
        motionPropsScoreProsody.transition.delay +
        motionPropsScoreProsody.transition.duration,
    },
  }
  const motionPropsWordsToImprove = {
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: transitionDurationSec,
      delay:
        motionPropsWordsMissing.transition.delay +
        motionPropsWordsMissing.transition.duration,
    },
  }
  const motionPropsGamePoint = {
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: transitionDurationSec,
      delay:
        motionPropsWordsToImprove.transition.delay +
        motionPropsWordsToImprove.transition.duration,
    },
  }
  const motionPropsSummary = {
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: transitionDurationSec,
      delay:
        motionPropsWordsMissing.transition.delay +
        motionPropsWordsMissing.transition.duration,
    },
  }

  useEffect(() => {
    if (!result) {
      return
    }
    // TODO: control animation
  }, [result])

  const feedback = getFeedbackByScore(score)

  return (
    <div className={styles.lessonResultContainer}>
      <LoadingOverlay isLoading={isAssessingLessonResult} />
      {!isAssessingLessonResult && (
        <div className={styles.lessonResult}>
          <div className={styles.scoreSection}>
            <Flex
              justify="center"
              align="center"
              gap={breakpoints.isMobile ? 16 : 20}
            >
              <motion.div
                className={styles.mascotImageWrapper}
                {...motionPropsMascotImageContainer}
              >
                {feedback?.carton}
              </motion.div>
              <motion.div {...motionPropsCompleteIcon}>
                <Flex justify="center">
                  <div className={styles.completeIconWrapper}>
                    <CompleteIcon />
                  </div>
                </Flex>
              </motion.div>
            </Flex>
            <motion.div {...motionPropsFeedbackText}>
              <div className={styles.feedbackText}>{feedback?.text}</div>
            </motion.div>
            <motion.div
              {...motionPropsOverallScore}
              onAnimationComplete={handleAnimationCompleteOverallScore}
            >
              <Flex justify="center" gap={breakpoints.isMobile ? 16 : 40}>
                <Flex
                  className={styles.overallScoreTextWrapper}
                  align="center"
                  gap={10}
                >
                  <div>Overall Score:</div>
                  <div
                    className={styles.overallScoreValue}
                    style={{ color: scoreColor }}
                  >
                    {score}
                  </div>
                </Flex>
                <Flex>
                  {animationEndOverallScore && (
                    <motion.div
                      className={styles.starIconAnimationWrapper}
                      {...motionPropsStarIcon1}
                      onAnimationComplete={handleAnimationCompleteStarIcon1}
                    >
                      <div className={styles.starIconWrapper}>
                        <StarIcon />
                      </div>
                    </motion.div>
                  )}
                  {animationEndStarIcon1 && (
                    <motion.div
                      className={styles.starIconAnimationWrapper}
                      {...motionPropsStarIcon2}
                      onAnimationComplete={handleAnimationCompleteStarIcon2}
                    >
                      <div className={styles.starIconWrapper}>
                        {(score as number) >= 40 ? (
                          <StarIcon></StarIcon>
                        ) : (
                          <StarDarkIcon></StarDarkIcon>
                        )}
                      </div>
                    </motion.div>
                  )}
                  {animationEndStarIcon2 && (
                    <motion.div
                      className={styles.starIconAnimationWrapper}
                      {...motionPropsStarIcon3}
                      onAnimationComplete={handleAnimationCompleteStarIcon3}
                    >
                      <div className={styles.starIconWrapper}>
                        {(score as number) >= 80 ? (
                          <StarIcon></StarIcon>
                        ) : (
                          <StarDarkIcon></StarDarkIcon>
                        )}
                      </div>
                    </motion.div>
                  )}
                </Flex>
              </Flex>
            </motion.div>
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
          </div>
          <div className={styles.wordSection}>
            <motion.div {...motionPropsWordsMissing}>
              <Flex
                className={styles.wordsMissingWrapper}
                justify="space-between"
                align="center"
              >
                <div>{'Missing Words'}</div>
                <div>{missingWords}</div>
              </Flex>
            </motion.div>
            <motion.div {...motionPropsWordsToImprove}>
              <Flex vertical={true} gap={breakpoints.isMobile ? 8 : 16}>
                <Flex
                  className={styles.wordsToImprovedWrapper}
                  justify="space-between"
                  align="center"
                >
                  <div>{'Words to Improve'}</div>
                  <div>{wordToImprove}</div>
                </Flex>
                <Flex gap={breakpoints.isMobile ? 6 : 12} wrap={true}>
                  {Array.isArray(improveWords)
                    ? improveWords.map((word, index) => {
                        return (
                          <div key={index} className={styles.word}>
                            {word}
                          </div>
                        )
                      })
                    : null}
                </Flex>
              </Flex>
            </motion.div>
          </div>
          <div className={`${styles.gameSection} hidden`}>
            <motion.div
              {...motionPropsGamePoint}
              className={`flex justify-between items-center ${styles.gamePointContainer}`}
            >
              <div>{'Game Points'}</div>
              <div className={`flex justify-center items-center gap-2`}>
                <GameCoinIcon />
                <div>{`${20} Points`}</div>
              </div>
            </motion.div>
          </div>
          <div
            className={classNames({
              hidden: !isSummaryExist,
            })}
          >
            <motion.div {...motionPropsSummary}>
              <AISummary
                summaryContent={summaryText || placeholder}
                suggestionContent={suggestionText || placeholder}
                summaryDefaultOpen={true}
                suggestionDefaultOpen={true}
              />
            </motion.div>
          </div>
        </div>
      )}
    </div>
  )
}

export default LessonResult
