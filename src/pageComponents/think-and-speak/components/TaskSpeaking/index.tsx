import React, { useCallback, useEffect, useState } from 'react'
import styles from './index.module.scss'
import Button from '../Button'
import { RightCircleOutlined } from '@ant-design/icons'
import ChatBox from '~/pageComponents/chat/ChatBox'
import { useDispatch, useSelector } from 'react-redux'
import { useCallGetLessonContent } from '~/api/call/speakExercise/callSpeakExerciseApi'
import { AppState } from '~/redux/store'
import {
  exerciseAction,
  initialState,
  selectExercise,
  selectLessonContent,
} from '~/redux/exercise/slice'
import { userAction } from '~/redux/user/userSlice'
import { message, Tooltip } from 'antd'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { useLatest } from 'react-use'
import {
  useCallGetTaskContent,
  useCallUpdateTaskStatus,
  useCallGetTaskWithUserData,
} from '~/api/call/studentPlatform/callThinkAndSpeakApi'
import { TaskContentSpeaking } from '../../type'
import { TaskStatus } from '../../constant'
import classNames from 'classnames'
import { ResultIcon } from '~/assets/icons/ResultIcon'
import { useRouter } from 'next/router'
import { RoutePatterns } from '~/constant/app'
import useBreakpoints from '~/hooks/useBreakpoints'

export interface TaskSpeakingProps {
  taskId?: number
  taskName?: string
  onAfterSkip?: Function
  onAfterNext?: Function
}

const TaskSpeaking = (props: TaskSpeakingProps) => {
  const { taskId, taskName, onAfterSkip, onAfterNext } = props

  const breakpoints = useBreakpoints()
  const router = useRouter()
  const dispatch = useDispatch()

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

  const { callGetLessonContent, isLoading: isLoadingGetLessonContent } =
    useCallGetLessonContent()

  const { tokenStudentPlatform } = useSelector((state: AppState) => state.user)
  const lessonContent = useSelector(selectLessonContent)

  const { overallSpeakAssessDialog } = useSelector(selectExercise)
  const overallSpeakAssessDialogOpen = overallSpeakAssessDialog.open

  const [isTaskCompleted, setIsTaskCompleted] = useState(false)

  const taskContent = dataTaskContent?.content as TaskContentSpeaking

  const taskTitle = dataTaskContent?.taskName || taskName
  const lessonId = taskContent?.contentId
  const practiceCount = lessonContent?.practiceCount || 0
  const maxAttempts = lessonContent?.maxAttempts || 0
  const isAbleToPracticeAgain =
    maxAttempts > 0 ? practiceCount < maxAttempts : true

  // const isTaskCompleted =
  //   dataTaskWithUserData?.status === TaskStatus.Pass.key ||
  //   dataTaskWithUserData?.status === TaskStatus.Skip.key

  const markIncomplete = async () => {
    if (isTaskCompleted) {
      return
    }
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
      setIsTaskCompleted(true)
    } catch (err: any) {
      console.log(`markIncomplete`, err)
      message.error({ content: err.message || `Request failed`, key: msgKey })
    }
  }

  const markComplete = async () => {
    const isTaskCompleted =
      dataTaskWithUserData?.status === TaskStatus.Pass.key ||
      dataTaskWithUserData?.status === TaskStatus.Skip.key
    if (isTaskCompleted) {
      setIsTaskCompleted(true)
      return
    }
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
      setIsTaskCompleted(true)
    } catch (err: any) {
      console.log(`markComplete`, err)
      message.error({ content: err.message || `Request failed`, key: msgKey })
    }
  }
  const latestMarkComplete = useLatest(markComplete)

  const handleSkip = async () => {
    markIncomplete().then(() => {
      onAfterSkip?.()
    })
  }

  const handleTryAgain = () => {
    dispatch(exerciseAction.setPracticeAgainProps({ open: true }))
  }
  const handleWordList = () => {
    router.push({
      pathname: RoutePatterns.WrongWordsList,
      query: {
        lesson: `lesson_${lessonId}`,
      },
    })
  }
  const handleViewResult = () => {
    dispatch(exerciseAction.toggleOverallSpeakAssessDialog(true))
  }

  // listen chatbox next lesson click
  const handleNext = () => {
    if (!isTaskCompleted) {
      return
    }
    onAfterNext?.()
  }

  const handlePracticeDone = useCallback(() => {
    latestMarkComplete.current()
  }, [latestMarkComplete])

  const handlePracticeAgain = useCallback(() => {
    setIsTaskCompleted(false)
  }, [])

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
        // if (
        //   data?.status === TaskStatus.Pass.key ||
        //   data?.status === TaskStatus.Skip.key
        // ) {
        //   setIsTaskCompleted(true)
        // }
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
    if (tokenStudentPlatform && lessonId) {
      dispatch(userAction.setSpeakExerciseToken(tokenStudentPlatform))
    }
  }, [dispatch, tokenStudentPlatform, lessonId])

  useEffect(() => {
    const fetchData = async () => {
      const reqId = Date.now().toString()
      try {
        const reqData = {
          contentId: lessonId,
        }
        const result = await callGetLessonContent(reqData)
        console.log('callGetLessonContent', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          throw new Error(error?.message)
        }
      } catch (err: any) {
        message.error({ key: reqId, content: err?.message || `Request failed` })
      }
    }

    if (lessonId) {
      fetchData()
    }

    return () => {
      dispatch(exerciseAction.setState(initialState))
    }
  }, [callGetLessonContent, dispatch, lessonId])

  return (
    <div
      className={classNames(styles.root, {
        [styles.showingFooter]: isTaskCompleted,
      })}
    >
      <div className={styles.headerWrapper}>
        <div className={styles.header}>{taskTitle}</div>
      </div>
      <div className={styles.main}>
        {lessonContent && (
          <ChatBox
            insideThinkAndSpeak={true}
            alwaysHideHeader={true}
            alwaysHideFooter={isTaskCompleted}
            customNextAction={handleNext}
            onPracticeDone={handlePracticeDone}
            onPracticeAgain={handlePracticeAgain}
          />
        )}
      </div>
      {isTaskCompleted && (
        <div className={styles.footer}>
          <div className={styles.markButtonGroup}>
            <Tooltip
              title={
                isAbleToPracticeAgain
                  ? ''
                  : `You have reached the maximum of attempts (${maxAttempts})`
              }
            >
              <Button
                onClick={handleTryAgain}
                disabled={!isAbleToPracticeAgain}
              >
                Try Again
                {maxAttempts > 0 ? ` (${practiceCount}/${maxAttempts})` : ''}
              </Button>
            </Tooltip>
            <Button onClick={handleWordList}>Word List</Button>
            {overallSpeakAssessDialogOpen ? (
              <Button
                type="primary"
                icon={<RightCircleOutlined />}
                onClick={handleNext}
              >
                CONTINUE
              </Button>
            ) : (
              <Button
                type="primary"
                icon={<ResultIcon />}
                onClick={handleViewResult}
              >
                {breakpoints.isDesktop ? 'View Result' : 'Result'}
              </Button>
            )}
          </div>
        </div>
      )}
      <LoadingOverlay isLoading={isLoadingGetLessonContent} />
    </div>
  )
}

export default TaskSpeaking
