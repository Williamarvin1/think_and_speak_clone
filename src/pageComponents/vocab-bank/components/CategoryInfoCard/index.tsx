import React, { useMemo } from 'react'
import styles from './index.module.scss'
import { CalendarOutlined, ClockCircleFilled } from '@ant-design/icons'
import { Progress } from 'antd'
import { useSelector } from 'react-redux'
import { selectVocabBank } from '../../slice'
import { format, intervalToDuration, parse } from 'date-fns'
import PointsTag from '../PointsTag'

const placeholder = '-'

export default React.memo(function CategoryInfoCard() {
  const { detailData, detailSubListData } = useSelector(selectVocabBank)

  const points = detailSubListData?.reduce((acc, v) => acc + v.awardPoint, 0)

  const completedListData = detailSubListData?.filter((item) => {
    const wordsCompleted = item.wordCompleted
    const wordsTotal = item.wordTotal
    const wordsRequired = item.completeRequireWords

    const isCompleted =
      wordsCompleted &&
      ((wordsTotal && wordsCompleted >= wordsTotal) ||
        (wordsRequired && wordsCompleted >= wordsRequired))
    return isCompleted
  })
  const total = detailSubListData?.length || 0
  const completed = completedListData?.length || 0
  // const completedPercentInt = 0 === total ? 0 : (completed / total) * 100
  const completedPercentInt = detailData?.progress || 0

  // const lastPracticeTimeFormatted = useMemo(() => {
  //   let lastPracticeTimeDate: Date | null = null
  //   detailSubListData.forEach((item) => {
  //     try {
  //       const date = parse(
  //         item.lastPractice || '',
  //         `yyyy-MM-dd'T'HH:mm:ss`,
  //         new Date(),
  //       )
  //       if (
  //         (!Number.isNaN(date.getTime()) && !lastPracticeTimeDate) ||
  //         (lastPracticeTimeDate?.getTime() ?? -Infinity) < date.getTime()
  //       ) {
  //         lastPracticeTimeDate = date
  //       }
  //     } catch (err: any) {}
  //   })
  //   if (!lastPracticeTimeDate) {
  //     return null
  //   }
  //   return format(lastPracticeTimeDate, 'yyyy-MM-dd HH:mm')
  // }, [detailSubListData])
  const lastPracticeTimeFormatted = useMemo(() => {
    try {
      const date = parse(
        detailData?.lastPractice || '',
        `yyyy-MM-dd'T'HH:mm:ss`,
        new Date(),
      )
      return format(date, 'yyyy-MM-dd HH:mm')
    } catch (err: any) {}
    return null
  }, [detailData?.lastPractice])

  // const timeSpentSec = useMemo(() => {
  //   const timeSpentSec = 0
  //   detailSubListData.forEach((item) => {})
  //   return timeSpentSec
  // }, [detailSubListData])
  // const timeSpentDuration = intervalToDuration({
  //   start: new Date(),
  //   end: new Date(Date.now() + timeSpentSec * 1000),
  // })
  // const timeSpentHours =
  //   (timeSpentDuration.years || 0) * 365 * 24 +
  //   (timeSpentDuration.months || 0) * 30 * 24 +
  //   (timeSpentDuration.days || 0) * 24 +
  //   (timeSpentDuration.hours || 0)
  // const timeSpentFormatted = `${timeSpentHours}:${timeSpentDuration.minutes}:${timeSpentDuration.seconds}`
  const timeSpentFormatted = detailData?.timeSpent

  return (
    <div className={styles.card}>
      <div className={styles.layout}>
        <div className={styles.info}>
          <div className={`flex gap-4`}>
            <div
              className={`flex-none w-[100px] h-[128px] bg-[#white] rounded-xl overflow-hidden`}
            >
              {detailData?.imagePath && (
                <img
                  className={`w-full h-full object-contain`}
                  src={detailData.imagePath}
                  alt=""
                />
              )}
            </div>
            <div className={`flex-auto`}>
              <div className={`flex flex-col gap-3`}>
                <div className={`flex flex-col gap-1`}>
                  <div className={styles['text-primary']}>
                    {detailData?.name || placeholder}
                  </div>
                  <div className={styles['text-secondary']}>
                    <span
                      className={styles['text-highlight']}
                    >{`${completed}/${total}`}</span>
                    {` `}
                    <span>{`Level`}</span>
                  </div>
                </div>
                {/* <div className={styles.introduction}>
                  {`Very simple introduction about this part?`}
                </div> */}
              </div>
            </div>
          </div>
          {/* <div className={styles.progress}>
            <Progress
              type="dashboard"
              percent={completedPercentInt}
              size={100}
              strokeColor="#2ED359"
              strokeWidth={6}
              trailColor="#E3FFEA"
              gapPosition="right"
              gapDegree={120}
            />
          </div> */}
          <div className={styles.points}>
            <PointsTag content={points} />
          </div>
        </div>
        <div className={styles.desc}>
          <div className={styles.item}>
            <div className={styles.layout}>
              <div className={styles.icon}>
                <CalendarOutlined />
              </div>
              <div className={styles.label}>{`Last Practice:`}</div>
              <div>{lastPracticeTimeFormatted || placeholder}</div>
            </div>
          </div>
          <div className={styles.item}>
            <div className={styles.layout}>
              <div className={styles.icon}>
                <ClockCircleFilled />
              </div>
              <div className={styles.label}>{`Time Spent:`}</div>
              <div>{timeSpentFormatted || placeholder}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
})
