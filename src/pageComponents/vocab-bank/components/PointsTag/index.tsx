import React from 'react'
import styles from './index.module.scss'
import classNames from 'classnames'

export interface PointsTagProps {
  icon?: React.ReactNode | boolean
  content?: React.ReactNode
  size?: 'lg' | 'md' | 'sm'
  children?: React.ReactNode
}

export default function PointsTag(props: PointsTagProps) {
  const { icon = true, content, size, children } = props

  const styleSize = 'lg' === size ? styles.lg : 'sm' === size ? styles.sm : ''

  return (
    <div className={classNames(styles.tag, styleSize)}>
      {children || (
        <>
          {'boolean' === typeof icon
            ? icon && <div className={styles.icon}>{`⚡`}</div>
            : icon}
          <div className={styles.content}>{content}</div>
        </>
      )}
    </div>
  )
}
