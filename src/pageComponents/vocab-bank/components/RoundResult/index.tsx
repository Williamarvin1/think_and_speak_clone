import React, { useEffect, useMemo } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import {
  getFeedbackByScore,
  getScoreColor,
  sentenceTranslationOptions,
} from '~/constant/speakExercise'
import { Divider, message, Tag } from 'antd'
import classNames from 'classnames'
import {
  BookFilled,
  CheckCircleFilled,
  ClockCircleFilled,
  LeftOutlined,
} from '@ant-design/icons'
import { capitalize } from 'lodash'
import { useSelector } from 'react-redux'
import { selectVocabBank, vocabBankActions } from '../../slice'
import {
  useCallGetAIFeedbackOnLevel,
  useCallGetListSeriesChapter,
  useCallGetResultOnRound,
} from '~/api/call/studentPlatform/callVocabBankApi'
import AISummary from '../AISummary'
import RoundAnalysis from '../RoundAnalysis'
import useBreakpoints from '~/hooks/useBreakpoints'
import { useDispatch } from 'react-redux'
import { useRouter } from 'next/router'
import { RoutePatterns } from '../../constant'
import PracticeAgainDialog from '../PracticeAgainDialog'

const placeholder = '-'

export interface RoundResultProps {
  onOK: Function
  onReview: Function
  onNext: Function
  afterTryAgain: Function
}

export default function RoundResult(props: RoundResultProps) {
  const { onOK, onReview, onNext, afterTryAgain } = props

  const router = useRouter()
  const dispatch = useDispatch()
  const breakpoints = useBreakpoints()

  const {
    call: callGetAIFeedback,
    isLoading: isLoadingGetAIFeedback,
    data: dataGetAIFeedback,
  } = useCallGetAIFeedbackOnLevel()
  const {
    call: callGetResult,
    isLoading: isLoadingGetResult,
    data: dataGetResult,
  } = useCallGetResultOnRound()
  const {
    call: callGetListSeriesChapter,
    isLoading: isLoadingGetListSeriesChapter,
    data: dataGetListSeriesChapter,
  } = useCallGetListSeriesChapter()

  const {
    practicingLevelId,
    practicingLevel,
    practiceRoundReviewing,
    practiceRoundResult,
  } = useSelector(selectVocabBank)

  const nonI18NKey = sentenceTranslationOptions.find(
    (option) => !option.i18n,
  )?.value

  const feedbackText = `Marvelous! You have completed the 50-word learning journey and earned 48 points.`

  // const summary = `You’re making wonderful progress in your speaking practice! 🌟 Two things really stand out: First, you show great persistence—each time you tried a sentence, your pronunciation and fluency improved a lot. Second, your best attempts were clear and confident, especially in the last recordings where your speech sounded natural and easy to understand. Keep up this positive attitude and hard work! 😊`
  // const suggestion = ``
  const summary = dataGetAIFeedback?.summary?.[nonI18NKey || '']
  const suggestion = dataGetAIFeedback?.suggestion?.[nonI18NKey || '']

  const feedback = getFeedbackByScore(100)
  const scoreColor = getScoreColor(100)

  const timeUnit = `min`
  const timeValueInSeconds = practicingLevel?.timeSpentInMinutes || 0
  const timeValueInMinutes = Math.ceil(timeValueInSeconds / 60)
  // const timeFormatted = `${'number' === typeof timeValue ? timeValue : placeholder}${timeUnit}`
  // const timeFormatted = `${'number' === typeof timeValueInMinutes ? timeValueInMinutes : placeholder}${timeUnit}`
  const timeFormatted =
    timeValueInMinutes > 0 && timeValueInMinutes < 1
      ? `< 1`
      : timeValueInMinutes

  const pointsGained = practicingLevel?.awardPoint
  const wordsCompleted = practicingLevel?.wordCompleted
  const wordsMastered = practicingLevel?.awardPoint

  const nextLevelItem = useMemo(() => {
    if (!practicingLevel) {
      return
    }
    const listSorted = dataGetListSeriesChapter?.records?.toSorted((a, b) => {
      if (a.level > b.level) {
        return 1
      } else if (a.level === b.level) {
        return 0
      } else {
        return -1
      }
    })
    const currentIndex =
      listSorted?.findIndex((item) => practicingLevel?.id === item.id) || -1
    const nextLevelItem = listSorted?.slice(currentIndex + 1).find((item) => {
      const wordsCompleted = item.roundCompleted
      const wordsTotal = item.wordTotal
      const wordsRequired = item.completeRequireWords

      const isCompleted =
        item.isRoundCompleted ||
        (wordsCompleted &&
          ((wordsTotal && wordsCompleted >= wordsTotal) ||
            (wordsRequired && wordsCompleted >= wordsRequired)))

      const isLevelHigher = item.level >= practicingLevel?.level

      return isLevelHigher && !isCompleted
    })
    return nextLevelItem
  }, [dataGetListSeriesChapter, practicingLevel])
  const isNextLevelExist = !!nextLevelItem

  const isLoading = [isLoadingGetAIFeedback, isLoadingGetResult].some(
    (v) => !!v,
  )

  const handleOK = () => {
    onOK?.()
  }

  const handleReview = () => {
    onReview?.()
  }

  const handleTryAgain = () => {
    dispatch(
      vocabBankActions.setLevelPracticeAgainProps({
        open: true,
        dataId: practicingLevel?.id,
        dataObj: practicingLevel,
      }),
    )
  }

  const handleTryAgainSuccess = () => {
    afterTryAgain?.()
  }

  const handleNext = () => {
    if (!nextLevelItem) {
      return
    }
    onNext?.(nextLevelItem?.id)
  }

  useEffect(() => {
    const fetchAIFeedback = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = {
          vocabBankLevelId: practicingLevel?.id as number,
          roundId: practicingLevel?.currentRoundId as number,
        }
        const result = await callGetAIFeedback(reqData)
        console.log('callGetAIFeedback', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
      } catch (err: any) {
        console.log('callGetAIFeedback err', err)
        message.error({
          content: err?.message || `Request failed`,
          key: msgKey,
        })
      }
    }

    const fetchResult = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = {
          roundId: practicingLevel?.currentRoundId,
        }
        const result = await callGetResult(reqData)
        console.log('callGetResult', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        dispatch(
          vocabBankActions.setState({
            practiceRoundResult: data,
          }),
        )
      } catch (err: any) {
        console.log('callGetResult err', err)
        message.error({
          content: err?.message || `Request failed`,
          key: msgKey,
        })
      }
    }

    const fetchLevels = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = {
          isActive: true,
          vocabBankId: practicingLevel?.vocabBankId,
          pageNum: 1,
          pageSize: 10000,
        }
        const result = await callGetListSeriesChapter(reqData)
        console.log('callGetListSeriesChapter', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
      } catch (err: any) {
        console.log('callGetListSeriesChapter err', err)
        message.error({
          content: err?.message || `Request failed`,
          key: msgKey,
        })
      }
    }

    if (practicingLevel?.id) {
      fetchAIFeedback()
      fetchResult()
      fetchLevels()

      return () => {
        dispatch(vocabBankActions.clearPracticeResultState())
      }
    }
  }, [
    callGetAIFeedback,
    callGetResult,
    practicingLevel?.currentRoundId,
    practicingLevel?.vocabBankId,
    practicingLevel?.id,
  ])

  const feedbackSection = (
    <div className={styles.feedbackSection}>
      <div className={styles.layout}>
        <div className={styles.mascotImageWrapper}>{feedback?.carton}</div>
        <div className={styles.primaryTag}>
          <div>{`Mastered:`}</div>
          <div className={classNames(styles.tag)}>⚡{pointsGained}</div>
        </div>
        {/* <div className={styles.feedbackText}>{feedbackText}</div> */}
      </div>
    </div>
  )

  const analysisSection = (
    <div className={styles.analysisSection}>
      <div className={styles.layout}>
        <div className={styles.heading}>
          <div className={styles.title}>{`Learning Progress Overview`}</div>
        </div>
        <Divider className={`m-0 border-[#f0f0f0]`} type="horizontal" />
        <div className={styles.main}>
          <div className={styles.item}>
            <div className={styles.icon}>
              <ClockCircleFilled className={`text-[#3695E5]`} />
            </div>
            <div className={styles.value}>{timeFormatted}</div>
            <div
              className={styles.label}
            >{`Time (${capitalize(timeUnit)})`}</div>
          </div>
          <div className={styles.item}>
            <div className={styles.icon}>
              <BookFilled className={`text-[#31D05B]`} />
            </div>
            <div className={styles.value}>{wordsCompleted}</div>
            <div className={styles.label}>{`Words`}</div>
          </div>
          <div className={styles.item}>
            <div className={styles.icon}>
              <CheckCircleFilled className={`text-[#FFCB51]`} />
            </div>
            <div className={styles.value}>{wordsMastered}</div>
            <div className={styles.label}>{`Mastered`}</div>
          </div>
        </div>
      </div>
    </div>
  )

  const suggestionSection = (
    <div className={styles.suggestionSection}>
      <AISummary
        className={`bg-[#fafefe]`}
        summaryContent={summary || placeholder}
        summaryDefaultOpen={!!summary}
        suggestionContent={suggestion || placeholder}
        suggestionDefaultOpen={!!suggestion}
        isLoading={isLoading}
      />
    </div>
  )

  const performanceSection = (
    <div className={styles.performanceSection}>
      <RoundAnalysis isLoading={isLoading} />
    </div>
  )

  const mainContent = breakpoints.isDesktop ? (
    <>
      <div className={styles.mainLayoutRow}>
        <div className={`flex-none flex`}>{feedbackSection}</div>
        <div className={`flex-auto flex`}>{analysisSection}</div>
      </div>
      <div className={styles.mainLayoutRow}>
        <div className={`flex-none flex`}>{performanceSection}</div>
        <div className={`flex-auto flex`}>{suggestionSection}</div>
      </div>
    </>
  ) : (
    <>
      {feedbackSection}
      {analysisSection}
      {suggestionSection}
      {performanceSection}
    </>
  )

  return (
    <>
      <div className={styles.root}>
        <LoadingOverlay isLoading={false} />
        <div className={styles.container}>
          <div className={styles.layout}>
            <div className={styles.main}>
              <div className={styles.mainLayout}>
                {/* <Divider className={`m-0 bg-[#fff]`} type="horizontal" /> */}
                {/* <div className={styles.improvementSection}>
            <div className={styles.layout}></div>
          </div> */}
                {mainContent}
              </div>
            </div>
            <div className={styles.footer}>
              <div className={styles.footerButtons}>
                <div className={`flex-1`}>
                  <button
                    className={classNames(
                      stylesButton['btn-success-outline'],
                      stylesButton['btn-block'],
                    )}
                    onClick={handleReview}
                  >
                    {`Review Unit`}
                  </button>
                </div>
                <div className={`flex-1`}>
                  <button
                    className={classNames(
                      stylesButton['btn-secondary'],
                      stylesButton['btn-block'],
                    )}
                    onClick={handleTryAgain}
                  >
                    {`Try Again`}
                  </button>
                </div>
                {isNextLevelExist && (
                  <div className={`flex-1`}>
                    <button
                      className={classNames(
                        stylesButton['btn-primary'],
                        stylesButton['btn-block'],
                      )}
                      onClick={handleNext}
                    >
                      {`Next Level`}
                    </button>
                  </div>
                )}
                {/* <div className={`flex-1`}>
                  {isNextLevelExist ? (
                    <button
                      className={classNames(
                        stylesButton['btn-primary'],
                        stylesButton['btn-block'],
                      )}
                      onClick={handleNext}
                    >
                      {`Next Level`}
                    </button>
                  ) : (
                    <button
                      className={classNames(
                        stylesButton['btn-primary'],
                        stylesButton['btn-block'],
                      )}
                      onClick={handleOK}
                    >
                      {`Go Back`}
                    </button>
                  )}
                </div> */}
              </div>
            </div>
          </div>
        </div>
        <div className={styles.goBack} onClick={handleOK}>
          <LeftOutlined className={styles.goBackIcon} />
        </div>
      </div>
      <PracticeAgainDialog afterConfirm={handleTryAgainSuccess} />
    </>
  )
}
