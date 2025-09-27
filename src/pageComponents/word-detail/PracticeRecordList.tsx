import React from 'react'
import styles from './PracticeRecordList.module.scss'
import { Flex } from 'antd'
import PracticeRecordListItem from './PracticeRecordListItem'
import { useSelector } from 'react-redux'
import { selectWords } from '~/redux/words/slice'

interface Props {}

const PracticeRecordList: React.FC<Props> = ({}) => {
  const list = useSelector(selectWords).wordDetailPracticeRecords

  return (
    <Flex className={styles.practiceRecordList} vertical={true} gap={20}>
      {list.map((item, index) => {
        return <PracticeRecordListItem key={item.practiceTime} item={item} />
      })}
    </Flex>
  )
}

export default PracticeRecordList
