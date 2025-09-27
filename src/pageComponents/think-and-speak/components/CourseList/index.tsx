import React from 'react'
import styles from './index.module.scss'
import { Col, message, Pagination, Row } from 'antd'
import { useRouter } from 'next/router'
import { useSelector } from 'react-redux'
import { useDispatch } from 'react-redux'
import {
  selectThinkAndSpeak,
  thinkAndSpeakActions,
} from '~/pageComponents/think-and-speak/slice'
import classNames from 'classnames'
import { listDataTouring } from '~/constant/course'
import useBreakpoints from '~/hooks/useBreakpoints'
import Image from 'next/image'
import { selectTour } from '~/redux/tour/slice'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { checkSubscriptionBeforeAction } from '~/pageComponents/subscription/utils'
import { CheckOutlined, LockFilled } from '@ant-design/icons'
import { RoutePatterns } from '~/constant/app'
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'
import GradientSVG from '~/components/GradientSVG'
import { isCourseAccessible } from '../../utils'

export interface ListProps {}

const List: React.FC<ListProps> = (props) => {
  const {} = props

  const router = useRouter()
  const dispatch = useDispatch()

  const breakpoints = useBreakpoints()

  const { subscriptionStatus } = useSelector(selectAppStudentPlatform)
  const isFetchedSubscriptionStatus = 'boolean' === typeof subscriptionStatus
  const isSubscribed = !!subscriptionStatus

  const {
    courseListData: listData,
    courseListPagination: pagination,
    courseListSorting: listSorting,
  } = useSelector(selectThinkAndSpeak)

  const { isTouringAppNav, isTouringAppPage } = useSelector(selectTour)
  const isTourOpen = isTouringAppNav || isTouringAppPage

  const handleListItemClick = (item: any) => {
    console.log('handleListItemClick', item, router)

    const enterItem = () => {
      router.push({
        pathname: RoutePatterns.ThinkAndSpeakPractice,
        query: {
          id: item.id,
        },
      })
    }

    const isFree = item.isFree
    const isEnrolled = item.isEnrolled

    if (isFree) {
      enterItem()
      return
    }

    if (isSubscribed && !isEnrolled) {
      message.warning({
        content: `Please enroll the course first`,
      })
      return
    }

    checkSubscriptionBeforeAction(enterItem)()
  }

  const handlePaginationChange = (page: number, pageSize: number) => {
    // console.log('handlePaginationChange', page, pageSize)
    dispatch(
      thinkAndSpeakActions.updateCourseListPagination({
        current: page,
        pageSize: pageSize,
      }),
    )
    dispatch(
      thinkAndSpeakActions.setState({
        refreshCourseList: true,
      }),
    )
  }

  const listDataShow = isTourOpen ? listDataTouring : listData

  const Empty = () => {
    return (
      <div className={styles.emptyContainer}>
        <div className={styles.emptyText}>There is no course yet.</div>
      </div>
    )
  }

  if ('number' !== typeof listDataShow?.length || 0 === listDataShow.length) {
    return (
      <div className={styles.listContainer}>
        <Empty />
      </div>
    )
  }

  const listDataLocked = listDataShow.filter(
    (item) => !isCourseAccessible(item),
  )
  const listDataUnlocked = listDataShow.filter((item) =>
    isCourseAccessible(item),
  )
  const listDataFinal = listDataUnlocked.concat(listDataLocked)

  return (
    <div className={styles.listContainer}>
      <Row className={styles.list} gutter={[24, 16]}>
        {listDataFinal.map((item, index) => {
          // Calculate last practice:
          // 1. sorting 'practiceTime'
          // 2. have practiced (practiceCount or practiceStatus)
          // 3. first element on DESC or last element on ASC

          const isLastPractice =
            (item.practiceCount as number) > 0 &&
            (('DESC' === listSorting?.sortOrder &&
              1 === pagination.current &&
              0 === index) ||
              ('ASC' === listSorting?.sortOrder &&
                (pagination.current - 1) * pagination.pageSize + index + 1 ===
                  pagination.total))

          const isAccessible = isCourseAccessible(item)

          const taskTotal = item.taskTotal ?? 0
          const taskCompleted = item.completedTask ?? 0
          const lessonProgressFormatted = !taskTotal
            ? 0
            : Math.round((taskCompleted / taskTotal) * 100)
          const isCompleted = taskTotal > 0 && taskCompleted === taskTotal
          const isInProgress = taskCompleted > 0 && taskCompleted < taskTotal

          const idCSS = `svg_${Date.now()}`

          return (
            <Col
              key={item.id}
              span={breakpoints.isMobile ? 24 : breakpoints.isTablet ? 12 : 8}
            >
              <div
                className={classNames(styles.listItem, [
                  isTourOpen ? `tour-target-course-list-item-${index}` : '',
                  isAccessible ? '' : styles.locked,
                ])}
                onClick={() => handleListItemClick(item)}
              >
                <div className={styles.listItemLayout}>
                  <div className={styles.listItemBody}>
                    <div className={styles.listItemCover}>
                      {isTourOpen ? (
                        <Image src={item.cardImageUrl || ''} alt="" />
                      ) : (
                        <img src={item.cardImageUrl || ''} alt="" />
                      )}
                    </div>
                  </div>
                  <div className={styles.listItemFooter}>
                    {item.name}
                    {isInProgress && (
                      <div className={styles.listItemProgress}>
                        <div className={styles.progressWrapper}>
                          <CircularProgressbar
                            value={lessonProgressFormatted}
                            strokeWidth={14}
                            /* This is important to include, because if you're fully managing the
            animation yourself, you'll want to disable the CSS animation. */
                            styles={{
                              ...buildStyles({
                                pathTransition: 'none',
                                strokeLinecap: 'round',
                                // pathColor: scoreColor,
                                trailColor: 'transparent',
                              }),
                              path: {
                                stroke: `url(#${idCSS})`,
                                height: '100%',
                              },
                            }}
                          />
                          <GradientSVG
                            idCSS={idCSS}
                            startColor="#31D08E"
                            endColor="#3697E8"
                            rotation={334.39}
                          />
                          <div className={styles.progressText}>
                            <div className={styles.value}>
                              {Math.round(lessonProgressFormatted)}
                              <span className={styles.unit}>%</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  {(isCompleted || isLastPractice) && (
                    <div className={styles.listItemTags}>
                      {isCompleted && (
                        <div className={styles.listItemCompleted}>
                          <CheckOutlined className={`mr-1`} />
                          Completed
                        </div>
                      )}
                      {isLastPractice && (
                        <div className={styles.listItemLastPractice}>
                          Last Practice
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {!isAccessible && (
                  <div className={styles.lockedOverlay}>
                    <div className={classNames(styles.lockTag)}>
                      <LockFilled className={styles.icon} />
                      <div className={styles.label}>
                        {isSubscribed ? `Unenrolled` : `Premium`}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Col>
          )
        })}
      </Row>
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
