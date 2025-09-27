import React from 'react'
import styles from './LessonTag.module.scss'
import classNames from 'classnames'

interface Props {
  className?: string
  children: React.ReactNode
}

const LessonTag: React.FC<Props> = ({ className, children }) => {
  return (
    <div className={classNames(styles.lessonTag, className)}>{children}</div>
  )
}

export default LessonTag
