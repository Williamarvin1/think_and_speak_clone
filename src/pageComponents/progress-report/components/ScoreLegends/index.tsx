import React from 'react'
import styles from './index.module.scss'
import { Badge, Space } from 'antd'
import { scoreLevels } from '~/constant/speakExercise'
import useBreakpoints from '~/hooks/useBreakpoints'

export default function ScoreLegends() {
  const breakpoints = useBreakpoints()

  return (
    <Space
      size={breakpoints.isMobile ? 8 : 24}
      wrap
      className={`justify-center`}
    >
      {scoreLevels.toReversed().map(({ min, max, color }, index) => {
        return <Badge key={index} color={color} text={`${min}~${max}`} />
      })}
    </Space>
  )
}
