import React, { ReactElement, useEffect, useMemo, useState } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { NextPageWithLayout } from '~/pages/_app'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import { useRouter } from 'next/router'
import PageHeader from '~/pageComponents/word-detail/PageHeader'
// import PageFooter from '~/pageComponents/word-detail/PageFooter'
import { Col, Flex, message } from 'antd'
import PracticeRecords from '~/pageComponents/word-detail/PracticeRecords'
import { useCallGetInfoWord } from '~/api/call/studentPlatform/callWordsApi'
import { useSelector } from 'react-redux'
import { AppState } from '~/redux/store'
import { useDispatch } from 'react-redux'
import { selectWords, wordsAction } from '~/redux/words/slice'
import DictionaryDialog from '~/pageComponents/word-detail/DictionaryDialog'
import NewRecordResultDialog from '~/pageComponents/word-detail/NewRecordResultDialog'
import Head from 'next/head'
import Descriptions from '~/pageComponents/word-detail/Descriptions'
import dynamic from 'next/dynamic'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import Image from 'next/image'
import imageStudentBg from '~/assets/images/student-platform-bg.jpg'
import PageTitle from '~/pageComponents/word-detail/PageTitle'
import PageAction from '~/pageComponents/word-detail/PageAction'
import useBreakpoints from '~/hooks/useBreakpoints'
import PhonemeBoard from '~/pageComponents/word-detail/PhonemeBoard'
import { parse } from 'date-fns'
import PreviewControlVisible from '~/components/StudentLayout/PreviewControlVisible'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { APP_TITLE } from '~/constant/app'
import PageLayout from '~/components/StudentLayout/PageLayout'
import classNames from 'classnames'
import { LeftOutlined } from '@ant-design/icons'

const PAGE_TITLE = 'Words'

const PageFooter = dynamic(
  async () => import('~/pageComponents/word-detail/PageFooter'),
  { ssr: false },
)

interface WordDetailProp {}

const WordDetail: NextPageWithLayout<WordDetailProp> = ({}) => {
  const router = useRouter()
  const dispatch = useDispatch()

  const breakpoints = useBreakpoints()

  const { callGetInfoWord, isLoading: isLoadingGetInfoWord } =
    useCallGetInfoWord()

  const { id } = router.query

  const { isPreviewing, isBeforeLoadDataProcessDone } = useSelector(
    selectAppStudentPlatform,
  )

  const { subscriptionStatus } = useSelector(selectAppStudentPlatform)
  const isFetchedSubscriptionStatus = 'boolean' === typeof subscriptionStatus
  const isSubscribed = !!subscriptionStatus

  const {
    refreshWordDetail,
    wordDetailPracticeSorting: practiceSorting,
    wordDetailPracticeRecords,
  } = useSelector(selectWords)

  const practiceRecordsSorted = useMemo(() => {
    return wordDetailPracticeRecords?.toSorted((a, b) => {
      try {
        const prevTime = parse(
          a['practiceTime'] as string,
          `yyyy-MM-dd'T'HH:mm:ss`,
          new Date(),
        )
        const nextTime = parse(
          b['practiceTime'] as string,
          `yyyy-MM-dd'T'HH:mm:ss`,
          new Date(),
        )
        return nextTime.getTime() - prevTime.getTime()
      } catch (err: any) {
        return 0
      }
    })
  }, [wordDetailPracticeRecords])
  const latestPractice = practiceRecordsSorted?.[0]

  // useEffect(() => {
  //   if (isPreviewing) {
  //     return
  //   }
  //   if (isFetchedSubscriptionStatus && !isSubscribed) {
  //     router.push('/dashboard')
  //   }
  // }, [router, isFetchedSubscriptionStatus, isSubscribed, isPreviewing])

  useEffect(() => {
    dispatch(wordsAction.setRefreshWordDetail(true))

    return () => {
      dispatch(wordsAction.clearWordDetailState())
    }
  }, [dispatch])

  useEffect(() => {
    const fetchInfoWord = async () => {
      const reqData = {
        userVocabularyId: id as string,
        ...practiceSorting,
      }
      const result = await callGetInfoWord(reqData)
      console.log('callGetInfoWord', reqData, result)
      dispatch(wordsAction.setRefreshWordDetail(false))
      const { data, statusCode, error } = result ?? {}
      if (!data) {
        message.error(`Word not exist`)
        router.replace('/words')
        return
      }
      dispatch(wordsAction.setWordDetailInfo(data))
      dispatch(
        wordsAction.setWordDetailPracticeRecords(
          Array.isArray(data.practices) ? data.practices : [],
        ),
      )
    }

    if (refreshWordDetail) {
      if (!router.isReady) {
        return
      }
      if (!isBeforeLoadDataProcessDone) {
        return
      }
      if (isLoadingGetInfoWord) {
        return
      }
      fetchInfoWord()
    }
  }, [
    callGetInfoWord,
    refreshWordDetail,
    practiceSorting,
    id,
    dispatch,
    isLoadingGetInfoWord,
    router,
    isBeforeLoadDataProcessDone,
  ])

  const handleBack = () => {
    router.back()
  }

  const titleText = 'Word List'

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
      <div className={styles.pageContainer}>
        <LoadingOverlay isLoading={false} />
        {/* <div className={styles.bgLayer}>
          <Image src={imageStudentBg} alt="" width={1374} height={1144} />
        </div> */}
        <div className={styles.pageLayer}>
          <div className={styles.page}>
            {!breakpoints.isMobile && <PageHeader />}
            <div className={styles.pageMain}>
              <div className={styles.pageContentContainer}>
                <div className={styles.pageContentHeader}>
                  <PageTitle />
                  <PageAction />
                </div>
                <div className={styles.pageContentMain}>
                  <div className={styles.descriptionsWrapper}>
                    {latestPractice?.phonemeScores?.length > 0 && (
                      <PhonemeBoard
                        phonemeScores={latestPractice.phonemeScores}
                      />
                    )}
                    <Descriptions />
                    {/* {(breakpoints.isMobile || breakpoints.isTablet) && (
                      <PageAction />
                    )} */}
                  </div>
                  <div className={`flex-auto`}>
                    <PracticeRecords />
                  </div>
                </div>
              </div>
            </div>
            <PreviewControlVisible>
              <PageFooter />
            </PreviewControlVisible>
          </div>
        </div>
      </div>
      <DictionaryDialog />
      <NewRecordResultDialog />
    </PageLayout>
  )
}

WordDetail.getLayout = (page: ReactElement) => {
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

export default WordDetail
