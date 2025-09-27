import React from 'react'
import styles from './index.module.scss'
import { Flex } from 'antd'
// import ListFiltering from '../ListFilering'
import ListSorting from '../ListSorting'
// import ListFilteringTags from '../ListFileringTags'

interface Props {}

const ListToolbar: React.FC<Props> = ({}) => {
  return (
    <Flex className={`${styles.listControl}`} vertical={true} gap={16}>
      {/* <ListFiltering /> */}
      <div className={`${styles.listFilterTagsAndSort} flex justify-end gap-3`}>
        {/* <div className={`flex-1`}>
          <ListFilteringTags />
        </div> */}
        <ListSorting />
      </div>
    </Flex>
  )
}

export default ListToolbar
