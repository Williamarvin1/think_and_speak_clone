import React, { ReactNode } from 'react'
import styles from './index.module.scss'
import { Badge } from 'antd'
import { scoreLevels } from '~/constant/speakExercise'

interface Props {
  score: number
  content?: ReactNode
}

export default function ScoreBadge({ score, content }: Props) {
  const scoreInt = Number.parseInt(score.toString())
  const scoreLevel = scoreLevels.find(
    ({ min, max }) => scoreInt >= min && scoreInt <= max,
  )
  return (
    <Badge
      className={`text-nowrap`}
      color={scoreLevel?.color}
      text={content || score.toString()}
    />
  )
}
