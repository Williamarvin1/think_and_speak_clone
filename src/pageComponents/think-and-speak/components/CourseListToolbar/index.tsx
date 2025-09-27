import React from 'react'
import styles from './index.module.scss'
// import ListFiltering from '../ListFilering'
import ListSorting from '../CourseListSorting'
// import ListFilteringTags from '../ListFileringTags'

export interface ListToolbarProps {}

const ListToolbar: React.FC<ListToolbarProps> = (props) => {
  const {} = props

  return (
    <div className={styles.listControl}>
      {/* <ListFiltering /> */}
      <div className={`${styles.listFilterTagsAndSort} flex justify-end gap-3`}>
        {/* <div className={`flex-1`}>
          <ListFilteringTags />
        </div> */}
        <ListSorting />
      </div>
    </div>
  )
}

export default ListToolbar
