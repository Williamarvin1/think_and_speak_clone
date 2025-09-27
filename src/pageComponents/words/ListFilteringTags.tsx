import React, { useMemo, useRef } from 'react'
import styles from './ListFilteringTags.module.scss'
import stylesButton from '~/styles/components//button.module.scss'
import { useDispatch, useSelector } from 'react-redux'
import { Tag } from 'antd'
import { initialState, selectWords, wordsAction } from '~/redux/words/slice'
import { useRouter } from 'next/router'
import { WORD_TYPE_ARCHIVED } from '~/constant/words'
import { WordsState } from '~/redux/words/type'

interface WordListFilteringListItem {
  key: string
  label: string
  value: any
  clearable?: boolean
}

interface Props {}

export default function ListFilteringTags({}: Props) {
  const router = useRouter()
  const { type } = router.query
  const dispatch = useDispatch()

  const {
    wordListFiltering,
    optionsWordListFilterFormLesson,
  }: {
    wordListFiltering: Record<string, any>
    optionsWordListFilterFormLesson: WordsState['optionsWordListFilterFormLesson']
  } = useSelector(selectWords)
  // console.log('wordListFiltering', wordListFiltering)
  const formConfigs = useRef([
    { key: 'time', label: 'Time' },
    { key: 'score', label: 'Score' },
    { key: 'practiceCount', label: 'Practice Count' },
    { key: 'category', label: 'Category' },
    { key: 'lesson', label: 'Lesson' },
  ])
  const wordListFilteringList = useMemo<WordListFilteringListItem[]>(() => {
    return (
      Object.entries(wordListFiltering)
        .filter(([k, v]) => {
          if (Array.isArray(v)) {
            return v.length > 0
          } else {
            return v
          }
        })
        // @ts-ignore
        .reduce<WordListFilteringListItem[]>((acc, [k, v]) => {
          const formItem = formConfigs.current.find(({ key }) => k === key)
          if (!formItem) {
            return acc
          }
          if (Array.isArray(v)) {
            if ('lesson' === formItem.key) {
              return [
                ...acc,
                ...v.map(({ label, value, key, parentKey }) => {
                  if (key?.includes(`lesson_`)) {
                    if (parentKey) {
                      return {
                        ...formItem,
                        value: optionsWordListFilterFormLesson
                          .find((option) => parentKey === option.key)
                          ?.children?.find(
                            (
                              option: WordsState['optionsWordListFilterFormLesson'][number],
                            ) => key === option.key,
                          )?.label,
                        clearable:
                          WORD_TYPE_ARCHIVED === type && 'score' === k
                            ? false
                            : true,
                      }
                    } else {
                      return {
                        ...formItem,
                        value: optionsWordListFilterFormLesson.reduce(
                          (acc, option) => {
                            if (acc) {
                              return acc
                            }
                            const target = option?.children?.find(
                              (
                                child: WordsState['optionsWordListFilterFormLesson'][number],
                              ) => key === child.key,
                            )
                            return target
                          },
                          undefined,
                        ),
                        clearable:
                          WORD_TYPE_ARCHIVED === type && 'score' === k
                            ? false
                            : true,
                      }
                    }
                  } else if (key?.includes(`course_`)) {
                    return {
                      ...formItem,
                      value: optionsWordListFilterFormLesson.find(
                        (option) => key === option.key,
                      )?.label,
                      clearable:
                        WORD_TYPE_ARCHIVED === type && 'score' === k
                          ? false
                          : true,
                    }
                  }
                }),
              ]
            }
            return [
              ...acc,
              ...v.map(({ label, value }) => ({
                ...formItem,
                value: label,
                clearable:
                  WORD_TYPE_ARCHIVED === type && 'score' === k ? false : true,
              })),
            ]
          }
          return [
            ...acc,
            {
              ...formItem,
              value: v,
              clearable:
                WORD_TYPE_ARCHIVED === type && 'score' === k ? false : true,
            },
          ]
        }, [])
    )
  }, [optionsWordListFilterFormLesson, type, wordListFiltering])
  // console.log('wordListFilteringList', wordListFilteringList)

  const handleFilterItemRemove = (item: WordListFilteringListItem) => {
    // console.log('handleFilterItemRemove', item, wordListFiltering)
    if (
      !wordListFiltering[item.key] &&
      !Array.isArray(wordListFiltering[item.key])
    ) {
      return
    }

    dispatch(
      wordsAction.setWordListFiltering({
        ...wordListFiltering,
        [item.key]: Array.isArray(wordListFiltering[item.key])
          ? wordListFiltering[item.key].filter(
              (data: { label: string }) => item.value !== data?.label,
            )
          : null,
      }),
    )
    dispatch(
      wordsAction.setWordListPagination({
        current: 1,
      }),
    )
    dispatch(wordsAction.setRefreshWordList(true))
  }

  const handleFilterClearAll = () => {
    // console.log('handleFilterClearAll', type)
    if (WORD_TYPE_ARCHIVED === type) {
      dispatch(
        wordsAction.setWordListFiltering({
          ...initialState.wordListFiltering,
          score: wordListFiltering.score,
        }),
      )
    } else {
      dispatch(wordsAction.setWordListFiltering(initialState.wordListFiltering))
    }
    dispatch(
      wordsAction.setWordListPagination({
        current: 1,
      }),
    )
    dispatch(wordsAction.setRefreshWordList(true))
  }

  const isShowClearAll =
    wordListFilteringList.filter(({ clearable }) => clearable).length > 0

  if (0 === wordListFilteringList.length) {
    return null
  }

  return (
    <div className={`${styles.listFilteringTagsContainer}`}>
      <div className={`flex flex-wrap gap-2 ${styles.listFilteringTagList}`}>
        {wordListFilteringList
          .filter((item) => undefined !== item.value && null !== item.value)
          .map((item, index) => {
            const value =
              'object' === typeof item.value ? item.value?.label : item.value
            return (
              <React.Fragment key={item.key + value}>
                <Tag
                  closeIcon={item.clearable}
                  onClose={() => handleFilterItemRemove(item)}
                >
                  {'lesson' === item.key
                    ? `${value}`
                    : `${item.label}: ${value}`}
                </Tag>
              </React.Fragment>
            )
          })}
      </div>
      {isShowClearAll && (
        <div className={``}>
          <button
            className={`${stylesButton['btn-link']} text-nowrap`}
            onClick={handleFilterClearAll}
          >
            Clear All
          </button>
        </div>
      )}
    </div>
  )
}
