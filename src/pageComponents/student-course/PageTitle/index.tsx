import React from 'react'
import styles from './index.module.scss'
import { useSelector } from 'react-redux'
import { selectCourse } from '~/redux/course/slice'
import { selectTour } from '~/redux/tour/slice'
import { listDataTouring } from '~/constant/course'
import { moduleNameSpeakingExercise } from '~/constant/app'

interface Props {}

export default function PageTitle({}: Props) {
  const { listPagination } = useSelector(selectCourse)

  const { isTouringAppNav, isTouringAppPage } = useSelector(selectTour)
  const isTourOpen = isTouringAppNav || isTouringAppPage

  return (
    <div className={styles.pageTitle}>
      {moduleNameSpeakingExercise} (
      {isTourOpen ? listDataTouring?.length : listPagination.total})
    </div>
  )
}
