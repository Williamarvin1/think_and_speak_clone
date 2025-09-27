import React, { ReactElement, useEffect, useRef, useState } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { NextPageWithLayout } from '../../../_app'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import Head from 'next/head'
import { useDispatch, useSelector } from 'react-redux'
import {
  // selectWordListFilteringReqData,
  selectLesson,
  lessonAction,
  selectLessonListFilteringReqData,
} from '~/redux/lesson/slice'
import { useCallGetListLesson } from '~/api/call/studentPlatform/callLessonApi'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { Col, Flex, message } from 'antd'
import PageHeader from '~/pageComponents/student-lesson/PageHeader'
import ListToolbar from '~/pageComponents/student-lesson/ListToolbar'
import List from '~/pageComponents/student-lesson/List'
import { useRouter } from 'next/router'
import {
  optionsLessonListFilterFormPracticeStatus,
  optionsLessonListFilterFormTime,
  optionsLessonListSorting,
} from '~/constant/lesson'
import { LessonState } from '~/redux/lesson/types'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { APP_TITLE } from '~/constant/app'
import PageLayout from '~/components/StudentLayout/PageLayout'
import classNames from 'classnames'
import { LeftOutlined } from '@ant-design/icons'
import useBreakpoints from '~/hooks/useBreakpoints'

const PAGE_TITLE = 'Lesson List'

interface Props {}

const LessonPage: NextPageWithLayout<Props> = ({}: Props) => {
  const router = useRouter()
  const dispatch = useDispatch()
  const breakpoints = useBreakpoints()
  const { call: callGetList, isLoading: isLoadingGetList } =
    useCallGetListLesson()
  const callGetListReqId = useRef('')

  const { isBeforeLoadDataProcessDone } = useSelector(selectAppStudentPlatform)

  const [hasRestoreSearchParams, setHasRestoreSearchParams] = useState(false)
  const { refreshList, listPagination, listSorting } = useSelector(selectLesson)
  const listFiltering = useSelector(selectLessonListFilteringReqData)

  useEffect(() => {
    dispatch(lessonAction.setState({ refreshList: true }))

    return () => {
      dispatch(lessonAction.clearLessonState())
    }
  }, [dispatch])

  useEffect(() => {
    if (!router.isReady || hasRestoreSearchParams) {
      return
    }
    const {} = router.query

    const filtering: Partial<LessonState['listFiltering']> = {}
    if (router.query.practiceTime) {
      const option = optionsLessonListFilterFormTime.find(
        (option) => router.query.practiceTime === option.label,
      )
      if (option) {
        filtering['time'] = option
      }
    }
    if (router.query.practiceStatus) {
      const option = optionsLessonListFilterFormPracticeStatus.find(
        (option) => router.query.practiceStatus === option.label,
      )
      if (option) {
        filtering['practiceStatus'] = option
      }
    }
    dispatch(lessonAction.updateListFiltering(filtering))

    let sorting = null
    optionsLessonListSorting.some((option) => {
      if (router.query['sortBy'] === option.label) {
        sorting = option.sort
        return true
      }
      return false
    })
    if (sorting) {
      dispatch(lessonAction.updateListSorting(sorting))
    }

    const pageNum = Number.parseInt(router.query.pageNum as string)
    const pageSize = Number.parseInt(router.query.pageSize as string)
    const pagination: Partial<LessonState['listPagination']> = {}
    if (Number.isInteger(pageNum)) {
      pagination['current'] = pageNum
    }
    if (
      Number.isInteger(pageSize) &&
      listPagination.pageSizes.includes(pageSize)
    ) {
      pagination['pageSize'] = pageSize
    }
    // dispatch(lessonAction.updateListPagination(pagination))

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
      const courseId = Number.parseInt(
        (Array.isArray(router.query.courseId)
          ? router.query.courseId[0]
          : router.query.courseId) as string,
      )
      const reqFiltering = listFiltering
      const reqPagination = {
        pageNum: listPagination.current,
        // pageSize: listPagination.pageSize,
        pageSize: 10000,
      }
      const reqSorting = {
        sort: listSorting,
      }
      const reqData = {
        ...reqFiltering,
        ...reqPagination,
        ...reqSorting,
        courseId: Number.isNaN(courseId) ? null : courseId,
      }

      // @ts-ignore
      const searchParamsFiltering: { [k: string]: any } = {}
      optionsLessonListFilterFormTime.some((option) => {
        if (
          reqFiltering.practiceStartDate === option.data.practiceStartDate &&
          reqFiltering.practiceEndDate === option.data.practiceEndDate
        ) {
          searchParamsFiltering['practiceTime'] = option.label
          return true
        }
        return false
      })
      optionsLessonListFilterFormPracticeStatus.some((option) => {
        if (reqFiltering.practiceStatus === option.value) {
          searchParamsFiltering['practiceStatus'] = option.label
          return true
        }
        return false
      })
      const searchParamsPagination = reqPagination
      const searchParamsSorting = {
        sortBy: optionsLessonListSorting.find((option) => {
          return (
            reqSorting.sort.sortField === option.sort.sortField &&
            reqSorting.sort.sortOrder === option.sort.sortOrder
          )
        })?.label,
      }
      const searchParams = {
        ...searchParamsFiltering,
        // ...searchParamsPagination,
        ...searchParamsSorting,
        courseId,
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
      dispatch(lessonAction.setState({ refreshList: false }))

      const { data, statusCode, error } = result ?? {}
      if (200 !== statusCode) {
        message.error(error?.message || `Request failed`)
        return
      }
      dispatch(lessonAction.setState({ listData: data?.records }))
      dispatch(lessonAction.updateListPagination({ total: data?.total }))

      if (1 !== reqPagination.pageNum && 0 === data?.records?.length) {
        dispatch(lessonAction.updateListPagination({ current: 1 }))
        dispatch(lessonAction.setState({ refreshList: true }))
      }
    }
    if (refreshList) {
      if (!isBeforeLoadDataProcessDone) {
        return
      }
      if (!hasRestoreSearchParams) {
        return
      }
      if (isLoadingGetList) {
        return
      }
      fetchList()
    }
  }, [
    dispatch,
    listFiltering,
    listSorting,
    refreshList,
    isLoadingGetList,
    callGetList,
    listPagination,
    router.query,
    hasRestoreSearchParams,
    router,
    isBeforeLoadDataProcessDone,
  ])

  const handleBack = () => {
    router.back()
  }

  return (
    <PageLayout
      // headerMain={<div className={`pr-0 text-center`}>{titleText}</div>}
      headerHeading={
        <div
          className={classNames(
            stylesButton['btn-menu-header'],
            `w-[28px] min-h-[28px] py-0.5 px-0 text-center`,
          )}
          onClick={handleBack}
        >
          <LeftOutlined />
        </div>
      }
      headerMain={`Lesson List (${listPagination.total})`}
    >
      <div className={styles.pageContainer}>
        <LoadingOverlay isLoading={false && isLoadingGetList} />
        <div className={styles.pageLayer}>
          <Flex className={styles.page} vertical={true}>
            <div className={styles.pageHeaderLayout}>
              {!breakpoints.isMobile && <PageHeader />}
              <ListToolbar />
            </div>
            <Col flex={1}>
              <List />
            </Col>
          </Flex>
        </div>
      </div>
    </PageLayout>
  )
}

LessonPage.getLayout = (page: ReactElement) => {
  return (
    <StudentLayout>
      <Head>
        <title>
          {APP_TITLE} - {PAGE_TITLE}
        </title>
      </Head>
      {page}
    </StudentLayout>
  )
}

export default LessonPage
