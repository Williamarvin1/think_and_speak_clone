import React from 'react'
import styles from './PageTitle.module.scss'
import { useSelector } from 'react-redux'
import { AppState } from '~/redux/store'
import { selectWords } from '~/redux/words/slice'
import { useRouter } from 'next/router'
import { listDataTouring, WORD_TYPE_ARCHIVED } from '~/constant/words'
import { selectTour } from '~/redux/tour/slice'

interface Props {}

const PageTitle: React.FC<Props> = ({}) => {
  const router = useRouter()
  const { type } = router.query

  const list = useSelector(selectWords).practiceWords

  const { isTouringAppNav, isTouringAppPage } = useSelector(selectTour)
  const isTourOpen = isTouringAppNav || isTouringAppPage

  const listDataShow = isTourOpen ? listDataTouring : list

  return (
    <div className={styles.pageTitle}>
      {WORD_TYPE_ARCHIVED === type ? `Your Library` : `Word List`} (
      {listDataShow.length})
    </div>
  )
}

export default PageTitle
