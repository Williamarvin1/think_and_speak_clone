import React from 'react'
import styles from './index.module.scss'
import { Flex } from 'antd'
import PracticeRecordListItem from '../PracticeRecordListItem'
import { useSelector } from 'react-redux'
import { selectScripts } from '~/redux/scripts/slice'

interface Props {}

const PracticeRecordList: React.FC<Props> = ({}) => {
  const list = useSelector(selectScripts).scriptDetailPracticeRecords

  return (
    <Flex className={styles.practiceRecordList} vertical={true} gap={20}>
      {list.map((item, index) => {
        return <PracticeRecordListItem key={item.practiceTime} item={item} />
      })}
    </Flex>
  )
}

export default PracticeRecordList
