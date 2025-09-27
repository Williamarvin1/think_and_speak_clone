import React, { SyntheticEvent, useEffect, useState } from 'react'
import styles from './index.module.scss'
import Button from '../Button'
import { RightCircleOutlined } from '@ant-design/icons'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import {
  useCallGetTaskContent,
  useCallUpdateTaskStatus,
  useCallGetTaskWithUserData,
} from '~/api/call/studentPlatform/callThinkAndSpeakApi'
import { message } from 'antd'
import { TaskContentExternal } from '../../type'
import { TaskStatus } from '../../constant'
import classNames from 'classnames'
import PreviewControlVisible from '~/components/StudentLayout/PreviewControlVisible'
import { useSelector } from 'react-redux'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'

export interface TaskExternalProps {
  taskId?: number
  taskName?: string
  onAfterSkip?: Function
  onAfterNext?: Function
}

const TaskExternal = (props: TaskExternalProps) => {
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

  const { isPreviewing } = useSelector(selectAppStudentPlatform)

  const taskContent = dataTaskContent?.content as TaskContentExternal

  const taskTitle = dataTaskContent?.taskName || taskName
  // const externalUrl = `https://echocubes.h5p.com/content/1292174258896413099/embed`
  const externalUrl = taskContent?.externalUrl

  const isTaskCompleted =
    dataTaskWithUserData?.status === TaskStatus.Pass.key ||
    dataTaskWithUserData?.status === TaskStatus.Skip.key

  const [isIframeLoaded, setIsIframeLoaded] = useState(false)
  const isIframeLoading = !!externalUrl && !isIframeLoaded

  const handleIframeLoad = (e: SyntheticEvent<HTMLIFrameElement, Event>) => {
    console.log('handleIframeLoad', e)
    setIsIframeLoaded(true)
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
        <iframe
          className={styles.iframe}
          src={externalUrl}
          onLoad={handleIframeLoad}
        ></iframe>
      </div>
      <PreviewControlVisible>
        <div className={styles.footer}>
          <div className={styles.markButtonGroup}>
            <Button onClick={handleSkip}>MARK INCOMPLETE</Button>
            <Button
              type="primary"
              icon={<RightCircleOutlined />}
              onClick={handleNext}
            >
              CONTINUE
            </Button>
          </div>
        </div>
      </PreviewControlVisible>
      <LoadingOverlay
        isLoading={
          isIframeLoading ||
          isLoadingGetTaskContent ||
          isLoadingGetTaskWithUserData ||
          isLoadingUpdateTaskStatus
        }
      />
    </div>
  )
}

export default TaskExternal
