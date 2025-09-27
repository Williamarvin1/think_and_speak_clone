import React from 'react'
import styles from './index.module.scss'
import { useSelector } from 'react-redux'
import { scriptsAction, selectScripts } from '~/redux/scripts/slice'
import { selectTour } from '~/redux/tour/slice'
import { listDataTouring } from '~/constant/scripts'

interface Props {}

const PageTitle: React.FC<Props> = ({}) => {
  const { practiceScripts: list, scriptListMax } = useSelector(selectScripts)

  const { isTouringAppNav, isTouringAppPage } = useSelector(selectTour)
  const isTourOpen = isTouringAppNav || isTouringAppPage

  const listDataShow = isTourOpen ? listDataTouring : list

  return (
    <div className={styles.pageTitle}>
      Script List
      {/* ({listDataShow.length}/{scriptListMax}) */}
    </div>
  )
}

export default PageTitle
