import React from 'react'
import styles from './index.module.scss'
import PracticeRecordList from '../PracticeRecordList'
import { Col, Flex } from 'antd'
import { useSelector } from 'react-redux'
import ListSorting from '../ListSorting'
import { selectScripts } from '~/redux/scripts/slice'

interface Props {}

const PracticeRecords: React.FC<Props> = ({}) => {
  const { scriptDetailInfo, practiceCountMax, practiceScripts } =
    useSelector(selectScripts)
  // const practiceCount = scriptDetailInfo?.practiceCount
  const practiceCount = scriptDetailInfo?.practices?.length ?? 0

  return (
    <div className={styles.practiceRecordsContainer}>
      <div className={styles.practiceRecordsHeader}>
        <div className={styles.practiceRecordsTitle}>
          {/* Practice Records ({practiceCount}/{practiceCountMax}) */}
          Practice Records ({practiceCount})
        </div>
        <ListSorting />
      </div>
      <div className={styles.practiceRecordsMain}>
        <PracticeRecordList />
      </div>
    </div>
  )
}

export default PracticeRecords
