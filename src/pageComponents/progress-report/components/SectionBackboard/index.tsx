import React from 'react'
import styles from './index.module.scss'
import classNames from 'classnames'

export interface SectionBackboardProps {
  className?: string
  children?: React.ReactNode
  shadow?: boolean
}

const SectionBackboard = (props: SectionBackboardProps) => {
  const { className, children, shadow = true } = props

  const rootClassName = classNames(className, styles.root, {
    [styles.shadow]: shadow,
  })

  return <div className={rootClassName}>{children}</div>
}

export default SectionBackboard
