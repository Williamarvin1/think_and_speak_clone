import React from 'react'
import styles from './PracticeRecords.module.scss'
import PracticeRecordList from './PracticeRecordList'
import { Col, Flex } from 'antd'
import { useSelector } from 'react-redux'
import ListSorting from './ListSorting'
import { selectWords } from '~/redux/words/slice'

interface Props {}

const PracticeRecords: React.FC<Props> = ({}) => {
  const { wordDetailInfo, practiceCountMax } = useSelector(selectWords)
  const practiceCount = wordDetailInfo?.practiceCount

  return (
    <div className={styles.practiceRecordsContainer}>
      <div className={styles.practiceRecordsHeader}>
        <div className={styles.practiceRecordsTitle}>
          Practice Records ({practiceCount}/{practiceCountMax})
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
