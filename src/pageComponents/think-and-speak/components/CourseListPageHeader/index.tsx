import React from 'react'
import styles from './index.module.scss'
import { useSelector } from 'react-redux'
import { selectTour } from '~/redux/tour/slice'
import { listDataTouring } from '~/constant/course'
import { selectThinkAndSpeak } from '../../slice'
import { moduleNameThinkAndSpeak } from '~/constant/app'

export interface PageHeaderProps {}

const PageHeader: React.FC<PageHeaderProps> = (props) => {
  const {} = props

  const { courseListPagination: listPagination } =
    useSelector(selectThinkAndSpeak)

  const { isTouringAppNav, isTouringAppPage } = useSelector(selectTour)
  const isTourOpen = isTouringAppNav || isTouringAppPage

  return (
    <div className={`${styles.pageHeader}`}>
      <div className={`${styles.pageHeaderMain}`}>
        <div className={styles.pageTitle}>
          {moduleNameThinkAndSpeak} (
          {isTourOpen ? listDataTouring?.length : listPagination.total})
        </div>
      </div>
    </div>
  )
}

export default PageHeader
