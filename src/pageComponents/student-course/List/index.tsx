import React from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { Col, Flex, message, Pagination, Row } from 'antd'
import { useRouter } from 'next/router'
import { useSelector } from 'react-redux'
import { useDispatch } from 'react-redux'
import { selectCourse, courseAction } from '~/redux/course/slice'
import classNames from 'classnames'
import { COURSE_PRACTICE_STATUS, listDataTouring } from '~/constant/course'
import useBreakpoints from '~/hooks/useBreakpoints'
import Image from 'next/image'
import { selectTour } from '~/redux/tour/slice'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { courseType } from '~/constant/speakExercise'
import { checkSubscriptionBeforeAction } from '~/pageComponents/subscription/utils'
import { CheckOutlined, LockFilled } from '@ant-design/icons'
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'
import GradientSVG from '~/components/GradientSVG'
import { isCourseAccessible } from '~/pageComponents/think-and-speak/utils'

const Empty = () => {
  return (
    <Flex
      className={styles.emptyContainer}
      vertical={true}
      justify="center"
      align="center"
      gap={20}
    >
      <div className={styles.emptyText}>There is no course yet.</div>
    </Flex>
  )
}

interface Props {}

const List: React.FC<Props> = ({}) => {
  const router = useRouter()
  const dispatch = useDispatch()

  const breakpoints = useBreakpoints()

  const { subscriptionStatus } = useSelector(selectAppStudentPlatform)
  const isFetchedSubscriptionStatus = 'boolean' === typeof subscriptionStatus
  const isSubscribed = !!subscriptionStatus

  const {
    listData,
    listPagination: pagination,
    listSorting,
  } = useSelector(selectCourse)

  const { isTouringAppNav, isTouringAppPage } = useSelector(selectTour)
  const isTourOpen = isTouringAppNav || isTouringAppPage

  const handleListItemClick = (item: any) => {
    console.log('handleListItemClick', item, router)

    const enterItem = () => {
      router.push(`/course/${item.id}/lesson`)
    }

    // const isFree = courseType.Free === item.type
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
      courseAction.updateListPagination({
        current: page,
        pageSize: pageSize,
      }),
    )
    dispatch(
      courseAction.setState({
        refreshList: true,
      }),
    )
  }

  const listDataShow = isTourOpen ? listDataTouring : listData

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

          const isCompleted = false
          const isInProgress = false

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
                            value={0}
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
                              {Math.round(0)}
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
