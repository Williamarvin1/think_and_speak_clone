import React, { useEffect, useMemo, useState } from 'react'
import styles from './index.module.scss'
import Button from '../Button'
import { RightCircleOutlined } from '@ant-design/icons'
import {
  useCallGetTaskContent,
  useCallUpdateTaskStatus,
  useCallGetTaskWithUserData,
  useCallUpdateTaskWithUserData,
} from '~/api/call/studentPlatform/callThinkAndSpeakApi'
import { message, Tooltip } from 'antd'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { TaskContentDragAndDrop, TaskPracticeDragAndDrop } from '../../type'
import { TaskStatus, TaskType } from '../../constant'
import classNames from 'classnames'
import { useSelector } from 'react-redux'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import PreviewControlVisible from '~/components/StudentLayout/PreviewControlVisible'
import DragAndDropQuiz, { Question, Answer } from '~/components/DragAndDropQuiz'

export interface TaskDragAndDropProps {
  taskId?: number
  taskName?: string
  onAfterSkip?: Function
  onAfterNext?: Function
}

const TaskDragAndDrop = (props: TaskDragAndDropProps) => {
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
  const {
    call: callUpdateTaskWithUserData,
    isLoading: isLoadingUpdateTaskWithUserData,
    data: dataUpdateTaskWithUserData,
  } = useCallUpdateTaskWithUserData()

  const { isPreviewing } = useSelector(selectAppStudentPlatform)

  const taskContent = dataTaskContent?.content as TaskContentDragAndDrop

  const taskTitle = dataTaskContent?.taskName || taskName

  const isTaskCompleted =
    dataTaskWithUserData?.status === TaskStatus.Pass.key ||
    dataTaskWithUserData?.status === TaskStatus.Skip.key

  // Test data for drag and drop quiz
  const [questions, setQuestions] = useState<Question[]>([])

  const [answers, setAnswers] = useState<Answer[]>([])
  const isAllQuestionsAnswered = useMemo(() => {
    return questions.every((question) => {
      const selectedAnswer = answers.find(
        (answer) => answer.selectedQuestionId === question.id,
      )
      return !!selectedAnswer
    })
  }, [questions, answers])

  const [isShowingResults, setIsShowingResults] = useState(false)

  const fetchUpdateTaskWithUserData = async (answers: Answer[]) => {
    const msgKey = Date.now().toString()
    try {
      const reqData = {
        taskId: taskId!,
        type: TaskType.DragAndDrop.key,
        data: answers,
      }
      const result = await callUpdateTaskWithUserData(reqData)
      console.log(`fetchUpdateTaskWithUserData`, reqData, result)
      const { statusCode, error, data } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
    } catch (err: any) {
      console.log(`fetchUpdateTaskWithUserData`, err)
      message.error({ content: err.message || `Request failed`, key: msgKey })
    }
  }

  const onAnswerChange = (
    changedAnswers: Answer[],
    currentAnswers: Answer[],
  ) => {
    console.log('Batch updating answers:', changedAnswers, currentAnswers)

    const nextAnswers = currentAnswers.map((answer) => {
      const changedAnswer = changedAnswers.find((a) => a.id === answer.id)
      return changedAnswer || answer
    })
    setAnswers(nextAnswers)

    fetchUpdateTaskWithUserData(nextAnswers)
  }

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
    // markComplete().then(() => {
    onAfterNext?.()
    // })
  }

  const handleTryAgain = () => {
    setIsShowingResults(false)

    const nextAnswers = answers.map((answer) => {
      return {
        ...answer,
        selectedQuestionId: undefined,
      }
    })
    setAnswers(nextAnswers)

    fetchUpdateTaskWithUserData(nextAnswers)
  }

  const handleSubmitAnswer = () => {
    setIsShowingResults(true)

    markComplete()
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

        const taskContent = data?.content as TaskContentDragAndDrop
        setQuestions(taskContent.questions ?? [])
        setAnswers(taskContent.answers ?? [])

        fetchTaskData()
      } catch (err: any) {
        console.log(`fetchTaskContent`, err)
        message.error({ content: err.message || `Request failed`, key: msgKey })
      }
    }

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

        const practices = (data?.practice?.practices ??
          []) as TaskPracticeDragAndDrop
        const practiceLatest = practices[0]
        const selectedAnswers = practiceLatest?.practice ?? []
        setAnswers((answers) => {
          const nextAnswers = answers.map((answer) => {
            const selectedAnswer = selectedAnswers.find(
              (a) => a.id === answer.id,
            )
            return {
              ...answer,
              selectedQuestionId: selectedAnswer?.selectedQuestionId,
            }
          })

          if (
            nextAnswers.every((answer) => answer.selectedQuestionId) &&
            TaskStatus.Pass.key === data?.status
          ) {
            setIsShowingResults(true)
          }

          return nextAnswers
        })
      } catch (err: any) {
        console.log(`fetchTaskData`, err)
        message.error({ content: err.message || `Request failed`, key: msgKey })
      }
    }

    if (!taskId) {
      return
    }
    fetchTaskContent()
  }, [taskId, callGetTaskContent, callGetTaskWithUserData])

  // useEffect(() => {
  //   const fetchTaskData = async () => {
  //     const msgKey = Date.now().toString()
  //     try {
  //       const reqData = { taskId: taskId! }
  //       const result = await callGetTaskWithUserData(reqData)
  //       console.log(`fetchTaskData`, reqData, result)
  //       const { statusCode, error, data } = result ?? {}
  //       if (200 !== statusCode || !data) {
  //         throw new Error(error?.message)
  //       }
  //     } catch (err: any) {
  //       console.log(`fetchTaskData`, err)
  //       message.error({ content: err.message || `Request failed`, key: msgKey })
  //     }
  //   }

  //   if (!taskId) {
  //     return
  //   }
  //   fetchTaskData()
  // }, [taskId, callGetTaskWithUserData])

  return (
    <div
      className={classNames(styles.root, {
        [styles.showingFooter]: !isPreviewing,
        [styles[`footerActions-2`]]: isShowingResults,
      })}
    >
      <div className={styles.headerWrapper}>
        <div className={styles.header}>{taskTitle}</div>
      </div>
      <div className={styles.main}>
        <div className={styles.content}>
          <DragAndDropQuiz
            questions={questions}
            answers={answers}
            isShowingResults={isShowingResults}
            onAnswerChange={onAnswerChange}
          />
        </div>
      </div>
      <PreviewControlVisible>
        <div className={styles.footer}>
          <div className={styles.markButtonGroup}>
            {/* <Button onClick={handleSkip}>MARK INCOMPLETE</Button> */}
            {isShowingResults ? (
              <>
                <Button onClick={handleTryAgain}>Try Again</Button>
                <Button
                  type="primary"
                  icon={<RightCircleOutlined />}
                  onClick={handleNext}
                >
                  Continue
                </Button>
              </>
            ) : (
              <Tooltip
                title={
                  !isAllQuestionsAnswered ? 'Please answer all questions' : ''
                }
              >
                <Button
                  type="primary"
                  onClick={handleSubmitAnswer}
                  disabled={!isAllQuestionsAnswered}
                >
                  Submit
                </Button>
              </Tooltip>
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

export default TaskDragAndDrop
