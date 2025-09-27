import React, { useMemo, useRef } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components//button.module.scss'
import { useDispatch, useSelector } from 'react-redux'
import { Tag } from 'antd'
import {
  initialState,
  selectScripts,
  scriptsAction,
} from '~/redux/scripts/slice'

interface ScriptListFilteringListItem {
  key: string
  label: string
  value: any
}

interface Props {}

export default function ListFilteringTags({}: Props) {
  const dispatch = useDispatch()

  const { scriptListFiltering }: { scriptListFiltering: Record<string, any> } =
    useSelector(selectScripts)
  // console.log('scriptListFiltering', scriptListFiltering)
  const formConfigs = useRef([
    { key: 'time', label: 'Time' },
    { key: 'score', label: 'Score' },
    { key: 'practiceCount', label: 'Practice Count' },
    // { key: 'category', label: 'Category' },
    // { key: 'lesson', label: 'Lesson' },
  ])
  const scriptListFilteringList = useMemo<ScriptListFilteringListItem[]>(() => {
    return Object.entries(scriptListFiltering)
      .filter(([k, v]) => {
        if (Array.isArray(v)) {
          return v.length > 0
        } else {
          return v
        }
      })
      .reduce<ScriptListFilteringListItem[]>((acc, [k, v]) => {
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
  }, [scriptListFiltering])
  // console.log('scriptListFilteringList', scriptListFilteringList)

  const handleFilterItemRemove = (item: ScriptListFilteringListItem) => {
    // console.log('handleFilterItemRemove', item, wordListFiltering)
    if (
      !scriptListFiltering[item.key] &&
      !Array.isArray(scriptListFiltering[item.key])
    ) {
      return
    }

    dispatch(
      scriptsAction.setScriptListFiltering({
        ...scriptListFiltering,
        [item.key]: Array.isArray(scriptListFiltering[item.key])
          ? scriptListFiltering[item.key].filter(
              (data: { label: string }) => item.value !== data?.label,
            )
          : null,
      }),
    )
    dispatch(
      scriptsAction.setScriptListPagination({
        current: 1,
      }),
    )
    dispatch(scriptsAction.setRefreshScriptList(true))
  }

  const handleFilterClearAll = () => {
    dispatch(
      scriptsAction.setScriptListFiltering(initialState.scriptListFiltering),
    )
    dispatch(
      scriptsAction.setScriptListPagination({
        current: 1,
      }),
    )
    dispatch(scriptsAction.setRefreshScriptList(true))
  }

  if (0 === scriptListFilteringList.length) {
    return null
  }

  return (
    <div className={`${styles.listFilteringTagsContainer}`}>
      <div className={`flex flex-wrap gap-2 ${styles.listFilteringTagList}`}>
        {scriptListFilteringList.map((item, index) => {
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
