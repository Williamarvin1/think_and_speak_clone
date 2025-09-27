import React, { useMemo, useRef } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components//button.module.scss'
import { useDispatch, useSelector } from 'react-redux'
import { Tag } from 'antd'
import { initialState, selectLesson, lessonAction } from '~/redux/lesson/slice'

interface ListFilteringListItem {
  key: string
  label: string
  value: any
}

interface Props {}

export default function ListFilteringTags({}: Props) {
  const dispatch = useDispatch()

  const { listFiltering }: { listFiltering: Record<string, any> } =
    useSelector(selectLesson)
  // console.log('listFiltering', listFiltering)

  const formConfigs = useRef([
    { key: 'time', label: 'Practice Time' },
    { key: 'practiceStatus', label: 'Practice Status' },
  ])
  const listFilteringList = useMemo<ListFilteringListItem[]>(() => {
    return Object.entries(listFiltering)
      .filter(([k, v]) => {
        if (Array.isArray(v)) {
          return v.length > 0
        } else {
          return v
        }
      })
      .reduce<ListFilteringListItem[]>((acc, [k, v]) => {
        const formItem = formConfigs.current.find(({ key }) => k === key)
        if (!formItem) {
          return acc
        }
        if (Array.isArray(v)) {
          return [
            ...acc,
            ...v.map(({ label, value }) => ({ ...formItem, value: label })),
          ]
        }
        return [...acc, { ...formItem, value: v }]
      }, [])
  }, [listFiltering])
  // console.log('listFilteringList', listFilteringList)

  const handleFilterItemRemove = (item: ListFilteringListItem) => {
    // console.log('handleFilterItemRemove', item, wordListFiltering)
    if (!listFiltering[item.key] && !Array.isArray(listFiltering[item.key])) {
      return
    }

    dispatch(
      lessonAction.updateListFiltering({
        // ...listFiltering,
        [item.key]: Array.isArray(listFiltering[item.key])
          ? listFiltering[item.key].filter(
              (data: { label: string }) => item.value !== data?.label,
            )
          : null,
      }),
    )
    dispatch(
      lessonAction.updateListPagination({
        current: 1,
      }),
    )
    dispatch(lessonAction.setState({ refreshList: true }))
  }

  const handleFilterClearAll = () => {
    dispatch(lessonAction.updateListFiltering(initialState.listFiltering))
    dispatch(
      lessonAction.updateListPagination({
        current: 1,
      }),
    )
    dispatch(lessonAction.setState({ refreshList: true }))
  }

  if (0 === listFilteringList.length) {
    return null
  }

  return (
    <div className={`${styles.listFilteringTagsContainer}`}>
      <div className={`flex flex-wrap gap-2 ${styles.listFilteringTagList}`}>
        {listFilteringList.map((item, index) => {
          const value =
            'object' === typeof item.value ? item.value?.label : item.value
          return (
            <Tag
              key={item.key + value}
              closeIcon={true}
              onClose={() => handleFilterItemRemove(item)}
            >
              {item.label}: {value}
            </Tag>
          )
        })}
      </div>
      <div className={``}>
        <button
          className={`${stylesButton['btn-link']} text-nowrap`}
          onClick={handleFilterClearAll}
        >
          Clear All
        </button>
      </div>
    </div>
  )
}
