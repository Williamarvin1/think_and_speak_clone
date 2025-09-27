import React, { useEffect } from 'react'
import styles from './index.module.scss'
import { PAGE_TITLE, RoutePatterns } from '../../constant'
import Image from 'next/image'
import imgBg from '~/assets/images/student-platform-bg-4.png'
import CategoryList from '../../components/CategoryList'
import { vocabBankActions } from '../../slice'
import { useDispatch, useSelector } from 'react-redux'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { useRouter } from 'next/router'
import PointsTag from '../../components/PointsTag'
import BookIcon from '~/assets/icons/BookIcon2'
import { Tooltip } from 'antd'
import PageLayout from '~/components/StudentLayout/PageLayout'
import useBreakpoints from '~/hooks/useBreakpoints'

const placeholder = '-'

export default function VocabBankPage() {
  const router = useRouter()
  const dispatch = useDispatch()
  const breakpoints = useBreakpoints()

  const { isPreviewing, isBeforeLoadDataProcessDone, userPoints } = useSelector(
    selectAppStudentPlatform,
  )

  const { subscriptionStatus } = useSelector(selectAppStudentPlatform)
  const isFetchedSubscriptionStatus = 'boolean' === typeof subscriptionStatus
  const isSubscribed = !!subscriptionStatus

  const handleLibrary = () => {
    router.push({
      pathname: RoutePatterns.library,
    })
  }

  useEffect(() => {
    dispatch(vocabBankActions.setState({ refreshList: true }))

    return () => {
      dispatch(vocabBankActions.clearListState())
    }
  }, [dispatch])

  // useEffect(() => {
  //   if (isPreviewing) {
  //     return
  //   }
  //   if (isFetchedSubscriptionStatus && !isSubscribed) {
  //     router.push('/dashboard')
  //   }
  // }, [router, isFetchedSubscriptionStatus, isSubscribed, isPreviewing])

  return (
    <PageLayout
      headerMain={<div className={`pr-10 text-center`}>{PAGE_TITLE}</div>}
    >
      <div className={styles.page}>
        <div className={styles.pageBg}>
          <Image src={imgBg} width={2752} height={1833} alt="" />
        </div>
        <div className={styles.pageContainer}>
          <div className={styles.layout}>
            {!breakpoints.isMobile && (
              <div className={styles.header}>
                <div className={styles.headerLayout}>
                  <div className={styles.pageTitle}>{PAGE_TITLE}</div>
                  <div className={styles.pageActions}>
                    <PointsTag content={userPoints?.pointsLeft ?? 0} />
                    {/* <Tooltip title="Library" trigger={['hover']}>
                      <div
                        className={styles.iconAction}
                        onClick={handleLibrary}
                      >
                        <BookIcon className={``} />
                      </div>
                    </Tooltip> */}
                  </div>
                </div>
              </div>
            )}
            <div className={styles.main}>
              <CategoryList />
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
