import React, { useEffect, useMemo } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import Image from 'next/image'
import imgBg from '~/assets/images/student-platform-bg-4.png'
import classNames from 'classnames'
import {
  CaretLeftFilled,
  CaretRightFilled,
  CheckCircleFilled,
  LeftOutlined,
} from '@ant-design/icons'
import CategoryInfoCard from '../../components/CategoryInfoCard'
import { message, Progress, Steps } from 'antd'
import { useRouter } from 'next/router'
import useBreakpoints from '~/hooks/useBreakpoints'
import { RoutePatterns } from '../../constant'
import { useDispatch } from 'react-redux'
import { selectVocabBank, vocabBankActions } from '../../slice'
import {
  useCallGetItemSeries,
  useCallGetListSeriesChapter,
} from '~/api/call/studentPlatform/callVocabBankApi'
import { useSelector } from 'react-redux'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { parse } from 'date-fns'
import PageLayout from '~/components/StudentLayout/PageLayout'

const placeholder = '-'

export interface CategoryDetailPageProps {
  id: string
}

export default function CategoryDetailPage(props: CategoryDetailPageProps) {
  const { id } = props

  const dispatch = useDispatch()

  const router = useRouter()

  const breakpoints = useBreakpoints()

  const { call: callGetItem, isLoading: isLoadingGetItem } =
    useCallGetItemSeries()
  const { call: callGetList, isLoading: isLoadingGetList } =
    useCallGetListSeriesChapter()

  const { isPreviewing, isBeforeLoadDataProcessDone } = useSelector(
    selectAppStudentPlatform,
  )

  const { subscriptionStatus } = useSelector(selectAppStudentPlatform)
  const isFetchedSubscriptionStatus = 'boolean' === typeof subscriptionStatus
  const isSubscribed = !!subscriptionStatus

  const { refreshDetail, detailId, detailData, detailSubListData } =
    useSelector(selectVocabBank)

  const handleBack = () => {
    // router.back()
    router.push({
      pathname: RoutePatterns.categoryList,
    })
  }

  const handlePracticeAgain = (item: (typeof detailSubListData)[number]) => {
    handleStartPractice(item)
  }

  const handleStartPractice = (item: (typeof detailSubListData)[number]) => {
    router.push({
      pathname: RoutePatterns.practice,
      query: {
        id: detailId,
        levelId: item.id,
      },
    })
  }

  const handleContinuePractice = (item: (typeof detailSubListData)[number]) => {
    handleStartPractice(item)
  }

  useEffect(() => {
    dispatch(vocabBankActions.setState({ detailId: id, refreshDetail: !!id }))

    return () => {
      dispatch(vocabBankActions.clearDetailState())
    }
  }, [dispatch, id])

  // useEffect(() => {
  //   if (isPreviewing) {
  //     return
  //   }
  //   if (isFetchedSubscriptionStatus && !isSubscribed) {
  //     router.push('/dashboard')
  //   }
  // }, [router, isFetchedSubscriptionStatus, isSubscribed, isPreviewing])

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const reqData = {
          id: detailId,
        }
        const result = await callGetItem(reqData)
        console.log('fetchDetail', reqData, result)
        const { data, statusCode, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        dispatch(
          vocabBankActions.setState({
            detailData: data,
          }),
        )
      } catch (err: any) {
        console.log(`fetchDetail err`, err)
        message.error({ content: err?.message || `Request failed` })
      }
    }
    const fetchList = async () => {
      try {
        const reqData = {
          isActive: true,
          vocabBankId: detailId,
          pageNum: 1,
          pageSize: 10000,
        }
        const result = await callGetList(reqData)
        console.log('fetchList', reqData, result)
        const { data, statusCode, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        dispatch(
          vocabBankActions.setState({
            detailSubListData: Array.isArray(data.records) ? data.records : [],
          }),
        )
      } catch (err: any) {
        console.log(`fetchList err`, err)
        message.error({ content: err?.message || `Request failed` })
      }
    }

    if (refreshDetail) {
      if (!isBeforeLoadDataProcessDone) {
        return
      }
      if (isLoadingGetItem || isLoadingGetList) {
        return
      }
      fetchDetail()
      fetchList()
      dispatch(vocabBankActions.setState({ refreshDetail: false }))
    }
  }, [
    dispatch,
    detailId,
    isBeforeLoadDataProcessDone,
    refreshDetail,
    callGetList,
    isLoadingGetItem,
    isLoadingGetList,
    callGetItem,
  ])

  const lastPracticeIndex = useMemo(() => {
    let lastPracticeTimeDate: Date | null = null
    let lastPracticeIndex = -1
    detailSubListData.forEach((item, index) => {
      try {
        const date = parse(
          item.lastPractice || '',
          `yyyy-MM-dd'T'HH:mm:ss`,
          new Date(),
        )
        if (
          (!Number.isNaN(date.getTime()) && !lastPracticeTimeDate) ||
          (lastPracticeTimeDate?.getTime() ?? -Infinity) < date.getTime()
        ) {
          lastPracticeTimeDate = date
          lastPracticeIndex = index
        }
      } catch (err: any) {}
    })
    return lastPracticeIndex
  }, [detailSubListData])
  const steps = (detailSubListData || [])
    .toSorted((a, b) => {
      if (a.level > b.level) {
        return 1
      } else if (a.level <= b.level) {
        return -1
      } else {
        return a.name > b.name ? 1 : a.name < b.name ? -1 : 0
      }
    })
    .map((item, index) => {
      const wordsCompleted = item.roundCompleted
      const wordsTotal = item.wordTotal
      const wordsRequired = item.completeRequireWords

      const isCompleted =
        item.isRoundCompleted ||
        (wordsCompleted &&
          ((wordsTotal && wordsCompleted >= wordsTotal) ||
            (wordsRequired && wordsCompleted >= wordsRequired)))
      const isLastPractice = lastPracticeIndex === index
      // const isDone = item.isCompleted
      const isDone = isCompleted
      const isDoing = !isDone && item.roundPracticed
      const isToDo = !isDone && !item.roundPracticed
      if (isDone) {
        return {
          className: styles['step-done'],
          description: (
            <div className={classNames(styles.stepContent)}>
              <div className={classNames(styles.stepContentContainer)}>
                <div className={styles.layout}>
                  <div className={styles.main}>{item.name}</div>
                  <div className={styles.extra}>
                    <button
                      className={classNames(stylesButton['btn-link'])}
                      onClick={() => handlePracticeAgain(item)}
                    >
                      {/* {`Practice Again`} */}
                      {`View Result`}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ),
          icon: <CheckCircleFilled />,
        }
      }
      if (isDoing) {
        // TODO: total according to user settings
        const progressPercentInt = item.wordTotal
          ? (item.wordPracticed / item.wordTotal) * 100
          : 0
        if (isLastPractice) {
          return {
            className: classNames(styles['step-doing'], styles['step-latest']),
            description: (
              <div className={classNames(styles.stepContent)}>
                <div className={classNames(styles.stepContentContainer)}>
                  <div className={styles.layout}>
                    <div className={styles.main}>{item.name}</div>
                    <div className={styles.extra}>
                      <button
                        className={classNames(stylesButton['btn-link'])}
                        onClick={() => handleContinuePractice(item)}
                      >{`Keep Going`}</button>
                    </div>
                  </div>
                  {/* <div className={styles.progress}>
                    <Progress
                      type="dashboard"
                      percent={progressPercentInt}
                      size={breakpoints.isMobile ? 70 : 100}
                      strokeColor="#2ED359"
                      strokeWidth={6}
                      trailColor="#E3FFEA"
                      gapPosition="right"
                      gapDegree={120}
                    />
                  </div> */}
                  <div className={styles.tag}>{`Last Practice`}</div>
                </div>
              </div>
            ),
            icon: <CaretRightFilled />,
          }
        } else {
          return {
            className: classNames(styles['step-doing']),
            description: (
              <div className={classNames(styles.stepContent)}>
                <div className={classNames(styles.stepContentContainer)}>
                  <div className={styles.layout}>
                    <div className={styles.main}>{item.name}</div>
                    <div className={styles.extra}>
                      <button
                        className={classNames(stylesButton['btn-link'])}
                        onClick={() => handleContinuePractice(item)}
                      >{`Keep Going`}</button>
                    </div>
                  </div>
                  {/* <div className={styles.progress}>
                    <Progress
                      type="dashboard"
                      percent={progressPercentInt}
                      size={breakpoints.isMobile ? 70 : 100}
                      strokeColor="#2ED359"
                      strokeWidth={6}
                      trailColor="#E3FFEA"
                      gapPosition="right"
                      gapDegree={120}
                    />
                  </div> */}
                </div>
              </div>
            ),
            icon: <div className={styles.iconRound}></div>,
          }
        }
      }
      if (isToDo) {
        return {
          className: styles['step-not-start'],
          description: (
            <div className={classNames(styles.stepContent)}>
              <div className={classNames(styles.stepContentContainer)}>
                <div className={styles.layout}>
                  <div className={styles.main}>{item.name}</div>
                  <div className={styles.extra}>
                    <button
                      className={classNames(stylesButton['btn-primary'])}
                      onClick={() => handleStartPractice(item)}
                    >{`Get Started`}</button>
                  </div>
                </div>
              </div>
            </div>
          ),
          icon: <div className={styles.iconRound}></div>,
        }
      }
      return null
    })
    .filter((v): v is NonNullable<typeof v> => v !== null)

  // const titleText = detailData?.name || 'Vocabulary Trainer'
  const titleText = 'Vocabulary Trainer'

  return (
    <PageLayout
      headerMain={<div className={`pr-0 text-center`}>{titleText}</div>}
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
    >
      <div className={styles.page}>
        <div className={styles.pageBg}>
          <Image src={imgBg} width={2752} height={1833} alt="" />
        </div>
        <div className={styles.pageContainer}>
          <div className={styles.layout}>
            {!breakpoints.isMobile && (
              <div className={styles.pageHeader}>
                <button
                  className={classNames(stylesButton['btn-outlined'])}
                  onClick={handleBack}
                >
                  <div className={stylesButton['layout']}>
                    <CaretLeftFilled
                      className={stylesButton['icon']}
                      style={{ color: '#31D05B' }}
                    />
                    <div>Back</div>
                  </div>
                </button>
              </div>
            )}

            <div className={styles.pageMain}>
              <div className={styles.layout}>
                <div className={styles.pageContentHeader}>
                  <div className={styles.pageTitle}>
                    {detailData?.name || placeholder}
                  </div>
                </div>
                <div className={styles.pageContentMain}>
                  <div className={styles.layout}>
                    <div className={styles.heading}>
                      <CategoryInfoCard />
                    </div>
                    <div className={styles.main}>
                      <div className={styles.steps}>
                        <Steps direction="vertical" current={5} items={steps} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
