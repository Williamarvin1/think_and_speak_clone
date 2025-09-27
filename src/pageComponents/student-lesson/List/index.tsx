import React from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { Flex, Pagination, Tooltip } from 'antd'
import { useRouter } from 'next/router'
import { useSelector } from 'react-redux'
import { useDispatch } from 'react-redux'
import { selectLesson, lessonAction } from '~/redux/lesson/slice'
import classNames from 'classnames'
import { LESSON_PRACTICE_STATUS } from '~/constant/lesson'
import { RoutePatterns } from '~/constant/app'
import { LockFilled } from '@ant-design/icons'

const Empty = () => {
  return (
    <Flex
      className={styles.emptyContainer}
      vertical={true}
      justify="center"
      align="center"
      gap={20}
    >
      <div className={styles.emptyText}>There is no lesson yet.</div>
    </Flex>
  )
}

interface Props {}

const List: React.FC<Props> = ({}) => {
  const router = useRouter()
  const dispatch = useDispatch()

  const {
    listData,
    listPagination: pagination,
    listSorting,
  } = useSelector(selectLesson)

  const handleListItemPracticeClick = (item: any) => {
    console.log('handleListItemPracticeClick', item, router)
    // router.push(`/course/${router.query.courseId}/lesson/${item.id}/exercise`)
    router.push({
      pathname: RoutePatterns.SpeakingExerciseInThinkAndSpeak,
      query: {
        courseId: router.query.courseId,
        lessonId: item.id,
      },
    })
  }

  const handlePaginationChange = (page: number, pageSize: number) => {
    // console.log('handlePaginationChange', page, pageSize)
    dispatch(
      lessonAction.updateListPagination({
        current: page,
        pageSize: pageSize,
      }),
    )
    dispatch(
      lessonAction.setState({
        refreshList: true,
      }),
    )
  }

  if ('number' !== typeof listData?.length || 0 === listData.length) {
    return (
      <div className={styles.listContainer}>
        <Empty />
      </div>
    )
  }

  const listDataFinal = listData?.map((item, index, arr) => {
    const sequence = item.sequence
    let isLocked = false
    // if ('number' === typeof sequence) {
    //   isLocked = !arr
    //     .filter((item) => sequence > item.sequence)
    //     .every(
    //       (item) =>
    //         LESSON_PRACTICE_STATUS.PRACTICED.value === item.practiceStatus &&
    //         (item.archivedWords ?? 0) >= (item.wrongWords ?? 0),
    //     )
    // }
    return {
      ...item,
      isLocked,
    }
  })

  return (
    <div className={styles.listContainer}>
      <div className={styles.list}>
        {listDataFinal.map((item, index) => {
          // Calculate last practice:
          // 1. sorting 'practiceTime'
          // 2. have practiced (practiceCount or practiceStatus)
          // 3. first element on DESC or last element on ASC
          const isLastPractice =
            'practiceTime' === listSorting?.sortField &&
            // (item.practiceCount as number) > 0 &&
            [
              LESSON_PRACTICE_STATUS.NOT_OVER_YET,
              LESSON_PRACTICE_STATUS.PRACTICED,
            ].some(({ value }) => item.practiceStatus === value) &&
            (('DESC' === listSorting?.sortOrder &&
              1 === pagination.current &&
              0 === index) ||
              ('ASC' === listSorting?.sortOrder &&
                (pagination.current - 1) * pagination.pageSize + index + 1 ===
                  pagination.total))

          const lessonName =
            [item?.sequence ? `Lesson ${item.sequence}` : '', item?.name]
              .filter((v) => v)
              .join(': ') || '-'

          const wrongWordsTotal = item?.wrongWords || 0
          const wrongWordsArchived = item?.archivedWords || 0

          const isStarted =
            LESSON_PRACTICE_STATUS.NOT_STARTED.value !== item?.practiceStatus
          const isCompleted =
            LESSON_PRACTICE_STATUS.PRACTICED.value === item.practiceStatus
          // && wrongWordsArchived >= wrongWordsTotal
          const isPracticing = isStarted && !isCompleted

          const practiceCount = item?.practiceCount || 0
          const maxAttempts = item?.maxAttempts || 0

          const isLocked = item.isLocked
          const isAccessible = !isLocked

          return (
            <React.Fragment key={item.id}>
              <div className={``}>
                <div
                  className={classNames(
                    styles.listItem,
                    {
                      [styles.listItemPending]: !isStarted,
                      [styles.listItemDoing]: isPracticing,
                      [styles.listItemDone]: isCompleted,
                    },
                    {
                      [styles.locked]: !isAccessible,
                    },
                  )}
                  onClick={() => handleListItemPracticeClick(item)}
                >
                  <div className={styles.listItemLayout}>
                    <div className={styles.listItemContent}>
                      <div className={`flex items-center gap-1`}>
                        <span>{`Lesson ${item.sequence}:`}</span>
                      </div>
                      <div className={styles.listItemTitle}>{item.name}</div>
                    </div>
                    <div className={styles.listItemAction}>
                      {/* <button
                        className={stylesButton['btn-primary']}
                        onClick={() => handleListItemPracticeClick(item)}
                      >
                        {LESSON_PRACTICE_STATUS.NOT_OVER_YET.value ===
                          item.practiceStatus && `Keep Practicing`}
                        {LESSON_PRACTICE_STATUS.NOT_STARTED.value ===
                          item.practiceStatus && `Start Practicing`}
                        {LESSON_PRACTICE_STATUS.PRACTICED.value ===
                          item.practiceStatus && `Practice Again`}
                      </button> */}
                      {isPracticing && (
                        <>
                          <button
                            className={classNames(
                              stylesButton['btn-link'],
                              `p-0`,
                            )}
                            // onClick={() => handleListItemPracticeClick(item)}
                          >{`Keep going! > > >`}</button>
                        </>
                      )}
                      {!isStarted && (
                        <button
                          className={classNames(
                            stylesButton['btn-link'],
                            `p-0`,
                          )}
                          // onClick={() => handleListItemPracticeClick(item)}
                        >{`Looking forward to hear your voice!`}</button>
                      )}
                      {isCompleted && (
                        <>
                          <button
                            className={classNames(
                              stylesButton['btn-link'],
                              `p-0`,
                            )}
                            // onClick={() => handleListItemPracticeClick(item)}
                          >{`Try Again!${maxAttempts > 0 ? ` (${practiceCount}/${maxAttempts})` : ''} > > >`}</button>
                        </>
                      )}
                    </div>
                    <div className={styles.listItemStatus}></div>
                    {!isCompleted && isLastPractice && (
                      <div className={styles.listItemLastPractice}>
                        Last Practice
                      </div>
                    )}
                    {isCompleted && (
                      <div className={styles.listItemCompleted}>Completed</div>
                    )}
                    {!isAccessible && (
                      <Tooltip
                        title={`Practice all previous lessons and pass all mispronounced words to unlock`}
                      >
                        <div className={styles.lockedOverlay}>
                          <div className={classNames(styles.lockTag)}>
                            <LockFilled className={styles.icon} />
                            <div className={styles.label}>{`Locked`}</div>
                          </div>
                        </div>
                      </Tooltip>
                    )}
                  </div>
                </div>
              </div>
            </React.Fragment>
          )
        })}
      </div>
      {/* <Pagination
        hideOnSinglePage={false}
        showSizeChanger={false}
        align="center"
        current={pagination.current}
        pageSize={pagination.pageSize}
        total={pagination.total}
        onChange={handlePaginationChange}
      /> */}
    </div>
  )
}

export default List
