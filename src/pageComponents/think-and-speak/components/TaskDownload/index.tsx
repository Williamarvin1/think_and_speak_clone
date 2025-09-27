import React, { useEffect, useState } from 'react'
import styles from './index.module.scss'
import Button from '../Button'
import {
  CloudDownloadOutlined,
  LeftOutlined,
  RightCircleOutlined,
  RightOutlined,
} from '@ant-design/icons'
import { Document, Page, pdfjs } from 'react-pdf'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import {
  useCallGetTaskContent,
  useCallUpdateTaskStatus,
  useCallGetTaskWithUserData,
} from '~/api/call/studentPlatform/callThinkAndSpeakApi'
import { message } from 'antd'
import { TaskContentDownload } from '../../type'
import { TaskStatus } from '../../constant'
import classNames from 'classnames'
import PreviewControlVisible from '~/components/StudentLayout/PreviewControlVisible'
import { useSelector } from 'react-redux'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'

if ('undefined' !== typeof window) {
  try {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url,
    ).toString()
  } catch (err) {
    message.error({ content: `Fail to load PDF viewer` })
    console.log('pdfjs.GlobalWorkerOptions.workerSrc', err)
  }
}

export interface TaskDownloadProps {
  taskId?: number
  taskName?: string
  onAfterSkip?: Function
  onAfterNext?: Function
}

const TaskDownload = (props: TaskDownloadProps) => {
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

  const taskContent = dataTaskContent?.content as TaskContentDownload

  const taskTitle = dataTaskContent?.taskName || taskName
  // const resourceUrl = `https://portal-local.sgp1.digitaloceanspaces.com/public/customer/1/1755588928604_RECEIPT%20SAMPLE.pdf`
  const resourceUrl = taskContent?.downloadUrl
  const resourceName = taskContent?.fileName

  const isTaskCompleted =
    dataTaskWithUserData?.status === TaskStatus.Pass.key ||
    dataTaskWithUserData?.status === TaskStatus.Skip.key

  const [isResourceLoaded, setIsResourceLoaded] = useState(false)
  const isResourceLoading = !!resourceUrl && !isResourceLoaded

  const [currentPage, setCurrentPage] = useState(0)
  const [totalPage, setTotalPage] = useState(0)

  const handleDocumentLoadSuccess = (document: any) => {
    console.log('handleDocumentLoadSuccess', document)
    setIsResourceLoaded(true)
    setCurrentPage(1)
    setTotalPage(document.numPages)
  }

  const handleDocumentLoadError = (error: any) => {
    console.log('handleDocumentLoadError', error)
    setIsResourceLoaded(true)
    setCurrentPage(0)
    setTotalPage(0)
  }

  const handlePrevPage = () => {
    setCurrentPage(currentPage - 1)
  }
  const handleNextPage = () => {
    setCurrentPage(currentPage + 1)
  }

  const handleDownload = () => {
    if (!resourceUrl) {
      return
    }

    // window.open(resourceUrl, '_blank')

    const link = document.createElement('a')
    link.href = resourceUrl
    link.target = '_blank'
    link.download = resourceName || resourceUrl.split('/').pop() || ''
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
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
        <div className={styles.contentWrapper}>
          <div className={styles.content}>
            <div className={styles.layout}>
              <div className={styles.previewWrapper}>
                {resourceUrl && (
                  <Document
                    className={styles.previewer}
                    file={resourceUrl}
                    onLoadSuccess={handleDocumentLoadSuccess}
                    onLoadError={handleDocumentLoadError}
                  >
                    <Page pageNumber={currentPage} />
                  </Document>
                )}
                <div className={styles.pageControls}>
                  <button
                    disabled={currentPage <= 1}
                    onClick={handlePrevPage}
                    title="Previous Page"
                  >
                    <LeftOutlined />
                  </button>
                  <span>
                    {currentPage} / {totalPage}
                  </span>
                  <button
                    disabled={currentPage === totalPage}
                    onClick={handleNextPage}
                    title="Next Page"
                  >
                    <RightOutlined />
                  </button>
                </div>
                <LoadingOverlay isLoading={isResourceLoading} />
              </div>
              {/* <div className={`flex justify-center`}>
                <Button
                  type="primary"
                  icon={<CloudDownloadOutlined />}
                  onClick={handleDownload}
                >
                  DOWNLOAD
                </Button>
              </div> */}
            </div>
          </div>
        </div>
      </div>
      <PreviewControlVisible>
        <div className={styles.footer}>
          <div className={styles.markButtonGroup}>
            {/* <Button onClick={handleSkip}>MARK INCOMPLETE</Button> */}
            <Button icon={<CloudDownloadOutlined />} onClick={handleDownload}>
              DOWNLOAD
            </Button>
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
          isLoadingGetTaskContent ||
          isLoadingGetTaskWithUserData ||
          isLoadingUpdateTaskStatus
        }
      />
    </div>
  )
}

export default TaskDownload
