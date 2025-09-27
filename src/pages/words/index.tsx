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
import PageTitle from '~/pageComponents/words/PageTitle'
import ListToolbar from '~/pageComponents/words/ListToolbar'
import List from '~/pageComponents/words/List'
import { Col, Flex, message, Tour, TourProps, TourStepProps } from 'antd'
import Head from 'next/head'
import { useCallGetListWord } from '~/api/call/studentPlatform/callWordsApi'
import { useDispatch } from 'react-redux'
import {
  selectWordListFilteringReqData,
  selectWords,
  useSelectOptionsWordListFilterFormPracticeCount,
  wordsAction,
} from '~/redux/words/slice'
import { useSelector } from 'react-redux'
import { AppState } from '~/redux/store'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import Image from 'next/image'
import imageStudentBg from '~/assets/images/student-platform-bg.jpg'
import PageHeader from '~/pageComponents/words/PageHeader'
import { useRouter } from 'next/router'
import {
  optionsWordListFilterFormCategory,
  optionsWordListFilterFormScore,
  optionsWordListFilterFormTime,
  optionsWordListSorting,
  WORD_TYPE_ARCHIVED,
  WORD_TYPE_ARCHIVED_SCORE_MIN,
} from '~/constant/words'
import { WordsState } from '~/redux/words/type'
import { selectTour, tourAction } from '~/redux/tour/slice'
import useBreakpoints from '~/hooks/useBreakpoints'
import { TourKeys as TourKeysModule } from '~/constant/app'
import { useCallUpdateUserGuide } from '~/api/call/studentPlatform/callSettingsApi'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { APP_TITLE } from '~/constant/app'
import PageLayout from '~/components/StudentLayout/PageLayout'
import { useLatest } from 'react-use'

const pageTitle = `Word List`

const TourKeys = {
  List: 'List',
}

interface WordsProps {}

const Words: NextPageWithLayout<WordsProps> = ({}: WordsProps) => {
  const router = useRouter()
  const dispatch = useDispatch()

  const breakpoints = useBreakpoints()

  const { callGetListWord, isLoading: isLoadingGetListWord } =
    useCallGetListWord()
  const callGetListWordReqId = useRef('')

  const { call } = useCallUpdateUserGuide()

  const { isPreviewing, isBeforeLoadDataProcessDone } = useSelector(
    selectAppStudentPlatform,
  )

  const { subscriptionStatus } = useSelector(selectAppStudentPlatform)
  const isFetchedSubscriptionStatus = 'boolean' === typeof subscriptionStatus
  const isSubscribed = !!subscriptionStatus

  const [hasRestoreSearchParams, setHasRestoreSearchParams] = useState(false)
  const {
    refreshWordList,
    wordListSorting: listSorting,
    wordListPagination: listPagination,
    optionsWordListFilterFormLesson,
  } = useSelector(selectWords)
  const listFiltering = useSelector(selectWordListFilteringReqData)
  const optionsWordListFilterFormPracticeCount =
    useSelectOptionsWordListFilterFormPracticeCount()
  const latestOptionsWordListFilteringFormLesson = useLatest(
    optionsWordListFilterFormLesson,
  )

  const { isTouringAppPage, tourProgress } = useSelector(selectTour)
  const isTourOpen = isTouringAppPage

  const tourSteps = useMemo(() => {
    return [
      {
        key: TourKeys.List,
        target: () =>
          document.querySelector(
            '.tour-target-word-list-item-0',
          ) as HTMLElement,
        title: (
          <div className={styles.tourStepContainer}>
            <div className={styles.layout}>
              <div className={`${styles.content} relative`}>
                <div>
                  Words with scores{' '}
                  <span className={styles['highlight-lg']}>
                    below 50 points
                  </span>{' '}
                  will appear in the Wrong Word list.
                </div>
                <div className={`font-semibold`}>
                  分數<span className={styles.highlight}>低於50分</span>
                  嘅生字先會被列入錯字簿。
                </div>
                <div>
                  Words with{' '}
                  <span className={styles['highlight-lg']}>scores 80</span>{' '}
                  points or above after practicing will automatically be taken
                  off the Wrong Word List.
                </div>
                <div className={`font-semibold`}>
                  再次练习攞到
                  <span className={styles.highlight}>80分或以上</span>
                  嘅生字，會自動甩咗錯字簿 🎓
                </div>
                <div
                  className={`absolute`}
                  style={{
                    fontSize: 36,
                    right: -18,
                    bottom: 0,
                    transform: 'rotateZ(15deg)',
                  }}
                >
                  ✅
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
      [TourKeysModule.Word]: true,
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

  useEffect(() => {
    dispatch(wordsAction.setRefreshWordList(true))

    return () => {
      dispatch(wordsAction.clearWordsState())
    }
  }, [dispatch])

  useEffect(() => {
    if (!router.isReady || hasRestoreSearchParams) {
      return
    }
    const {} = router.query

    const filtering: Partial<WordsState['wordListFiltering']> = {}
    if (router.query['time']) {
      const option = optionsWordListFilterFormTime.find(
        (option) => router.query['time'] === option.label,
      )
      if (option) {
        filtering['time'] = option
      }
    }
    if (router.query['score']) {
      const option = optionsWordListFilterFormScore.find(
        (option) => router.query['score'] === option.label,
      )
      if (option) {
        filtering['score'] = option
      }
    }
    if (router.query['practiceCount']) {
      const option = optionsWordListFilterFormPracticeCount.find(
        (option) => router.query['practiceCount'] === option.label,
      )
      if (option) {
        filtering['practiceCount'] = option
      }
    }
    if (router.query['category']) {
      const value = Array.isArray(router.query['category'])
        ? router.query['category']
        : [router.query['category']]
      filtering['category'] = []
      value.forEach((v) => {
        const option = optionsWordListFilterFormCategory.find(
          (option) => v === option.label,
        )
        if (option) {
          filtering['category']?.push(option)
        }
      })
    }
    if (router.query['lesson']) {
      const value = Array.isArray(router.query['lesson'])
        ? router.query['lesson']
        : [router.query['lesson']]
      // filtering['lesson'] = value.map((v) => ({ value: Number.parseInt(v) }))
      filtering['lesson'] = value.map((v) => ({ key: v }))
    }
    dispatch(wordsAction.setWordListFiltering(filtering))

    let sorting = null
    optionsWordListSorting.some((option) => {
      if (router.query['sortBy'] === option.label) {
        sorting = option.sort
        return true
      }
      return false
    })
    if (sorting) {
      dispatch(wordsAction.setWordListSorting(sorting))
    }

    const pageNum = Number.parseInt(router.query.pageNum as string)
    const pageSize = Number.parseInt(router.query.pageSize as string)
    const pagination: Partial<WordsState['wordListPagination']> = {}
    if (Number.isInteger(pageNum)) {
      pagination['current'] = pageNum
    }
    if (
      Number.isInteger(pageSize) &&
      listPagination.pageSizes.includes(pageSize)
    ) {
      pagination['pageSize'] = pageSize
    }
    dispatch(wordsAction.setWordListPagination(pagination))

    console.log(router.query, filtering, sorting, pagination)
    setHasRestoreSearchParams(true)
  }, [
    dispatch,
    hasRestoreSearchParams,
    listPagination.pageSizes,
    optionsWordListFilterFormPracticeCount,
    router.isReady,
    router.query,
  ])

  useEffect(() => {
    const fetchListWord = async () => {
      const reqFiltering = listFiltering
      const reqSorting = {
        sort: listSorting,
      }
      const reqData = {
        ...reqFiltering,
        ...reqSorting,
      }
      if (
        WORD_TYPE_ARCHIVED !== router.query.type &&
        !reqData['minScore'] &&
        !reqData['maxScore']
      ) {
        reqData['maxScore'] = WORD_TYPE_ARCHIVED_SCORE_MIN
      }

      const searchParamsFiltering: { [k: string]: any } = {
        time: null,
        score: null,
        practiceCount: null,
        category: null,
        lesson: null,
      }
      optionsWordListFilterFormTime.some((option) => {
        if (
          reqFiltering.startDate === option.data.startDate &&
          reqFiltering.endDate === option.data.endDate
        ) {
          searchParamsFiltering['time'] = option.label
          return true
        }
        return false
      })
      optionsWordListFilterFormScore.some((option) => {
        if (
          reqFiltering.minScore === option.data.minScore &&
          reqFiltering.maxScore === option.data.maxScore
        ) {
          searchParamsFiltering['score'] = option.label
          return true
        }
        return false
      })
      optionsWordListFilterFormPracticeCount.some((option) => {
        if (
          reqFiltering.minPracticeCount === option.data.minPracticeCount &&
          reqFiltering.maxPracticeCount === option.data.maxPracticeCount
        ) {
          searchParamsFiltering['practiceCount'] = option.label
          return true
        }
        return false
      })
      if ((reqFiltering.partOfSpeech?.length as number) > 0) {
        searchParamsFiltering['category'] = []
        reqFiltering.partOfSpeech?.forEach((v) => {
          const option = optionsWordListFilterFormCategory.find(
            (option) => v === option.value,
          )
          if (option) {
            searchParamsFiltering['category'].push(option.label)
          }
        })
      }
      if (
        (reqFiltering.contentId?.length as number) > 0 ||
        (reqFiltering.courseId?.length as number) > 0
      ) {
        searchParamsFiltering['lesson'] = []
        // latestOptionsWordListFilteringFormLesson.current?.forEach((course) => {
        //   const courseId = course.value
        //   const courseName = course.label
        //   const children: WordsState['optionsWordListFilterFormLesson'] =
        //     course.children
        //   if (reqFiltering.courseId?.includes(courseId as number)) {
        //     searchParamsFiltering['lesson'].push(course.key)
        //   } else {
        //     children?.forEach((lesson) => {
        //       const { value: lessonId, label: lessonName } = lesson
        //       if (reqFiltering.contentId?.includes(lessonId as number)) {
        //         searchParamsFiltering['lesson'].push(lesson.key)
        //       }
        //     })
        //   }
        // })
        reqFiltering.courseId?.forEach((v) => {
          searchParamsFiltering['lesson'].push(`course_${v}`)
        })
        reqFiltering.contentId?.forEach((v) => {
          searchParamsFiltering['lesson'].push(`lesson_${v}`)
        })
      }
      const searchParamsPagination = {
        pageNum: listPagination.current,
        pageSize: listPagination.pageSize,
      }
      const searchParamsSorting = {
        sortBy: optionsWordListSorting.find((option) => {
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
      router.replace(
        {
          pathname: router.pathname,
          query: { ...router.query, ...searchParams },
        },
        undefined,
        {
          shallow: true,
        },
      )

      const reqId = Date.now().toString()
      callGetListWordReqId.current = reqId
      // @ts-ignore
      const result = await callGetListWord(reqData)
      console.log('callGetListWord', reqData, result)
      dispatch(wordsAction.setRefreshWordList(false))
      if (callGetListWordReqId.current !== reqId) {
        return
      }

      const { data, statusCode, error } = result ?? {}
      if (!Array.isArray(data)) {
        message.error(error?.message || `Request failed`)
        return
      }
      dispatch(wordsAction.setPracticeWords(data))
      dispatch(wordsAction.setWordListPagination({ total: data.length }))
    }

    if (refreshWordList) {
      if (!isBeforeLoadDataProcessDone) {
        return
      }
      if (!hasRestoreSearchParams) {
        return
      }
      if (isLoadingGetListWord) {
        return
      }
      fetchListWord()
    }
  }, [
    callGetListWord,
    dispatch,
    refreshWordList,
    listFiltering,
    listSorting,
    isLoadingGetListWord,
    router.query.type,
    router,
    optionsWordListFilterFormPracticeCount,
    listPagination,
    hasRestoreSearchParams,
    isBeforeLoadDataProcessDone,
    latestOptionsWordListFilteringFormLesson,
  ])

  return (
    <PageLayout>
      <div className={styles.pageContainer}>
        <LoadingOverlay isLoading={isLoadingGetListWord} />
        {/* <div className={styles.bgLayer}>
        <Image src={imageStudentBg} alt="" width={1374} height={1144} />
      </div> */}
        <div className={styles.pageLayer}>
          <Flex className={styles.page} vertical={true} gap={16}>
            <div className={styles.pageHeaderLayout}>
              <PageHeader />
              <ListToolbar />
            </div>
            {/* <Col flex={1}> */}
            <List />
            {/* </Col> */}
          </Flex>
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

Words.getLayout = (page: ReactElement) => {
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

export default Words
