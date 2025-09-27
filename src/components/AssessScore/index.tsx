import React from 'react'
import styles from './index.module.scss'
import classNames from 'classnames'

const getAssessClassNameByScore = (score: number) => {
  const assessStyles = [
    { style: styles.assessBlue, min: 91, max: 100 },
    { style: styles.assessGreen, min: 71, max: 90 },
    { style: styles.assessYellow, min: 61, max: 70 },
    { style: styles.assessOrange, min: 51, max: 60 },
    { style: styles.assessRed, min: 1, max: 50 },
    { style: styles.assessGray, min: 0, max: 0 },
  ]
  return assessStyles.find(
    ({ min, max }) => Math.floor(score) >= min && Math.floor(score) <= max,
  )?.style
}

export interface AssessScoreProps {
  className?: string
  score: number
  children: React.ReactNode
}

const AssessScore = (props: AssessScoreProps) => {
  const { className, score, children } = props

  return (
    <span className={classNames(className, getAssessClassNameByScore(score))}>
      {children}
    </span>
  )
}

export default AssessScore
