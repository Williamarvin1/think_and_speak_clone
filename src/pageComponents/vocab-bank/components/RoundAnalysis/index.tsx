import React, { useMemo } from 'react'
import styles from './index.module.scss'
import classNames from 'classnames'
import { Divider, Progress, Skeleton, Table, TableProps } from 'antd'
import { roundResultScoreDefns } from '../../constant'
import { random } from 'lodash'
import AssessScore from '~/components/AssessScore'
import useBreakpoints from '~/hooks/useBreakpoints'
import { useSelector } from 'react-redux'
import { selectVocabBank } from '../../slice'

const getAssessColorByScore = (score: number) => {
  const assessStyles = [
    { color: '#00c4a4', min: 91, max: 100 },
    { color: '#8eb42e', min: 71, max: 90 },
    { color: '#e6c000', min: 61, max: 70 },
    { color: '#ff8200', min: 51, max: 60 },
    { color: '#ff0000', min: 1, max: 50 },
    { color: '#b6c7cd', min: 0, max: 0 },
  ]
  return assessStyles.find(
    ({ min, max }) => Math.floor(score) >= min && Math.floor(score) <= max,
  )?.color
}

export interface RoundAnalysisProps {
  className?: string
  isLoading?: boolean
}

const RoundAnalysis = (props: RoundAnalysisProps) => {
  const { className, isLoading } = props

  const breakpoints = useBreakpoints()

  const { practiceRoundResult } = useSelector(selectVocabBank)

  const amountFinished = practiceRoundResult?.finishWords
  // const amountTotal = practiceRoundResult?.wordsNum
  const amountTotal = practiceRoundResult?.totalWords
  const isValidAmountFinished =
    'number' === typeof amountFinished && !Number.isNaN(amountFinished)
  const isValidAmountTotal =
    'number' === typeof amountTotal &&
    !Number.isNaN(amountTotal) &&
    !!amountTotal
  const progressPercentFloat =
    isValidAmountFinished && isValidAmountTotal
      ? amountFinished / amountTotal
      : 0
  const progressPercent = Math.floor(progressPercentFloat * 100)

  const scoreAverage = practiceRoundResult?.pronAvg
  const attemptAverage = practiceRoundResult?.attemptAvg

  const assessmentScores = useMemo(() => {
    return roundResultScoreDefns.map(({ dataKey, label }) => {
      // const value = random(0, 100, false)
      const value = practiceRoundResult?.[dataKey]
      return {
        label,
        value,
      }
    })
  }, [practiceRoundResult])

  const rows = breakpoints.isMobile
    ? Array.from({ length: 3 })
    : Array.from({ length: 2 })
  const columns: TableProps<any>['columns'] = breakpoints.isMobile
    ? [
        {
          key: 'Task',
          title: null,
          align: 'right',
          width: 100,
          render(value, record, index) {
            // return 'asd'
            return ['Usage', 'Spelling', 'Dictation'][index]
          },
        },
        {
          key: 'Top',
          title: `Top`,
          align: 'center',
          width: 200,
          render(value, record, index) {
            // return 'qwe'
            return [
              practiceRoundResult?.usageTop,
              practiceRoundResult?.spellingTop,
              practiceRoundResult?.guessTop,
            ][index]
          },
        },
        {
          key: 'Lowest',
          title: `Lowest`,
          align: 'center',
          width: 200,
          render(value, record, index) {
            // return 'zxc'
            return [
              practiceRoundResult?.usageLowest,
              practiceRoundResult?.spellingLowest,
              practiceRoundResult?.guessLowest,
            ][index]
          },
        },
      ]
    : [
        {
          key: 'Type',
          title: null,
          align: 'right',
          width: 100,
          render(value, record, index) {
            // return 'asd'
            return ['Top', 'Lowest'][index]
          },
        },
        {
          key: 'TaskUsage',
          title: `Usage`,
          align: 'center',
          width: 200,
          render(value, record, index) {
            // return 'qwe'
            return [
              practiceRoundResult?.usageTop,
              practiceRoundResult?.usageLowest,
            ][index]
          },
        },
        {
          key: 'TaskSpelling',
          title: `Spelling`,
          align: 'center',
          width: 200,
          render(value, record, index) {
            // return 'zxc'
            return [
              practiceRoundResult?.spellingTop,
              practiceRoundResult?.spellingLowest,
            ][index]
          },
        },
        {
          key: 'TaskDictation',
          title: `Dictation`,
          align: 'center',
          width: 200,
          render(value, record, index) {
            // return 'uio'
            return [
              practiceRoundResult?.guessTop,
              practiceRoundResult?.guessLowest,
            ][index]
          },
        },
      ]

  return (
    <div className={classNames(styles.container, className)}>
      <div className={styles.layout}>
        <div className={styles.heading}>
          <div className={styles.title}>{`Word Performance Analysis`}</div>
        </div>
        <Divider className={`m-0`} type="horizontal" />
        <div className={styles.main}>
          {isLoading ? (
            <Skeleton active />
          ) : (
            <ul className={styles.analysisList}>
              <li className={styles.item}>
                <div className={styles.layout}>
                  <div className={styles.label}>
                    {`Practice Progress within the word level: `}
                  </div>
                  <div className={styles.progress}>
                    <div className={styles.layout}>
                      <div className={styles.main}>
                        <Progress
                          percent={progressPercent}
                          type="line"
                          showInfo={false}
                          strokeColor={getAssessColorByScore(30)}
                          trailColor="#D9D9D9"
                        />
                      </div>
                      <div className={styles.extra}>
                        <AssessScore
                          className={styles.scoreValue}
                          score={progressPercent}
                        >{`${progressPercent}%`}</AssessScore>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
              <li className={styles.item}>
                <div className={styles.layout}>
                  <div className={styles.label}>
                    {`Average Pronunciation Score across all words in this round: `}
                    <AssessScore
                      className={styles.scoreValue}
                      score={scoreAverage || 0}
                    >
                      {scoreAverage || 0}
                    </AssessScore>
                  </div>
                  <div className={styles.assessList}>
                    {assessmentScores.map((v) => {
                      return (
                        <React.Fragment key={v.label}>
                          <div className={styles.itemWrapper}>
                            <div className={styles.item}>
                              <span>{v.label}</span>:{' '}
                              <AssessScore
                                className={styles.scoreValue}
                                score={v.value || 0}
                              >
                                {v.value || 0}
                              </AssessScore>
                            </div>
                          </div>
                        </React.Fragment>
                      )
                    })}
                  </div>
                </div>
              </li>
              <li className={styles.item}>
                <div className={styles.layout}>
                  <div className={styles.label}>
                    {`Average number of attempts: `}
                    <AssessScore
                      className={styles.scoreValue}
                      score={attemptAverage || 0}
                    >
                      {attemptAverage || 0}
                    </AssessScore>
                  </div>
                  <div className={styles.taskTable}>
                    <div className={styles.layout}>
                      <div className={styles.heading}>
                        <div className={styles.title}>
                          {`Top and Lowest Words`}
                        </div>
                      </div>
                      <div className={styles.main}>
                        <Table
                          // tableLayout="fixed"
                          columns={columns}
                          dataSource={rows}
                          pagination={false}
                          bordered={false}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

export default RoundAnalysis
