import React from 'react'
import styles from './index.module.scss'
import { useSelector } from 'react-redux'
import { selectLesson } from '~/redux/lesson/slice'

interface Props {}

export default function PageTitle({}: Props) {
  const { listPagination } = useSelector(selectLesson)

  return (
    <div className={styles.pageTitle}>Lesson List ({listPagination.total})</div>
  )
}
