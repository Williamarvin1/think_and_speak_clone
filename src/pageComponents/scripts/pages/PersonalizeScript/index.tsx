import React, { ReactElement, useEffect, useMemo, useState } from 'react'
import styles from './index.module.scss'
import { NextPageWithLayout } from '../../../../pages/_app'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import PageHeader from '~/pageComponents/script-list/PageHeader'
import ListToolbar from '~/pageComponents/script-list/ListToolbar'
import List from '~/pageComponents/script-list/List/index'
import { Col, Flex, message, Tour, TourProps, TourStepProps } from 'antd'
import Head from 'next/head'
import { useCallGetListScript } from '~/api/call/studentPlatform/callScriptsApi'
import { useDispatch } from 'react-redux'
import {
  selectScriptListFilteringReqData,
  selectScripts,
  scriptsAction,
  useSelectOptionsScriptListFilterFormPracticeCount,
} from '~/redux/scripts/slice'
import { useSelector } from 'react-redux'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import Image from 'next/image'
import imageStudentBg from '~/assets/images/student-platform-bg.jpg'
import AddDialog from '~/pageComponents/script-list/AddDialog'
import DeleteDialog from '~/pageComponents/script-list/DeleteDialog'
import EditDialog from '~/pageComponents/script-list/EditDialog'
import {
  optionsScriptListFilterFormScore,
  optionsScriptListFilterFormTime,
  optionsScriptListSorting,
} from '~/constant/scripts'
import { useRouter } from 'next/router'
import { ScriptsState } from '~/redux/scripts/type'
import { selectTour, tourAction } from '~/redux/tour/slice'
import useBreakpoints from '~/hooks/useBreakpoints'
import { APP_TITLE, TourKeys as TourKeysModule } from '~/constant/app'
import { useCallUpdateUserGuide } from '~/api/call/studentPlatform/callSettingsApi'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import PlanUsageMeter from '~/components/StudentLayout/PlanUsageMeter'
import PageLayout from '~/components/StudentLayout/PageLayout'
import { useLatest } from 'react-use'
import { Modules } from '../../constant'

const pageTitle = `Personalized Scripts`

const TourKeys = {
  List: 'List',
  Add: 'Add',
}

interface ScriptsProps {}

const Scripts: NextPageWithLayout<ScriptsProps> = ({}) => {
  const router = useRouter()
  const dispatch = useDispatch()
  const latestRouter = useLatest(router)

  const breakpoints = useBreakpoints()

  const { callGetListScript, isLoading: isLoadingGetListScript } =
    useCallGetListScript()

  const { call } = useCallUpdateUserGuide()

  const { isPreviewing, isBeforeLoadDataProcessDone, isLoadAppDataDone } =
    useSelector(selectAppStudentPlatform)

  const { subscriptionStatus } = useSelector(selectAppStudentPlatform)
  const isFetchedSubscriptionStatus = 'boolean' === typeof subscriptionStatus
  const isSubscribed = !!subscriptionStatus

  const [hasRestoreSearchParams, setHasRestoreSearchParams] = useState(false)
  const {
    refreshScriptList,
    scriptListSorting: listSorting,
    scriptListPagination: listPagination,
    scriptListSearchParamsToSyncWithRouter,
  } = useSelector(selectScripts)
  const listFiltering = useSelector(selectScriptListFilteringReqData)
  const optionsScriptListFilterFormPracticeCount =
    useSelectOptionsScriptListFilterFormPracticeCount()

  const latestScriptListSearchParamsToSyncWithRouter = useLatest(
    scriptListSearchParamsToSyncWithRouter,
  )
  const latestListFiltering = useLatest(listFiltering)
  const latestListSorting = useLatest(listSorting)
  const latestListPagination = useLatest(listPagination)

  const { isTouringAppPage, tourProgress } = useSelector(selectTour)
  const isTourOpen = isTouringAppPage

  const tourSteps = useMemo(() => {
    return [
      {
        key: TourKeys.List,
        target: () =>
          document.querySelector(
            '.tour-target-script-list-item-0',
          ) as HTMLElement,
        title: (
          <div className={styles.tourStepContainer}>
            <div className={styles.layout}>
              <div className={styles.content}>
                <div>
                  Your masterpiece will magically appear in your list, ready for
                  action!📚
                </div>
                <div className={`font-semibold`}>
                  你的作品已收錄至學習清單，隨時為你備用！📚
                </div>
                <div>
                  Click on your script to see all the details about it. 🔍
                </div>
                <div className={`font-semibold`}>
                  想探索更多知識？立即展開完整內容。🔍
                </div>
              </div>
            </div>
          </div>
        ),
        placement: (breakpoints.isDesktop
          ? 'right'
          : 'bottom') as TourStepProps['placement'],
        prevButtonProps: { children: null },
        nextButtonProps: { className: 'ant-btn-lg ant-btn-round' },
      },
      {
        key: TourKeys.Add,
        // target: () => null,
        target: () =>
          document.querySelector('.tour-target-script-add') as HTMLElement,
        title: (
          <div className={styles.tourStepContainer}>
            <div className={styles.layout}>
              <div className={styles.content}>
                <div>
                  Click &quot;Add +&quot; to create your personalized scripts!
                </div>
                <div className={`font-semibold`}>
                  點擊「新增 +」來建立你的個人化講稿！
                </div>
              </div>
            </div>
          </div>
        ),
        placement: (breakpoints.isDesktop
          ? 'left'
          : 'bottom') as TourStepProps['placement'],
        prevButtonProps: { children: null },
        nextButtonProps: { className: 'ant-btn-lg ant-btn-round' },
      },
    ]
  }, [breakpoints.isDesktop])
  const initialTourKey = TourKeys.List
  const [currentTourKey, setCurrentTourKey] = useState(initialTourKey)
  const currentTourStepIndex = useMemo(() => {
    return tourSteps.findIndex((step) => currentTourKey === step.key)
  }, [currentTourKey, tourSteps])
  const handleTourClose: TourProps['onClose'] = (current) => {
    dispatch(tourAction.setState({ isTouringAppPage: false }))

    const newTourProgress = {
      ...tourProgress,
      [TourKeysModule.Script]: true,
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

  // useEffect(() => {
  //   if (isPreviewing) {
  //     return
  //   }
  //   if (isFetchedSubscriptionStatus && !isSubscribed) {
  //     router.push('/dashboard')
  //   }
  // }, [router, isFetchedSubscriptionStatus, isSubscribed, isPreviewing])

  // useEffect(() => {
  //   dispatch(scriptsAction.setRefreshScriptList(true))

  //   return () => {
  //     dispatch(scriptsAction.clearScriptsState())
  //   }
  // }, [dispatch])

  useEffect(() => {
    if (hasRestoreSearchParams) {
      return
    }
    const router = latestRouter.current
    const {} = router.query

    const filtering: Partial<ScriptsState['scriptListFiltering']> = {}
    if (router.query['time']) {
      const option = optionsScriptListFilterFormTime.find(
        (option) => router.query['time'] === option.label,
      )
      if (option) {
        filtering['time'] = option
      }
    }
    if (router.query['score']) {
      const option = optionsScriptListFilterFormScore.find(
        (option) => router.query['score'] === option.label,
      )
      if (option) {
        filtering['score'] = option
      }
    }
    if (router.query['practiceCount']) {
      const option = optionsScriptListFilterFormPracticeCount.find(
        (option) => router.query['practiceCount'] === option.label,
      )
      if (option) {
        filtering['practiceCount'] = option
      }
    }
    dispatch(scriptsAction.setScriptListFiltering(filtering))

    let sorting = null
    optionsScriptListSorting.some((option) => {
      if (router.query['sortBy'] === option.label) {
        sorting = option.sort
        return true
      }
      return false
    })
    if (sorting) {
      dispatch(scriptsAction.setScriptListSorting(sorting))
    }

    const pageNum = Number.parseInt(router.query.pageNum as string)
    const pageSize = Number.parseInt(router.query.pageSize as string)
    const pagination: Partial<ScriptsState['scriptListPagination']> = {}
    if (Number.isInteger(pageNum)) {
      pagination['current'] = pageNum
    }
    if (
      Number.isInteger(pageSize) &&
      listPagination.pageSizes.includes(pageSize)
    ) {
      pagination['pageSize'] = pageSize
    }
    dispatch(scriptsAction.setScriptListPagination(pagination))

    console.log(router.query, filtering, sorting, pagination)
    setHasRestoreSearchParams(true)
  }, [
    dispatch,
    hasRestoreSearchParams,
    listPagination.pageSizes,
    optionsScriptListFilterFormPracticeCount,
    latestRouter,
  ])

  // adding these fuck up effect for api no pagination and frontend have to do pagination and search params syncing
  useEffect(() => {
    const scriptListSearchParamsToSyncWithRouter =
      latestScriptListSearchParamsToSyncWithRouter.current
    const searchParamsPagination = {
      pageNum: listPagination.current,
      pageSize: listPagination.pageSize,
    }
    dispatch(
      scriptsAction.setState({
        scriptListSearchParamsToSyncWithRouter: {
          ...scriptListSearchParamsToSyncWithRouter,
          ...searchParamsPagination,
        },
      }),
    )
  }, [listPagination, latestScriptListSearchParamsToSyncWithRouter, dispatch])

  useEffect(() => {
    if (!hasRestoreSearchParams) {
      return
    }
    const router = latestRouter.current
    router.replace(
      {
        pathname: router.pathname,
        query: {
          ...router.query,
          type: Modules.ScriptList.key,
          ...(scriptListSearchParamsToSyncWithRouter ?? {}),
        },
      },
      undefined,
      {
        shallow: true,
      },
    )
  }, [
    scriptListSearchParamsToSyncWithRouter,
    latestRouter,
    hasRestoreSearchParams,
  ])

  useEffect(() => {
    const fetchListScript = async () => {
      const listFiltering = latestListFiltering.current
      const listSorting = latestListSorting.current
      const listPagination = latestListPagination.current

      const reqFiltering = listFiltering
      const reqSorting = {
        sort: listSorting,
      }
      const reqData = {
        ...reqFiltering,
        ...reqSorting,
      }

      const searchParamsFiltering: { [k: string]: any } = {
        time: null,
        score: null,
        practiceCount: null,
      }
      optionsScriptListFilterFormTime.some((option) => {
        if (
          reqFiltering.startDate === option.data.startDate &&
          reqFiltering.endDate === option.data.endDate
        ) {
          searchParamsFiltering['time'] = option.label
          return true
        }
        return false
      })
      optionsScriptListFilterFormScore.some((option) => {
        if (
          reqFiltering.minScore === option.data.minScore &&
          reqFiltering.maxScore === option.data.maxScore
        ) {
          searchParamsFiltering['score'] = option.label
          return true
        }
        return false
      })
      optionsScriptListFilterFormPracticeCount.some((option) => {
        if (
          reqFiltering.minPracticeCount === option.data.minPracticeCount &&
          reqFiltering.maxPracticeCount === option.data.maxPracticeCount
        ) {
          searchParamsFiltering['practiceCount'] = option.label
          return true
        }
        return false
      })
      const searchParamsPagination = {
        pageNum: listPagination.current,
        pageSize: listPagination.pageSize,
      }
      const searchParamsSorting = {
        sortBy: optionsScriptListSorting.find((option) => {
          return (
            reqSorting.sort.sortField === option.sort.sortField &&
            reqSorting.sort.sortOrder === option.sort.sortOrder
          )
        })?.label,
      }
      const searchParams = {
        ...searchParamsFiltering,
        ...searchParamsPagination,
        ...searchParamsSorting,
      }
      // router.replace(
      //   {
      //     pathname: router.pathname,
      //     query: { ...router.query, ...searchParams },
      //   },
      //   undefined,
      //   {
      //     shallow: true,
      //   },
      // )
      dispatch(
        scriptsAction.setState({
          scriptListSearchParamsToSyncWithRouter: searchParams,
        }),
      )

      // @ts-ignore
      const result = await callGetListScript(reqData)
      console.log('callGetListScript', reqData, result)
      dispatch(scriptsAction.setRefreshScriptList(false))

      const { data, statusCode, error } = result ?? {}
      if (!Array.isArray(data)) {
        message.error(error?.message || `Request failed`)
        return
      }
      dispatch(scriptsAction.setPracticeScripts(data))
      dispatch(scriptsAction.setScriptListPagination({ total: data.length }))
    }

    if (refreshScriptList) {
      if (!isLoadAppDataDone) {
        return
      }
      if (!hasRestoreSearchParams) {
        return
      }
      if (isLoadingGetListScript) {
        return
      }
      fetchListScript()
    }
  }, [
    callGetListScript,
    dispatch,
    refreshScriptList,
    isLoadingGetListScript,
    hasRestoreSearchParams,
    optionsScriptListFilterFormPracticeCount,
    isLoadAppDataDone,
    latestListFiltering,
    latestListSorting,
    latestListPagination,
  ])

  return (
    // <PageLayout>
    <div className={styles.pageContainer}>
      <LoadingOverlay isLoading={false && isLoadingGetListScript} />
      {/* <div className={styles.bgLayer}>
        <Image src={imageStudentBg} alt="" width={1374} height={1144} />
      </div> */}
      <div className={styles.pageLayer}>
        <Flex className={styles.page} vertical={true} gap={16}>
          <div className={styles.pageHeaderLayout}>
            <PlanUsageMeter />
            {/* <PageHeader /> */}
            <ListToolbar />
          </div>
          {/* <Col flex={1}> */}
          <List />
          {/* </Col> */}
        </Flex>
      </div>
      <AddDialog />
      <EditDialog />
      <DeleteDialog />
      {isTourOpen && (
        <Tour
          rootClassName={styles.tour}
          open={isTourOpen}
          closable={false}
          disabledInteraction={true}
          gap={{ offset: 0, radius: 16 }}
          mask={true}
          indicatorsRender={(current, total) => null}
          current={currentTourStepIndex}
          steps={tourSteps}
          onClose={handleTourClose}
          onChange={handleTourChange}
        />
      )}
    </div>
    // </PageLayout>
  )
}

Scripts.getLayout = (page: ReactElement) => {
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

export default Scripts
