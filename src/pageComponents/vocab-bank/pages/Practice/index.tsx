import React, { useCallback, useEffect, useRef, useState } from 'react'
import styles from './index.module.scss'
import PracticeProgress from '../../components/PracticeProgress'
// const WordPractice = dynamic(
//   async () => import('../../components/WordPractice'),
//   { ssr: false },
// )
const WordPractice = dynamic(
  async () => import('../../components/WordPracticeWithOriginalRecorder'),
  { ssr: false },
)
import dynamic from 'next/dynamic'
// const SentencePickingPractice = dynamic(
//   async () => import('../../components/SentencePickingPractice'),
//   { ssr: false },
// )
const SentencePickingPractice = dynamic(
  async () =>
    import('../../components/SentencePickingPracticeWithOriginalRecorder'),
  { ssr: false },
)
import {
  RoutePatterns,
  SentencePickingPractices,
  Tasks,
  TaskStatus,
} from '../../constant'
const SpellingPractice = dynamic(
  async () => import('../../components/SpellingPractice'),
  { ssr: false },
)
import Image from 'next/image'
import imgBg from '~/assets/images/student-platform-bg-4.png'
import {
  GetItemChapterResponse,
  useCallCalculateWordScore,
  useCallGetItemChapter,
  useCallGetNewWord,
  useCallGetTaskPracticeResult,
  useCallGetWordTaskState,
  useCallSkipWord,
} from '~/api/call/studentPlatform/callVocabBankApi'
import { useDispatch } from 'react-redux'
import { useSelector } from 'react-redux'
import {
  selectIsWordDictationTaskDone,
  selectIsWordPronunciationTaskDone,
  selectIsWordSpelling1TaskDone,
  selectIsWordSpelling2TaskDone,
  selectIsWordUsageTaskDone,
  selectVocabBank,
  vocabBankActions,
} from '../../slice'
import { message, Modal, notification } from 'antd'
import { useRouter } from 'next/router'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import WordScorePanel from '../../components/WordScorePanel'
import RoundResult from '../../components/RoundResult'
import { useSelectPracticingWordLatestPractice } from '../../utils'
import WordListPage from '../WordList'
import { useLatest } from 'react-use'
import { isSupportSpeechRecognition } from '~/utils/recognitionUtils'
import PageLayout from '~/components/StudentLayout/PageLayout'

export const title = 'Practice'

export interface PracticePageProps {
  categoryId: string | number
  levelId: string | number
}

const PracticePage = (props: PracticePageProps) => {
  const { categoryId, levelId } = props

  const router = useRouter()
  const dispatch = useDispatch()

  const { isPreviewing, isBeforeLoadDataProcessDone } = useSelector(
    selectAppStudentPlatform,
  )

  const { subscriptionStatus } = useSelector(selectAppStudentPlatform)
  const isFetchedSubscriptionStatus = 'boolean' === typeof subscriptionStatus
  const isSubscribed = !!subscriptionStatus

  const {
    practicingLevelId,
    practicingLevel,
    practicingWordId,
    practicingWord,
    practicingWordProgress,
    isSkippingTask,
  } = useSelector(selectVocabBank)
  const latestPracticingLevelId = useLatest(practicingLevelId)
  const latestPracticingLevel = useLatest(practicingLevel)
  const latestPracticingWordId = useLatest(practicingWordId)

  const { call: callGetItemChapter, isLoading: isLoadingGetItemChapter } =
    useCallGetItemChapter()
  const { call: callGetNewWord, isLoading: isLoadingGetNewWord } =
    useCallGetNewWord()
  const { call: callGetWordTaskState, isLoading: isLoadingGetWordTaskState } =
    useCallGetWordTaskState()
  const {
    call: callCalculateWordScore,
    isLoading: isLoadingCalculateWordScore,
  } = useCallCalculateWordScore()
  const { call: callSkipWord, isLoading: isLoadingSkipWord } = useCallSkipWord()

  const {
    call: callGetTaskPracticeResult,
    isLoading: isLoadingGetTaskPracticeResult,
  } = useCallGetTaskPracticeResult()
  const latestIsLoadingGetTaskPracticeResult = useLatest(
    isLoadingGetTaskPracticeResult,
  )

  const isLoading =
    isLoadingGetItemChapter ||
    isLoadingGetNewWord ||
    isLoadingGetWordTaskState ||
    isLoadingCalculateWordScore ||
    isSkippingTask ||
    isLoadingSkipWord

  const [isToDeterminePractice, setIsToDeterminePractice] = useState(false)
  const [isToDetermineTask, setIsToDetermineTask] = useState(false)

  const [isShowLastPracticedWordScore, setIsShowLastPracticedWordScore] =
    useState(true)

  const isShownRecognitionNotSupportedNotification = useRef(false)

  const [isShowActionGuiding, setIsShowActionGuiding] = useState(false)
  const latestIsShowActionGuiding = useLatest(isShowActionGuiding)
  const hasShownActionGuiding = useRef(false)

  const maxPracticeWords = null
  const [isShowReachLimit, setIsShowReachLimit] = useState(false)

  const [isPracticingWord, setIsPracticingWord] = useState(false)
  const [isPracticingUsage, setIsPracticingUsage] = useState(false)
  const [isPracticingSpellingInSentence1, setIsPracticingSpellingInSentence1] =
    useState(false)
  const [isPracticingSpellingInSentence2, setIsPracticingSpellingInSentence2] =
    useState(false)
  const [isPracticingSpellingWord, setIsPracticingSpellingWord] =
    useState(false)
  const [isShowRoundResult, setIsShowRoundResult] = useState(false)
  const [isShowRoundReview, setIsShowRoundReview] = useState(false)

  const isPracticeWordDone = useSelector(selectIsWordPronunciationTaskDone)
  const isPracticeUsageDone = useSelector(selectIsWordUsageTaskDone)
  const isPracticeSpellingInSentence1Done = useSelector(
    selectIsWordSpelling1TaskDone,
  )
  const isPracticeSpellingInSentence2Done = useSelector(
    selectIsWordSpelling2TaskDone,
  )
  const isPracticeSpellingWordDone = useSelector(selectIsWordDictationTaskDone)

  const taskKey = isPracticingUsage
    ? Tasks[SentencePickingPractices.WordUsage.key].taskKey
    : isPracticingSpellingInSentence1
      ? Tasks[SentencePickingPractices.WordSpelling1.key].taskKey
      : isPracticingSpellingInSentence2
        ? Tasks[SentencePickingPractices.WordSpelling2.key].taskKey
        : isPracticingSpellingWord
          ? Tasks.WordDictation.taskKey
          : undefined
  const latestPractice = useSelectPracticingWordLatestPractice(taskKey)

  // const [isPracticeWordDone, setIsPracticeWordDone] = useState(false)
  // const [isPracticeUsageDone, setIsPracticeUsageDone] = useState(false)
  // const [
  //   isPracticeSpellingInSentence1Done,
  //   setIsPracticeSpellingInSentence1Done,
  // ] = useState(false)
  // const [
  //   isPracticeSpellingInSentence2Done,
  //   setIsPracticeSpellingInSentence2Done,
  // ] = useState(false)
  // const [isPracticeSpellingWordDone, setIsPracticeSpellingWordDone] =
  //   useState(false)

  const handleSubPracticeAfterFinish = useCallback(
    () => {
      // if (isPracticingWord) {
      //   setIsPracticingWord(false)
      //   setIsPracticingUsage(true)

      //   // setIsPracticeWordDone(true)
      //   return
      // }
      // if (isPracticingUsage) {
      //   setIsPracticingUsage(false)
      //   setIsPracticingSpellingInSentence1(true)

      //   // setIsPracticeUsageDone(true)
      //   return
      // }
      // if (isPracticingSpellingInSentence1) {
      //   setIsPracticingSpellingInSentence1(false)
      //   setIsPracticingSpellingInSentence2(true)

      //   // setIsPracticeSpellingInSentence1Done(true)
      //   return
      // }
      // if (isPracticingSpellingInSentence2) {
      //   setIsPracticingSpellingInSentence2(false)
      //   setIsPracticingSpellingWord(true)

      //   // setIsPracticeSpellingInSentence2Done(true)
      //   return
      // }
      // if (isPracticingSpellingWord) {
      //   setIsPracticingSpellingWord(false)
      //   setIsPracticingWord(true)

      //   // setIsPracticeUsageDone(false)
      //   // setIsPracticeWordDone(false)
      //   // setIsPracticeSpellingInSentence1Done(false)
      //   // setIsPracticeSpellingInSentence2Done(false)
      //   // setIsPracticeSpellingWordDone(false)
      //   return
      // }

      setIsToDetermineTask(true)
    },
    [
      // isPracticingSpellingInSentence1,
      // isPracticingSpellingInSentence2,
      // isPracticingSpellingWord,
      // isPracticingUsage,
      // isPracticingWord,
    ],
  )

  const handlePracticeProgressClose = () => {
    router.push({
      pathname: RoutePatterns.categoryDetail,
      query: {
        id: categoryId,
      },
    })
  }

  const handleRoundResultOK = () => {
    // setIsShowRoundResult(false)

    // router.back()
    router.push({
      pathname: RoutePatterns.categoryDetail,
      query: {
        id: categoryId,
      },
    })
  }

  const handleRoundResultReview = () => {
    dispatch(
      vocabBankActions.setState({
        practiceRoundReviewing: practicingLevel,
      }),
    )
    setIsShowRoundResult(false)
    setIsShowRoundReview(true)
  }

  const handleRoundNextLevel = (nextLevelId: number) => {
    setIsShowRoundResult(false)
    dispatch(vocabBankActions.clearPracticeState())
    router.push({
      pathname: RoutePatterns.practice,
      query: {
        id: practicingLevel?.vocabBankId,
        levelId: nextLevelId,
      },
    })
  }

  const handleRoundTryAgainSuccess = () => {
    setIsShowRoundResult(false)
    setIsShowRoundReview(false)
    setIsToDeterminePractice(true)
  }

  const handleRoundReviewBack = () => {
    dispatch(
      vocabBankActions.setState({
        practiceRoundReviewing: null,
      }),
    )
    setIsShowRoundResult(true)
    setIsShowRoundReview(false)
  }

  const handleSkipWord = useCallback(async () => {
    const msgKey = Date.now().toString()
    try {
      const practicingLevel = latestPracticingLevel.current
      const practicingWordId = latestPracticingWordId.current
      const reqData = {
        vocabBankLevelId: practicingLevel?.id as number,
        roundId: practicingLevel?.currentRoundId as number,
        vocabWordId: practicingWordId as number,
      }
      const result = await callSkipWord(reqData)
      console.log('callSkipWord', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      const newWordId = data?.id
      const newWord = data?.word
      if (newWordId) {
        dispatch(
          vocabBankActions.setState({
            practicingWordId: newWordId,
            practicingWord: newWord,
            practicingWordProgress: null,
          }),
        )
        setIsToDetermineTask(true)
      } else {
        setIsToDeterminePractice(true)
      }
    } catch (err: any) {
      message.error({
        content: err?.message || `Request failed`,
        key: msgKey,
      })
    }
  }, [callSkipWord, dispatch, latestPracticingLevel, latestPracticingWordId])

  const handleReachLimitOK = () => {
    setIsShowReachLimit(false)
    router.push({
      pathname: RoutePatterns.categoryDetail,
      query: {
        id: categoryId,
      },
    })
  }

  // useEffect(() => {
  //   if (isPreviewing) {
  //     return
  //   }
  //   if (isFetchedSubscriptionStatus && !isSubscribed) {
  //     router.push('/dashboard')
  //   }
  // }, [router, isFetchedSubscriptionStatus, isSubscribed, isPreviewing])

  // Route data setup and page cleanup
  useEffect(() => {
    if (router.isReady) {
      dispatch(
        vocabBankActions.setState({
          practicingLevelId: levelId,
        }),
      )
      setIsToDeterminePractice(true)

      return () => {
        dispatch(vocabBankActions.clearPracticeState())
      }
    }
  }, [dispatch, levelId, router.isReady])

  // Fetch initial data and
  useEffect(() => {
    let practicingLevel: GetItemChapterResponse['data'] | null = null

    const fetchChapter = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = {
          id: practicingLevelId,
        }
        const result = await callGetItemChapter(reqData)
        console.log('callGetItemChapter', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        practicingLevel = data
        dispatch(
          vocabBankActions.setState({
            practicingLevel,
          }),
        )
        setIsToDeterminePractice(false)
        const {
          lastCompletedWordId,
          lastCompletedWord,
          currentWord,
          currentWordId,
          wordPracticed,
          wordCompleted,
          completeRequireWords,
          wordTotal,
          roundCompleted,
          roundPracticed,
        } = data

        const wordsCompleted = roundCompleted
        const wordsTotal = wordTotal
        const wordsRequired = completeRequireWords

        const isCompleted =
          data.isRoundCompleted ||
          (wordsCompleted &&
            ((wordsTotal && wordsCompleted >= wordsTotal) ||
              (wordsRequired && wordsCompleted >= wordsRequired)))
        // const isShowResult = true
        const isShowResult = isCompleted
        if (isShowResult) {
          setIsShowRoundResult(true)
          return
        }

        const practicingWordId = currentWordId
        const practicingWord = currentWord
        // const isFetchNewWord = true
        const isFetchNewWord = !practicingWordId
        if (!isFetchNewWord) {
          dispatch(
            vocabBankActions.setState({
              practicingWordId: practicingWordId,
              practicingWord: practicingWord,
            }),
          )
          return
        }
        dispatch(
          vocabBankActions.setState({
            practicingWordId: null,
            practicingWord: null,
            practicingWordProgress: null,
          }),
        )
        fetchNewWord()
      } catch (err: any) {
        console.log(`fetchChapter err`, err)
        message.error({
          content: err?.message || `Request failed`,
          key: msgKey,
        })
      }
    }

    const fetchNewWord = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = {
          vocabBankLevelId: practicingLevelId,
          isIncludePreviousPracticed: true,
          roundId: practicingLevel?.currentRoundId,
        }
        const result = await callGetNewWord(reqData)
        console.log('callGetNewWord', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        const isReachLimit = data?.reachLimit
        if (isReachLimit) {
          setIsShowReachLimit(true)
          return
        }

        const { id, word } = data
        dispatch(
          vocabBankActions.setState({
            practicingWordId: id,
            practicingWord: word,
          }),
        )
      } catch (err: any) {
        console.log(`fetchNewWord err`, err)
        message.error({
          content: err?.message || `Request failed`,
          key: msgKey,
        })
      }
    }

    if (isBeforeLoadDataProcessDone) {
      if (practicingLevelId && isToDeterminePractice) {
        fetchChapter()
      }
    }
  }, [
    callGetItemChapter,
    callGetNewWord,
    dispatch,
    isBeforeLoadDataProcessDone,
    isToDeterminePractice,
    practicingLevelId,
  ])

  // After set a new word, fetch word progress
  useEffect(() => {
    const fetchWordProgress = async () => {
      const msgKey = Date.now().toString()
      try {
        const practicingLevel = latestPracticingLevel.current
        const reqData = {
          roundId: practicingLevel?.currentRoundId as number,
          vocabBankLevelId: practicingLevel?.id as number,
          vocabWordId: practicingWordId as number,
        }
        const result = await callGetWordTaskState(reqData)
        console.log('callGetWordTaskState', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        dispatch(vocabBankActions.setState({ practicingWordProgress: data }))
        setIsToDetermineTask(true)
      } catch (err: any) {
        message.error({
          content: err?.message || `Request failed`,
          key: msgKey,
        })
      }
    }

    if (practicingWordId) {
      fetchWordProgress()
    }
  }, [callGetWordTaskState, dispatch, latestPracticingLevel, practicingWordId])

  // Process control practice
  useEffect(() => {
    if (!practicingWordId || !isToDetermineTask) {
      return
    }

    setIsPracticingWord(false)
    setIsPracticingUsage(false)
    setIsPracticingSpellingInSentence1(false)
    setIsPracticingSpellingInSentence2(false)
    setIsPracticingSpellingWord(false)
    setIsShowRoundResult(false)
    setIsToDetermineTask(false)

    if (!practicingWordProgress) {
      return
    }

    // // ONLY FOR DEV
    // setIsPracticingWord(true)
    // setIsPracticingUsage(true)
    // setIsPracticingSpellingInSentence1(true)
    // setIsPracticingSpellingInSentence2(true)
    // setIsPracticingSpellingWord(true)
    // setIsShowRoundResult(true)
    // if (true === true) {
    //   return
    // }

    try {
      const supportSpeechRecognition = isSupportSpeechRecognition()
      if (
        !supportSpeechRecognition &&
        !isShownRecognitionNotSupportedNotification.current
      ) {
        notification.info({
          message: `Your browser doesn't support speech recognition`,
          description: `Once you start answering, you can click the recording button above to abort ahead of time.`,
          duration: 0,
          placement: 'top',
        })
        isShownRecognitionNotSupportedNotification.current = true
      }
    } catch (err: any) {}
    if (!latestIsShowActionGuiding.current && !hasShownActionGuiding.current) {
      setIsShowActionGuiding(true)
    }
    if (latestIsShowActionGuiding.current && !hasShownActionGuiding.current) {
      hasShownActionGuiding.current = true
      setIsShowActionGuiding(false)
    }

    if (!isPracticeWordDone) {
      setIsPracticingWord(true)
      return
    }
    if (!isPracticeUsageDone) {
      setIsPracticingUsage(true)
      return
    }
    if (!isPracticeSpellingInSentence1Done) {
      setIsPracticingSpellingInSentence1(true)
      return
    }
    if (!isPracticeSpellingInSentence2Done) {
      setIsPracticingSpellingInSentence2(true)
      return
    }
    if (!isPracticeSpellingWordDone) {
      setIsPracticingSpellingWord(true)
      return
    }

    const fetchCalculateWordScore = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = {
          vocabWordID: practicingWordId,
        }
        const result = await callCalculateWordScore(reqData)
        console.log('callCalculateWordScore', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
      } catch (err: any) {
        message.error({
          content: err?.message || `Request failed`,
          key: msgKey,
        })
      } finally {
        // show summary or get new word by random
        setIsToDeterminePractice(true)
      }
    }
    fetchCalculateWordScore()
  }, [
    practicingWordProgress,
    isToDetermineTask,
    isPracticeWordDone,
    isPracticeUsageDone,
    isPracticeSpellingInSentence1Done,
    isPracticeSpellingInSentence2Done,
    isPracticeSpellingWordDone,
    practicingWordId,
    callCalculateWordScore,
    latestIsShowActionGuiding,
  ])

  useEffect(() => {
    // console.log('latestPractice', latestPractice)

    const isLoadingGetTaskPracticeResult =
      latestIsLoadingGetTaskPracticeResult.current

    const isLatestPracticePassed = TaskStatus.Passed === latestPractice?.status

    const isLatestPracticeNeedToVerifyAssessment = [
      Tasks.WordPronunciation.taskKey,
      Tasks[SentencePickingPractices.WordUsage.key].taskKey,
      Tasks[SentencePickingPractices.WordSpelling1.key].taskKey,
      Tasks[SentencePickingPractices.WordSpelling2.key].taskKey,
      // @ts-ignore
    ].includes(latestPractice?.taskKey)

    const isLatestPracticeAssessed =
      // @ts-ignore
      latestPractice?.allPhonemeScores?.length > 0 ||
      !!latestPractice?.pronResultObj

    const taskId = Object.values(Tasks).find(
      // @ts-ignore
      (item) => latestPractice?.taskKey === item.taskKey,
    )?.taskId

    if (
      practicingLevel?.currentRoundId &&
      taskId &&
      practicingWordId &&
      !isLoadingGetTaskPracticeResult &&
      isLatestPracticePassed &&
      isLatestPracticeNeedToVerifyAssessment &&
      !isLatestPracticeAssessed
    ) {
      const reqData = {
        practiceId: latestPractice?.practiceId,
        roundId: practicingLevel?.currentRoundId,
        taskId,
        vocabWordId: practicingWordId,
      }
      callGetTaskPracticeResult(reqData)
        .then((result) => {
          console.log('callGetTaskPracticeResult', reqData, result)
          const { statusCode, data, error } = result ?? {}
          if (200 !== statusCode || !data?.pronResult) {
            throw new Error(error?.message)
          }

          // fetch newest data
          const reqDataGetWordTaskState = {
            vocabWordId: practicingWordId as number,
          }
          callGetWordTaskState(reqDataGetWordTaskState)
            .then((result) => {
              console.log('callGetWordTaskState', reqData, result)
              const { statusCode, data, error } = result ?? {}
              if (200 !== statusCode || !data) {
                throw new Error(error?.message)
              }
              dispatch(
                vocabBankActions.setState({
                  practicingWordProgress: data,
                }),
              )
            })
            .catch((err?: any) => {
              console.log('callGetWordTaskState err', err)
            })
        })
        .catch((err?: any) => {
          console.log('callGetTaskPracticeResult err', err)
        })
    }
  }, [
    callGetTaskPracticeResult,
    callGetWordTaskState,
    dispatch,
    latestIsLoadingGetTaskPracticeResult,
    latestPractice,
    practicingLevel?.currentRoundId,
    practicingWordId,
    taskKey,
  ])

  const titleText = isPracticingWord
    ? 'Pronunciation Task'
    : isPracticingUsage
      ? 'Usage Task'
      : isPracticingSpellingInSentence1
        ? 'Spelling Task 1'
        : isPracticingSpellingInSentence2
          ? 'Spelling Task 2'
          : isPracticingSpellingWord
            ? 'Dictation Task'
            : isShowRoundResult
              ? 'Round Summary'
              : 'Vocabulary Trainer'

  return (
    <PageLayout
      headerMain={<div className={`pr-10 text-center`}>{titleText}</div>}
    >
      <div className={styles.page}>
        <div className={styles.pageBg}>
          <Image src={imgBg} width={2752} height={1833} alt="" />
        </div>
        <div className={styles.pageContainer}>
          <div className={styles.layout}>
            {practicingWordProgress &&
              !isShowRoundResult &&
              !isShowRoundReview && (
                <div className={styles.heading}>
                  <PracticeProgress
                    {...{
                      isPracticeWordDone,
                      isPracticeUsageDone,
                      isPracticeSpellingInSentence1Done,
                      isPracticeSpellingInSentence2Done,
                      isPracticeSpellingWordDone,
                      onClose: handlePracticeProgressClose,
                    }}
                  />
                </div>
              )}
            <div className={styles.main}>
              {isPracticingWord && (
                <WordPractice
                  isShowActionGuiding={isShowActionGuiding}
                  onAfterFinish={handleSubPracticeAfterFinish}
                  onSkipWord={handleSkipWord}
                />
              )}
              {isPracticingUsage && (
                <SentencePickingPractice
                  key={SentencePickingPractices.WordUsage.key}
                  name={SentencePickingPractices.WordUsage.key}
                  isShowActionGuiding={isShowActionGuiding}
                  onAfterFinish={handleSubPracticeAfterFinish}
                  onSkipWord={handleSkipWord}
                />
              )}
              {isPracticingSpellingInSentence1 && (
                <SentencePickingPractice
                  key={SentencePickingPractices.WordSpelling1.key}
                  name={SentencePickingPractices.WordSpelling1.key}
                  isShowActionGuiding={isShowActionGuiding}
                  onAfterFinish={handleSubPracticeAfterFinish}
                  onSkipWord={handleSkipWord}
                />
              )}
              {isPracticingSpellingInSentence2 && (
                <SentencePickingPractice
                  key={SentencePickingPractices.WordSpelling2.key}
                  name={SentencePickingPractices.WordSpelling2.key}
                  isShowActionGuiding={isShowActionGuiding}
                  onAfterFinish={handleSubPracticeAfterFinish}
                  onSkipWord={handleSkipWord}
                />
              )}
              {isPracticingSpellingWord && (
                <SpellingPractice
                  isShowActionGuiding={isShowActionGuiding}
                  onAfterFinish={handleSubPracticeAfterFinish}
                  onSkipWord={handleSkipWord}
                />
              )}
              {isShowRoundResult && (
                <RoundResult
                  onOK={handleRoundResultOK}
                  onReview={handleRoundResultReview}
                  onNext={handleRoundNextLevel}
                  afterTryAgain={handleRoundTryAgainSuccess}
                />
              )}
              {isShowRoundReview && (
                <WordListPage onBack={handleRoundReviewBack} />
              )}
            </div>
            {/* {latestPractice && (
            <div className={styles.footer}>
              <WordScorePanel />
            </div>
          )} */}
          </div>
        </div>
        <LoadingOverlay isLoading={isLoading} />
      </div>
      <Modal
        open={isShowReachLimit}
        centered={true}
        closable={false}
        keyboard={false}
        mask={true}
        title={null}
        footer={null}
        width={500}
      >
        <div className="p-6 text-center">
          <div className="mb-4">
            {/* <div className="text-2xl mb-2">🎉</div> */}
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {`Practice Limit Reached`}
            </h3>
            <p className="text-gray-600 mb-2">
              {`You've reached the maximum practice limit${'number' === typeof maxPracticeWords ? ` of ${maxPracticeWords} words` : ''}`}
            </p>
            <p className="text-gray-600 mb-4">
              {`Great job on your progress!`}
            </p>
          </div>
          <button
            onClick={handleReachLimitOK}
            className="w-full py-3 px-6 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors"
          >
            {`Return to Category`}
          </button>
        </div>
      </Modal>
    </PageLayout>
  )
}

export default PracticePage
