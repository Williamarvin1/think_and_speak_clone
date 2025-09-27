import React, { useEffect, useMemo, useRef, useState } from 'react'
import styles from './index.module.scss'
import { Button, message, Modal } from 'antd'
import {
  GetProgressReportStudentLessonPracticesResponse,
  LessonProgress,
  useCallGetProgressReportStudentLessonPractices,
} from '~/api/call/adminPlatform/callSchoolApi'
import classNames from 'classnames'
import { useRouter } from 'next/router'
import AISummary from '~/pageComponents/chat/AISummary'
import { parse } from 'date-fns'
import { sentenceTranslationOptions } from '~/constant/speakExercise'
import { useSelector } from 'react-redux'
import { selectCmsProgressReport } from '~/redux/cmsProgressReport/slice'

const placeholder = '-'

const nonI18NOption = sentenceTranslationOptions.filter(
  (option) => !option.i18n,
)?.[0]
const originalLanguage = nonI18NOption?.value

export interface LessonFeedbackDialogProps {
  open: boolean
  onClose: () => any
  dataObj: LessonProgress | null
}

export default function LessonFeedbackDialog(props: LessonFeedbackDialogProps) {
  const { open, onClose, dataObj } = props

  // const router = useRouter()
  // const userId = Number.parseInt(String(router.query.userId))

  const { viewingStudentId: userId } = useSelector(selectCmsProgressReport)

  const [data, setData] = useState<
    GetProgressReportStudentLessonPracticesResponse['data'] | null
  >(null)
  const { call, isLoading } = useCallGetProgressReportStudentLessonPractices()

  const lessonTitle =
    `${['Lesson', dataObj?.sequence].filter((v) => v).join(' ')}: ` +
    dataObj?.name

  const practicesSorted = useMemo(() => {
    return (
      data
        ?.filter((item) => {
          return item.summary || item.suggestion
        })
        ?.map((item) => {
          try {
            const updateTimeTs = parse(
              item['updateTime'] as string,
              `yyyy-MM-dd'T'HH:mm:ss`,
              new Date(),
            ).getTime()
            return {
              ...item,
              updateTimeTs,
            }
          } catch (err: any) {}
          return item
        })
        ?.toSorted((a, b) => {
          const prevTime = a['updateTimeTs']
          const nextTime = b['updateTimeTs']
          if ('number' !== prevTime || 'number' !== nextTime) {
            return 0
          }
          return prevTime - nextTime
        }) || []
    )
  }, [data])
  const latestPractice = practicesSorted[practicesSorted.length - 1]
  // const isSummaryExist = latestPractice?.summary || latestPractice?.suggestion
  const summaryText = originalLanguage
    ? latestPractice?.summary?.[originalLanguage]
    : null
  const suggestionText = originalLanguage
    ? latestPractice?.suggestion?.[originalLanguage]
    : null

  useEffect(() => {
    const fetchData = async () => {
      const msgKey = Date.now().toString()
      if (!userId || !dataObj?.contentId) {
        return
      }
      try {
        const reqData = {
          schoolId: null,
          userId,
          contentId: dataObj?.contentId,
          startDate: null,
        }
        const result = await call(reqData)
        console.log('call', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          throw new Error(error?.message)
        }
        setData(Array.isArray(data) ? data : [])
      } catch (err: any) {
        console.log(`call err`, err)
        message.error({
          key: msgKey,
          content: err?.message || 'Request failed',
        })
        setData([])
      }
    }

    if (open && dataObj && !data && !isLoading) {
      fetchData()
    }
    if (!open) {
      setData(null)
    }
  }, [call, data, dataObj, isLoading, open, userId])

  useEffect(() => {
    if (!open) {
      setData(null)
    }
  }, [open])

  return (
    <Modal
      open={open}
      width={720}
      title={null}
      footer={null}
      closable={true}
      keyboard={false}
      mask={true}
      destroyOnClose={true}
      onCancel={onClose}
    >
      <div
        className={`px-2 pt-12 pb-6 text-[16px] font-medium leading-[24px] text-[#666]`}
      >
        <div
          className={`flex flex-col gap-4 px-4 pt-6 pb-8 border-[1px] border-solid border-[#0000001A] rounded-[8px]`}
        >
          <div>
            {`${lessonTitle}`}{' '}
            <span className={`text-[#000000D9]`}>{`Feedback`}</span>
          </div>
          <AISummary
            summaryContent={summaryText || placeholder}
            suggestionContent={suggestionText || placeholder}
            summaryDefaultOpen={true}
            suggestionDefaultOpen={true}
          />
        </div>
      </div>
    </Modal>
  )
}
