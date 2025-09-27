import React, {
  ReactElement,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import styles from './index.module.scss'
import { NextPageWithLayout } from '../_app'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import Head from 'next/head'
import { selectCourse, courseAction } from '~/redux/course/slice'
import { useDispatch, useSelector } from 'react-redux'
import {
  useCallGetListCourse,
  useCallGetListCourseConversation,
} from '~/api/call/studentPlatform/callCourseApi'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { Col, Flex, message, Tour, TourProps, TourStepProps } from 'antd'
import PageHeader from '~/pageComponents/student-course/PageHeader'
import ListToolbar from '~/pageComponents/student-course/ListToolbar'
import List from '~/pageComponents/student-course/List'
import { useRouter } from 'next/router'
import { optionsCourseListSorting } from '~/constant/course'
import { CourseState } from '~/redux/course/types'
import { selectTour, tourAction } from '~/redux/tour/slice'
import { APP_TITLE, TourKeys as TourKeysModule } from '~/constant/app'
import { useCallUpdateUserGuide } from '~/api/call/studentPlatform/callSettingsApi'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import PageLayout from '~/components/StudentLayout/PageLayout'

const pageTitle = 'Course List'

const TourKeys = {
  List: 'List',
}

interface Props {}

const CoursePage: NextPageWithLayout<Props> = ({}) => {
  const router = useRouter()
  const dispatch = useDispatch()
  // const { call: callGetList, isLoading: isLoadingGetList } =
  //   useCallGetListCourse()
  const { call: callGetList, isLoading: isLoadingGetList } =
    useCallGetListCourseConversation()
  const callGetListReqId = useRef('')

  const { call } = useCallUpdateUserGuide()

  const { isBeforeLoadDataProcessDone } = useSelector(selectAppStudentPlatform)

  const { subscriptionStatus } = useSelector(selectAppStudentPlatform)
  const isFetchedSubscriptionStatus = 'boolean' === typeof subscriptionStatus
  const isSubscribed = !!subscriptionStatus

  const [hasRestoreSearchParams, setHasRestoreSearchParams] = useState(false)
  const { refreshList, listPagination, listSorting } = useSelector(selectCourse)

  const { isTouringAppPage, tourProgress } = useSelector(selectTour)
  const isTourOpen = isTouringAppPage
  const tourSteps = useMemo(() => {
    return [
      {
        key: TourKeys.List,
        target: () =>
          document.querySelector(
            '.tour-target-course-list-item-0',
          ) as HTMLElement,
        title: (
          <div className={styles.tourStepContainer}>
            <div className={styles.layout}>
              <div className={`${styles.content} relative`}>
                <div>
                  Each lesson brings a new topic (like planning a short speech
                  —get ready to impress!).
                </div>
                <div className={`font-semibold`}>
                  每課解鎖實用主題（像『即興演講技巧』——讓你隨時驚豔全場！）🎤
                </div>
                <div>
                  <span className={styles['highlight-lg']}>
                    After completing the lesson,
                  </span>{' '}
                  Mispronounced Words will be added to the Wrong Word List.
                </div>
                <div className={`font-semibold`}>
                  <span className={styles.highlight}>完成課程後，</span>
                  發音錯誤的生字將會被加入錯字簿。
                </div>
                <div
                  className={`absolute`}
                  style={{
                    fontSize: 48,
                    top: '50%',
                    right: -64,
                    transform: 'rotateZ(-45deg)',
                  }}
                >
                  🌟
                </div>
              </div>
            </div>
          </div>
        ),
        placement: 'bottom' as TourStepProps['placement'],
        prevButtonProps: { children: null },
        nextButtonProps: { className: 'ant-btn-lg ant-btn-round' },
      },
    ]
  }, [])
  const initialTourKey = TourKeys.List
  const [currentTourKey, setCurrentTourKey] = useState(initialTourKey)
  const currentTourStepIndex = useMemo(() => {
    return tourSteps.findIndex((step) => currentTourKey === step.key)
  }, [currentTourKey, tourSteps])
  const handleTourClose: TourProps['onClose'] = (current) => {
    dispatch(tourAction.setState({ isTouringAppPage: false }))

    const newTourProgress = {
      ...tourProgress,
      [TourKeysModule.Course]: true,
    }
    dispatch(tourAction.setState({ tourProgress: newTourProgress }))

    // update backend
    updateTourProgress(newTourProgress)
  }
  const handleTourChange: TourProps['onChange'] = (current) => {
    const step = tourSteps[current]
    if (step) {
      setCurrentTourKey(step.key)
    }
  }
  const updateTourProgress = async (newTourProgress: any) => {
    try {
      const reqData = {
        userGuide: newTourProgress,
      }
      const result = await call(reqData)
      console.log('call', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
    } catch (err: any) {
      console.log(`updateTourProgress err`, err)
    }
  }

  useEffect(() => {
    dispatch(courseAction.setState({ refreshList: true }))

    return () => {
      dispatch(courseAction.clearCourseState())
    }
  }, [dispatch])

  useEffect(() => {
    if (!router.isReady || hasRestoreSearchParams) {
      return
    }
    const {} = router.query

    const filtering = {}
    dispatch(courseAction.updateListFiltering(filtering))

    let sorting = null
    optionsCourseListSorting.some((option) => {
      if (router.query['sortBy'] === option.label) {
        sorting = option.sort
        return true
      }
      return false
    })
    if (sorting) {
      dispatch(courseAction.updateListSorting(sorting))
    }

    const pageNum = Number.parseInt(router.query.pageNum as string)
    const pageSize = Number.parseInt(router.query.pageSize as string)
    const pagination: Partial<CourseState['listPagination']> = {}
    if (Number.isInteger(pageNum)) {
      pagination['current'] = pageNum
    }
    if (
      Number.isInteger(pageSize) &&
      listPagination.pageSizes.includes(pageSize)
    ) {
      pagination['pageSize'] = pageSize
    }
    // dispatch(courseAction.updateListPagination(pagination))

    console.log(router.query, filtering, sorting, pagination)
    setHasRestoreSearchParams(true)
  }, [
    dispatch,
    hasRestoreSearchParams,
    listPagination.pageSizes,
    router.isReady,
    router.query,
  ])

  useEffect(() => {
    const fetchList = async () => {
      // const reqFiltering = listFiltering
      const reqPagination = {
        pageNum: listPagination.current,
        // pageSize: listPagination.pageSize,
        pageSize: 10000,
      }
      const reqSorting = {
        sort: listSorting,
      }
      const reqData = {
        // ...reqFiltering,
        ...reqPagination,
        ...reqSorting,
      }

      // @ts-ignore
      const searchParamsPagination = reqPagination
      const searchParamsSorting = {
        sortBy: optionsCourseListSorting.find((option) => {
          return (
            reqSorting.sort.sortField === option.sort.sortField &&
            reqSorting.sort.sortOrder === option.sort.sortOrder
          )
        })?.label,
      }
      const searchParams = {
        // ...searchParamsFiltering,
        // ...searchParamsPagination,
        ...searchParamsSorting,
      }
      router.replace(
        { pathname: router.pathname, query: searchParams },
        undefined,
        {
          shallow: true,
        },
      )

      const reqId = Date.now().toString()
      const result = await callGetList(reqData)
      console.log('callGetList', reqData, result)
      dispatch(courseAction.setState({ refreshList: false }))

      const { data, statusCode, error } = result ?? {}
      if (200 !== statusCode) {
        message.error(error?.message || `Request failed`)
        return
      }

      // const listData = data?.records?.filter((item) => {
      //   if (
      //     !isSubscribed &&
      //     ['Think & Speak - Debate Level 1 & 2  - Trial for School'].includes(
      //       item.name,
      //     )
      //   ) {
      //     return false
      //   }
      //   return true
      // })
      const listData = data?.records ?? []

      dispatch(courseAction.setState({ listData: listData }))
      dispatch(
        courseAction.updateListPagination({
          total:
            (data?.total as number) -
            ((data?.records.length as number) - (listData?.length as number)),
        }),
      )

      if (1 !== reqPagination.pageNum && 0 === listData?.length) {
        dispatch(courseAction.updateListPagination({ current: 1 }))
        dispatch(courseAction.setState({ refreshList: true }))
      }
    }

    if (refreshList) {
      if (!isBeforeLoadDataProcessDone) {
        return
      }
      if (!hasRestoreSearchParams || !isFetchedSubscriptionStatus) {
        return
      }
      if (isLoadingGetList) {
        return
      }
      fetchList()
    }
  }, [
    dispatch,
    listSorting,
    refreshList,
    isLoadingGetList,
    callGetList,
    listPagination,
    router,
    hasRestoreSearchParams,
    isFetchedSubscriptionStatus,
    isSubscribed,
    isBeforeLoadDataProcessDone,
  ])

  return (
    <PageLayout>
      <div className={styles.pageContainer}>
        <LoadingOverlay isLoading={false && isLoadingGetList} />
        <div className={styles.pageLayer}>
          <div className={styles.page}>
            <div className={styles.layout}>
              <div className={styles.pageHeaderLayout}>
                <PageHeader />
                <div className={`flex-auto`}>
                  <ListToolbar />
                </div>
              </div>
              <div className={`flex-1 min-h-0 overflow-auto`}>
                <List />
              </div>
            </div>
          </div>
        </div>
        {isTourOpen && (
          <Tour
            rootClassName={styles.tour}
            open={isTourOpen}
            closable={false}
            disabledInteraction={true}
            gap={{ offset: 0, radius: 16 }}
            mask={true}
            current={currentTourStepIndex}
            steps={tourSteps}
            onClose={handleTourClose}
            onChange={handleTourChange}
          />
        )}
      </div>
    </PageLayout>
  )
}

CoursePage.getLayout = (page: ReactElement) => {
  return (
    <StudentLayout>
      <Head>
        <title>
          {APP_TITLE} - {pageTitle}
        </title>
      </Head>
      {page}
    </StudentLayout>
  )
}

export default CoursePage
