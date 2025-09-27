import React from 'react'
import styles from './index.module.scss'
import classNames from 'classnames'
import CheckIcon from '../../assets/icon/CheckIcon'
import { useSelector } from 'react-redux'
import { selectProgressReport } from '../../slice'
import { Skeleton } from 'antd'
import Image from 'next/image'
// import imgMascot from '~/assets/images/dashboard/dashboard_mascot_well_done.png'
import imgMascot from '~/assets/images/mascot/keep_it_up.png'

const placeholder = '-'

export interface ProgressRecordProps {}

const ProgressRecord = (props: ProgressRecordProps) => {
  const {} = props

  const { userDashboard, isLoadingUserDashboard } =
    useSelector(selectProgressReport)

  const studyDays = userDashboard?.studyDays || 0
  const studyMinutesInSeconds = userDashboard?.studyMinutes || 0
  const studentMinutesInMinutes = Math.ceil(studyMinutesInSeconds / 60)
  const spokenTimes = userDashboard?.spokenTimes || 0

  const masteredNums = userDashboard?.masteredNums || 0
  const points = masteredNums

  const studiedBook = userDashboard?.studiedBook || []

  return (
    <div className={styles.backboard}>
      <div className={styles.progressRecord}>
        <div className={styles.layout}>
          <div className={styles.heading}>
            <div className={styles.title}>{`Progress Record`}</div>
          </div>
          <div className={styles.main}>
            {isLoadingUserDashboard ? (
              <Skeleton active />
            ) : (
              <ul className={styles.list}>
                <li className={styles.item}>
                  <div className={styles.icon}>
                    <CheckIcon />
                  </div>
                  <div className={styles.content}>
                    I have studied for{' '}
                    <span className={styles.textHighlight}>{studyDays}</span>{' '}
                    days for a total of{' '}
                    <span className={styles.textHighlight}>
                      {studentMinutesInMinutes}
                    </span>{' '}
                    minutes, and have spoken a total of{' '}
                    <span className={styles.textHighlight}>{spokenTimes}</span>{' '}
                    times!
                  </div>
                </li>
                <li className={styles.item}>
                  <div className={styles.icon}>
                    <CheckIcon />
                  </div>
                  <div className={styles.content}>
                    I have mastered{' '}
                    <span className={styles.textHighlight}>{masteredNums}</span>{' '}
                    words in total and received{' '}
                    <span className={styles.textHighlight}>{points}</span>{' '}
                    points.
                  </div>
                </li>
                <li className={styles.item}>
                  <div className={styles.icon}>
                    <CheckIcon />
                  </div>
                  <div className={styles.content}>
                    I finished studying{' '}
                    <span className={styles.textHighlight}>
                      {studiedBook?.length ?? 0}
                    </span>{' '}
                    books{studiedBook?.length > 0 ? `: ` : `.`}
                    {studiedBook?.length > 0
                      ? studiedBook?.map((v, index) => {
                          return (
                            <span
                              key={index}
                              className={styles.textHighlight}
                            >{`“${v.name}”`}</span>
                          )
                        })
                      : null}
                  </div>
                </li>
              </ul>
            )}
          </div>
        </div>
        <div className={styles.mascot}>
          <Image width={120} src={imgMascot} alt="" />
        </div>
      </div>
    </div>
  )
}

export default ProgressRecord
