import React from 'react'
import styles from './index.module.scss'
import { Badge, Space } from 'antd'
import { scoreLevels } from '~/constant/speakExercise'

export default function ScoreLegends() {
  return (
    <Space>
      {scoreLevels.map(({ min, max, color }, index) => {
        return <Badge key={index} color={color} text={`${min}~${max}`} />
      })}
    </Space>
  )
}
