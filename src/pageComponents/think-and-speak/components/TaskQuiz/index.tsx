import React, { useEffect, useMemo, useState } from 'react'
import styles from './index.module.scss'
import Button from '../Button'
import {
  CheckOutlined,
  CloseOutlined,
  RightCircleOutlined,
} from '@ant-design/icons'
import { useLatest } from 'react-use'
import { QuizType, TaskStatus, TaskType } from '../../constant'
import { upperCase } from 'lodash'
import classNames from 'classnames'
import { message } from 'antd'
import Image from 'next/image'
// import imgResultBg from '../../assets/images/quiz-result-bg.png'
import imgResultBg from '../../assets/images/quiz-result-bg-2.png'
import imgResultMascot from '../../assets/images/quiz-result-mascot.png'
import imgResultMascotWordsBg from '../../assets/images/quiz-result-mascot-words-bg.png'
import AnimatedProgressProvider from '~/components/AnimatedProgressProvider'
import { easeQuadInOut } from 'd3-ease'
import { buildStyles, CircularProgressbar } from 'react-circular-progressbar'
import GradientSVG from '~/components/GradientSVG'
import {
  useCallGetTaskContent,
  useCallUpdateTaskStatus,
  useCallGetTaskWithUserData,
  useCallUpdateTaskQuiz,
  useCallUpdateTaskWithUserData,
} from '~/api/call/studentPlatform/callThinkAndSpeakApi'
import {
  TaskContentQuiz,
  TaskContentQuizMC,
  TaskPracticeQuizMC,
} from '../../type'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import useBreakpoints from '~/hooks/useBreakpoints'
import { parse } from 'date-fns'
import { useSelector } from 'react-redux'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'

export interface TaskQuizProps {
  taskId?: number
  taskName?: string
  onAfterSkip?: Function
  onAfterNext?: Function
}

const TaskQuiz = (props: TaskQuizProps) => {
  const { taskId, taskName, onAfterSkip, onAfterNext } = props

  const breakpoints = useBreakpoints()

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
  //   call: callUpdateTaskQuiz,
  //   isLoading: isLoadingUpdateTaskQuiz,
  //   data: dataUpdateTaskQuiz,
  // } = useCallUpdateTaskQuiz()
  const {
    call: callUpdateTaskWithUserData,
    isLoading: isLoadingUpdateTaskWithUserData,
    data: dataUpdateTaskWithUserData,
  } = useCallUpdateTaskWithUserData()

  const { isPreviewing } = useSelector(selectAppStudentPlatform)

  const taskContent = dataTaskContent?.content as TaskContentQuizMC[]

  const [isToDetermineQuestion, setIsToDetermineQuestion] = useState(false)
  const [isTaskCompleted, setIsTaskCompleted] = useState(false)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<
    number | null
  >(null)
  const [isCurrentQuestionAnswered, setIsCurrentQuestionAnswered] =
    useState(false)
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([])

  const [isShowTaskResult, setIsShowTaskResult] = useState(false)

  const taskTitle = dataTaskContent?.taskName || taskName

  const questions = taskContent

  const [userAnswers, setUserAnswers] = useState<{
    [index: number]: {
      [k: string]: any
      answered: string[]
      isCorrect: boolean
    }
  }>({})
  const latestUserAnswers = useLatest(userAnswers)

  const questionsSorted = useMemo(() => {
    // return questions.toSorted((a, b) => a.sequence - b.sequence)
    return questions ?? []
  }, [questions])

  const unansweredQuestionsSorted = useMemo(() => {
    return questionsSorted.filter(
      (question, index) => !userAnswers[index] || !userAnswers[index].answered,
    )
  }, [questionsSorted, userAnswers])

  const currentQuestion = useMemo(() => {
    return questionsSorted[currentQuestionIndex ?? -1] ?? null
  }, [questionsSorted, currentQuestionIndex])
  const currentQuestionType = useMemo(() => {
    return Object.values(QuizType).find(
      (type) => type.key === currentQuestion?.type,
    )
  }, [currentQuestion])
  const questionHelper = currentQuestionType?.helping

  const questionTotal = questionsSorted?.length ?? 0
  // const currentQuestionIndex = useMemo(() => {
  //   return questionsSorted.findIndex(
  //     (question) => question.id === currentQuestionId,
  //   )
  // }, [questionsSorted, currentQuestionId])
  const currentQuestionNumber = (currentQuestionIndex ?? 0) + 1
  const correctAnswerIds = useMemo(() => {
    return (
      currentQuestion?.correctAnswers ??
      currentQuestion?.options
        ?.filter((option) => option.isCorrect)
        ?.map((option) => option.id) ??
      []
    )
  }, [currentQuestion])

  const isCurrentQuestionMC = QuizType.MC.key === currentQuestionType?.key
  const isCurrentQuestionMCS = QuizType.MCS.key === currentQuestionType?.key

  const correctAnsweredQuestionCount = useMemo(() => {
    return questionsSorted.filter((question, index) => {
      const isQuestionAnsweredCorrect = userAnswers[index]?.isCorrect
      return isQuestionAnsweredCorrect
    }).length
  }, [questionsSorted, userAnswers])
  const correctAnsweredQuestionPercent = useMemo(() => {
    return (correctAnsweredQuestionCount / questionTotal) * 100
  }, [correctAnsweredQuestionCount, questionTotal])

  const handleMcSelectOption = (optionId: string, option: any) => {
    if (isCurrentQuestionAnswered) {
      return
    }
    console.log('handleMcSelectOption', optionId, option, selectedOptionIds)
    setSelectedOptionIds((prev) => {
      if (prev.includes(optionId)) {
        return prev
      } else {
        const newSelectedOptionIds = [optionId]
        console.log('new selectedOptionIds', newSelectedOptionIds)
        return newSelectedOptionIds
      }
    })
  }

  const handleMcsSelectOption = (optionId: string, option: any) => {
    if (isCurrentQuestionAnswered) {
      return
    }
    console.log('handleMcsSelectOption', optionId, option, selectedOptionIds)
    setSelectedOptionIds((prev) => {
      if (prev.includes(optionId)) {
        return prev.filter((id) => id !== optionId)
      } else {
        const newSelectedOptionIds = [...prev, optionId]
        console.log('new selectedOptionIds', newSelectedOptionIds)
        return newSelectedOptionIds
      }
    })
  }

  const markTaskInComplete = async () => {
    const msgKey = Date.now().toString()
    try {
      const reqData = {
        taskId: taskId!,
        taskStatus: TaskStatus.Skip.key,
      }
      const result = await callUpdateTaskStatus(reqData)
      console.log(`callUpdateTask`, reqData, result)
      const { statusCode, error, data } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
    } catch (err: any) {
      console.log(`markTaskInComplete err`, err)
      message.error({ content: err.message || `Request failed`, key: msgKey })
    }
  }

  const markTaskComplete = async () => {
    const msgKey = Date.now().toString()
    try {
      const isTaskCompleted =
        dataTaskWithUserData?.status === TaskStatus.Pass.key ||
        dataTaskWithUserData?.status === TaskStatus.Skip.key
      if (isTaskCompleted) {
        setIsTaskCompleted(true)
        return
      }
      const reqData = {
        taskId: taskId!,
        taskStatus: TaskStatus.Pass.key,
      }
      const result = await callUpdateTaskStatus(reqData)
      console.log(`callUpdateTask`, reqData, result)
      const { statusCode, error, data } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      setIsTaskCompleted(true)
    } catch (err: any) {
      console.log(`markTaskComplete err`, err)
      message.error({ content: err.message || `Request failed`, key: msgKey })
    }
  }
  const latestMarkTaskComplete = useLatest(markTaskComplete)

  const handleSubmitAnswer = () => {
    if (!currentQuestion) {
      return
    }
    if (selectedOptionIds.length <= 0) {
      message.info({ content: `Please select an option` })
      return
    }
    const options = currentQuestion.options ?? []
    if (isCurrentQuestionMC) {
      const selectedOptionId = selectedOptionIds[0]
      setUserAnswers((prev) => {
        const newUserAnswers = {
          ...prev,
          [currentQuestionIndex as number]: {
            answered: [selectedOptionId],
            isCorrect:
              options.find((option) => option.id === selectedOptionId)
                ?.isCorrect ?? false,
          },
        }
        return newUserAnswers
      })
      setIsCurrentQuestionAnswered(true)
      return
    }
    if (isCurrentQuestionMCS) {
      setUserAnswers((prev) => {
        const newUserAnswers = {
          ...prev,
          [currentQuestionIndex as number]: {
            answered: selectedOptionIds,
            isCorrect:
              correctAnswerIds?.every((correctAnswerId) =>
                selectedOptionIds.includes(correctAnswerId as string),
              ) ?? false,
          },
        }
        return newUserAnswers
      })
      setIsCurrentQuestionAnswered(true)
      return
    }
  }

  const handleNextQuestion = () => {
    setSelectedOptionIds([])
    setIsCurrentQuestionAnswered(false)
    if (unansweredQuestionsSorted.length > 0) {
      const nextQuestionIndex = questionsSorted.findIndex(
        (question) => unansweredQuestionsSorted[0] === question,
      )
      setCurrentQuestionIndex(nextQuestionIndex)
    } else {
      setCurrentQuestionIndex(null)
      setIsShowTaskResult(true)
      setIsTaskCompleted(true)
    }
  }

  const handleRetry = () => {
    setIsShowTaskResult(false)
    setIsTaskCompleted(false)
    setUserAnswers({})
    setCurrentQuestionIndex(0)
    setIsCurrentQuestionAnswered(false)
    setSelectedOptionIds([])
  }

  const handleSkip = () => {
    markTaskInComplete().then(() => {
      onAfterSkip?.()
    })
  }

  const handleNextTask = () => {
    // if (!isTaskCompleted) {
    //   return
    // }
    onAfterNext?.()
  }

  const handleNext = () => {}

  const handlePreviewPrev = () => {
    if ('number' === typeof currentQuestionIndex && currentQuestionIndex > 0) {
      const prevQuestionIndex = currentQuestionIndex - 1
      setCurrentQuestionIndex(prevQuestionIndex)
      if (userAnswers[prevQuestionIndex]?.answered) {
        setIsCurrentQuestionAnswered(true)
      } else {
        setIsCurrentQuestionAnswered(false)
      }
    }
  }

  const handlePreviewNext = () => {
    if (
      'number' === typeof currentQuestionIndex &&
      currentQuestionIndex < questionTotal - 1
    ) {
      const nextQuestionIndex = currentQuestionIndex + 1
      setCurrentQuestionIndex(nextQuestionIndex)
      if (userAnswers[nextQuestionIndex]?.answered) {
        setIsCurrentQuestionAnswered(true)
      } else {
        setIsCurrentQuestionAnswered(false)
      }
    }
  }

  const handlePreviewShowResult = () => {
    setCurrentQuestionIndex(null)
    setIsShowTaskResult(true)
  }

  const handlePreviewHideResult = () => {
    setIsShowTaskResult(false)
    setCurrentQuestionIndex(questionTotal - 1)
  }

  useEffect(() => {
    const fetchTaskContent = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = { taskId: taskId! }
        const result = await callGetTaskContent(reqData)
        console.log(`callGetTaskContent`, reqData, result)
        const { statusCode, error, data } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        setSelectedOptionIds([])
      } catch (err: any) {
        console.log(`fetchTaskContent err`, err)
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
        console.log(`callGetTaskWithUserData`, reqData, result)
        const { statusCode, error, data } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        const practices = (data?.practice ?? []) as TaskPracticeQuizMC
        const practiceLatest = practices
          .map((practice) => {
            const practiceSorted = practice
              .map((item) => {
                let practiceTimeObj: Date | null = null
                try {
                  practiceTimeObj = parse(
                    item.practiceTime as string,
                    'yyyy-MM-ddTHH:mm:ss',
                    new Date(),
                  )
                } catch (err) {}
                return {
                  ...item,
                  practiceTimeObj,
                }
              })
              .toSorted((a, b) => {
                return (
                  (b.practiceTimeObj?.getTime() ?? 0) -
                  (a.practiceTimeObj?.getTime() ?? 0)
                )
              })
            return {
              practice: practiceSorted,
              latestPracticeTimeObj: practiceSorted[0]?.practiceTimeObj,
            }
          })
          .toSorted((a, b) => {
            return (
              (b.latestPracticeTimeObj?.getTime() ?? 0) -
              (a.latestPracticeTimeObj?.getTime() ?? 0)
            )
          })[0]
        if (practiceLatest) {
          // update user answers
          const userAnswers = Object.fromEntries(
            practiceLatest.practice.map((item: any, index: number) => {
              return [
                index,
                {
                  answered: item.selectedItems,
                  isCorrect: item.isCorrect,
                },
              ]
            }) ?? [],
          )
          setUserAnswers(userAnswers)

          const isTaskCompleted = taskContent?.every((item, index) => {
            const userAnswer = userAnswers[index]
            return !!userAnswer?.answered
          })
          setIsTaskCompleted(isTaskCompleted)
        } else {
          setUserAnswers({})
        }
        setIsToDetermineQuestion(true)
      } catch (err: any) {
        console.log(`fetchTaskData err`, err)
        message.error({ content: err.message || `Request failed`, key: msgKey })
      }
    }

    if (!taskId || !taskContent) {
      return
    }
    fetchTaskData()
  }, [taskId, callGetTaskWithUserData, taskContent])

  useEffect(() => {
    if (!isToDetermineQuestion) {
      return
    }
    setIsToDetermineQuestion(false)
    if (questionsSorted.length <= 0) {
      return
    }
    const userAnswers = latestUserAnswers.current
    const unansweredQuestionsSorted = questionsSorted.filter(
      (question, index) => !userAnswers[index] || !userAnswers[index].answered,
    )
    if (unansweredQuestionsSorted.length > 0) {
      const currentQuestionIndex = questionsSorted.findIndex(
        (question) => unansweredQuestionsSorted[0] === question,
      )
      setCurrentQuestionIndex(currentQuestionIndex)
      setIsShowTaskResult(false)
    } else {
      setCurrentQuestionIndex(null)
      setIsShowTaskResult(true)
    }
  }, [questionsSorted, latestUserAnswers, isToDetermineQuestion])

  useEffect(() => {
    const fetchUpdateTask = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = {
          taskId: taskId!,
          type: TaskType.Quiz.key,
          data: {
            selectedItems: selectedOptionIds,
            index: currentQuestionIndex,
            costSeconds: 0,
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
        message.error({ content: err.message || `Request failed`, key: msgKey })
      }
    }

    if (isCurrentQuestionAnswered && !isPreviewing) {
      fetchUpdateTask()
    }
  }, [
    callUpdateTaskWithUserData,
    currentQuestionIndex,
    selectedOptionIds,
    taskId,
    isCurrentQuestionAnswered,
    isPreviewing,
  ])

  useEffect(() => {
    if (!isShowTaskResult) {
      return
    }
    latestMarkTaskComplete.current()
  }, [isShowTaskResult, latestMarkTaskComplete])

  const resultContentTrailing = (
    <div className={styles.contentTrailing}>
      <div className={styles.markButtonGroup}>
        {isShowTaskResult &&
          isTaskCompleted &&
          (isPreviewing ? (
            <Button onClick={handlePreviewHideResult}>View Questions</Button>
          ) : (
            <>
              <Button onClick={handleRetry}>TRY AGAIN</Button>
              <Button
                type="primary"
                icon={<RightCircleOutlined />}
                onClick={handleNextTask}
              >
                CONTINUE
              </Button>
            </>
          ))}
      </div>
    </div>
  )

  return (
    <div
      className={classNames(styles.root, {
        [styles.showingFooter]: !isShowTaskResult,
      })}
    >
      <div className={styles.headerWrapper}>
        <div className={styles.header}>{taskTitle}</div>
      </div>
      <div className={styles.main}>
        {!isShowTaskResult && currentQuestion && (
          <div className={styles.practice}>
            <div className={styles.practiceHeading}>
              <div className={styles.questionWrapper}>
                <div className={styles.question}>
                  <div className={classNames(styles.questionNumber)}>
                    {`Questions ${currentQuestionNumber}/${questionTotal}`}
                  </div>
                  <div className={styles.questionTitle}>
                    {currentQuestion.question}
                    {questionHelper && (
                      <div className={classNames(styles.helperWrapper)}>
                        <div className={styles.helper}>{questionHelper}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className={styles.practiceMain}>
              {(isCurrentQuestionMC || isCurrentQuestionMCS) && (
                <div className={styles.mc}>
                  <div className={styles.options}>
                    {currentQuestion.options?.map((option, index) => {
                      const isOptionSelected = selectedOptionIds.includes(
                        option.id as string,
                      )
                      const isOptionAnswered = userAnswers[
                        currentQuestionIndex as number
                      ]?.answered?.includes(option.id as string)
                      const isOptionAnsweredCorrect =
                        isOptionAnswered && option.isCorrect
                      const isOptionAnsweredIncorrect =
                        isCurrentQuestionAnswered &&
                        ((isCurrentQuestionMC &&
                          isOptionAnswered &&
                          !option.isCorrect) ||
                          (isCurrentQuestionMCS &&
                            ((isOptionAnswered && !option.isCorrect) ||
                              (!isOptionAnswered && option.isCorrect))))

                      const isOptionSelectable =
                        !isPreviewing &&
                        !isCurrentQuestionAnswered &&
                        ((isCurrentQuestionMC && !isOptionSelected) ||
                          isCurrentQuestionMCS)

                      return (
                        <React.Fragment key={option.id}>
                          <div
                            className={classNames(styles.option, {
                              [styles.selectable]: isOptionSelectable,
                              [styles.selected]: isOptionSelected,
                              [styles.correct]: isOptionAnsweredCorrect,
                              [styles.incorrect]: isOptionAnsweredIncorrect,
                            })}
                            onClick={() =>
                              isCurrentQuestionMC
                                ? handleMcSelectOption(
                                    option.id as string,
                                    option,
                                  )
                                : isCurrentQuestionMCS
                                  ? handleMcsSelectOption(
                                      option.id as string,
                                      option,
                                    )
                                  : null
                            }
                          >
                            <div className={styles.optionNumber}>
                              {isOptionAnsweredCorrect ? (
                                <CheckOutlined />
                              ) : isOptionAnsweredIncorrect ? (
                                <CloseOutlined />
                              ) : (
                                upperCase(
                                  String.fromCharCode(
                                    'a'.charCodeAt(0) + index,
                                  ),
                                )
                              )}
                            </div>
                            <div className={styles.optionLabel}>
                              {option.text}
                              {isPreviewing &&
                                isCurrentQuestionAnswered &&
                                !isOptionAnswered &&
                                ` (user not selected correct)`}
                              {isPreviewing &&
                                isCurrentQuestionAnswered &&
                                isOptionAnswered &&
                                ` (user selected incorrect)`}
                            </div>
                          </div>
                        </React.Fragment>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        {isShowTaskResult && (
          <div className={styles.summary}>
            <div className={styles.bgLayer}>
              <Image src={imgResultBg} alt="" />
            </div>
            <div className={styles.contentLayer}>
              <div className={styles.contentHeading}>
                <div className={styles.summaryTitle}>{`You've made it!`}</div>
                <div className={styles.scoreAndMascot}>
                  <div className={styles.score}>
                    <div className={styles.progressWrapper}>
                      <AnimatedProgressProvider
                        valueStart={0}
                        valueEnd={correctAnsweredQuestionPercent ?? 0}
                        duration={1.4}
                        easingFunction={easeQuadInOut}
                        repeat={false}
                      >
                        {(value) => {
                          const roundedValue = Math.round(value)
                          const idCSS = `svg_${Date.now()}`
                          return (
                            <>
                              <CircularProgressbar
                                value={value}
                                strokeWidth={14}
                                /* This is important to include, because if you're fully managing the
            animation yourself, you'll want to disable the CSS animation. */
                                styles={{
                                  ...buildStyles({
                                    pathTransition: 'none',
                                    strokeLinecap: 'round',
                                    // pathColor: scoreColor,
                                    trailColor: '#f0f0f0',
                                  }),
                                  path: {
                                    stroke: `url(#${idCSS})`,
                                    height: '100%',
                                  },
                                }}
                              />
                              <GradientSVG
                                idCSS={idCSS}
                                startColor="#31D08E"
                                endColor="#3697E8"
                                rotation={334.39}
                              />
                            </>
                          )
                        }}
                      </AnimatedProgressProvider>
                      <div className={styles.progressText}>
                        <div className={styles.value}>
                          {Math.round(correctAnsweredQuestionPercent)}
                          <span className={styles.unit}>%</span>
                        </div>
                        <div className={styles.label}>{`Score`}</div>
                      </div>
                    </div>
                  </div>
                  <div className={styles.mascot}>
                    <div className={styles.mascotWords}>
                      <Image src={imgResultMascotWordsBg} alt="" />
                      <div className={styles.mascotWordsText}>
                        <div className={styles.mascotWordsTextTitle}>
                          {`${correctAnsweredQuestionCount} correct answers (${correctAnsweredQuestionPercent}%)`}
                        </div>
                        <div className={styles.mascotWordsTextEncourage}>
                          {`Keep going!`}
                        </div>
                      </div>
                    </div>
                    <div className={styles.mascotImage}>
                      <Image src={imgResultMascot} alt="" />
                    </div>
                  </div>
                </div>
              </div>
              <div className={styles.contentMain}>
                <div className={styles.questionResultListWrapper}>
                  <div className={styles.questionResultList}>
                    {questionsSorted.map((question, index) => {
                      const isQuestionAnswered = userAnswers[index]?.answered
                      const isQuestionAnsweredCorrect =
                        isQuestionAnswered &&
                        question.options
                          ?.filter((option) => option.isCorrect)
                          ?.every((option) =>
                            userAnswers[index]?.answered?.includes(
                              option.id as string,
                            ),
                          )
                      const isQuestionAnsweredIncorrect =
                        isQuestionAnswered &&
                        !question.options
                          ?.filter((option) => option.isCorrect)
                          ?.every((option) =>
                            userAnswers[index]?.answered?.includes(
                              option.id as string,
                            ),
                          )
                      return (
                        <div
                          className={classNames(styles.questionResultItem, {
                            [styles.correct]: isQuestionAnsweredCorrect,
                            [styles.incorrect]: isQuestionAnsweredIncorrect,
                          })}
                          key={index}
                        >
                          <div className={styles.questionResultHeading}>
                            <div className={styles.questionResultNumber}>
                              {`📌 QUESTION ${index + 1}`}
                            </div>
                            <div className={styles.questionResult}>
                              <div className={styles.questionResultIcon}>
                                {isQuestionAnsweredCorrect ? (
                                  <CheckOutlined />
                                ) : isQuestionAnsweredIncorrect ? (
                                  <CloseOutlined />
                                ) : null}
                              </div>
                              <div className={styles.questionResultLabel}>
                                {isQuestionAnsweredCorrect
                                  ? `Correct`
                                  : isQuestionAnsweredIncorrect
                                    ? `Incorrect`
                                    : null}
                              </div>
                            </div>
                          </div>
                          <div className={styles.questionResultMain}>
                            <div className={styles.questionResultTitle}>
                              {question.question}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
              {!breakpoints.isMobile && resultContentTrailing}
            </div>
            {breakpoints.isMobile && resultContentTrailing}
          </div>
        )}
      </div>
      {!isShowTaskResult && (
        <div className={styles.footer}>
          <div className={styles.markButtonGroup}>
            {isPreviewing ? (
              <>
                {currentQuestionIndex !== 0 && (
                  <Button onClick={handlePreviewPrev}>Prev</Button>
                )}
                {(currentQuestionIndex !== questionTotal - 1 ||
                  isTaskCompleted) && (
                  <Button
                    type="primary"
                    icon={<RightCircleOutlined />}
                    onClick={
                      currentQuestionIndex !== questionTotal - 1
                        ? handlePreviewNext
                        : handlePreviewShowResult
                    }
                  >
                    Next
                  </Button>
                )}
              </>
            ) : isCurrentQuestionAnswered ? (
              <Button
                type="primary"
                icon={<RightCircleOutlined />}
                onClick={handleNextQuestion}
              >
                CONTINUE
              </Button>
            ) : (
              <Button
                type="primary"
                icon={<RightCircleOutlined />}
                onClick={handleSubmitAnswer}
              >
                SUBMIT
              </Button>
            )}
          </div>
        </div>
      )}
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

export default TaskQuiz
