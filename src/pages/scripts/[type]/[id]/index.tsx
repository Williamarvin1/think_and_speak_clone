import React, { ReactElement, useEffect, useState } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { NextPageWithLayout } from '~/pages/_app'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import { useRouter } from 'next/router'
import PageHeader from '~/pageComponents/script-detail/PageHeader'
// import PageFooter from '~/pageComponents/script-detail/PageFooter'
import { Col, Flex, message } from 'antd'
import PracticeRecords from '~/pageComponents/script-detail/PracticeRecords'
import { useCallGetInfoScript } from '~/api/call/studentPlatform/callScriptsApi'
import { useSelector } from 'react-redux'
import { useDispatch } from 'react-redux'
import { selectScripts, scriptsAction } from '~/redux/scripts/slice'
import NewRecordResultDialog from '~/pageComponents/script-detail/NewRecordResultDialog'
import Head from 'next/head'
import Descriptions from '~/pageComponents/script-detail/Descriptions'
import dynamic from 'next/dynamic'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import Image from 'next/image'
import imageStudentBg from '~/assets/images/student-platform-bg.jpg'
import PracticeItemViewDialog from '~/pageComponents/script-detail/PracticeItemViewDialog'
import PageTitle from '~/pageComponents/script-detail/PageTitle'
import PageAction from '~/pageComponents/script-detail/PageAction'
import useBreakpoints from '~/hooks/useBreakpoints'
import ScriptContent from '~/pageComponents/script-detail/ScriptContent'
import PreviewControlVisible from '~/components/StudentLayout/PreviewControlVisible'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { RecordIcon } from '~/assets/icons/RecordIcon'
import { APP_TITLE } from '~/constant/app'
import PageLayout from '~/components/StudentLayout/PageLayout'
import classNames from 'classnames'
import { LeftOutlined } from '@ant-design/icons'

const PAGE_TITLE = 'Personalized Scripts'

const PageFooter = dynamic(
  async () => import('~/pageComponents/script-detail/PageFooter'),
  { ssr: false },
)

export interface ScriptDetailProps {}

const ScriptDetail: NextPageWithLayout<ScriptDetailProps> = ({}) => {
  const router = useRouter()
  const dispatch = useDispatch()

  const breakpoints = useBreakpoints()

  const { callGetInfoScript, isLoading: isLoadingGetInfoScript } =
    useCallGetInfoScript()

  const { id } = router.query

  const { isPreviewing, isBeforeLoadDataProcessDone, isLoadAppDataDone } =
    useSelector(selectAppStudentPlatform)

  const { subscriptionStatus } = useSelector(selectAppStudentPlatform)
  const isFetchedSubscriptionStatus = 'boolean' === typeof subscriptionStatus
  const isSubscribed = !!subscriptionStatus

  const {
    refreshScriptDetail,
    scriptDetailPracticeSorting: practiceSorting,
    isRecordingUserAudio,
  } = useSelector(selectScripts)

  // useEffect(() => {
  //   if (isPreviewing) {
  //     return
  //   }
  //   if (isFetchedSubscriptionStatus && !isSubscribed) {
  //     router.push('/dashboard')
  //   }
  // }, [router, isFetchedSubscriptionStatus, isSubscribed, isPreviewing])

  useEffect(() => {
    dispatch(scriptsAction.setRefreshScriptDetail(true))

    return () => {
      dispatch(scriptsAction.clearScriptDetailState())
    }
  }, [dispatch])

  useEffect(() => {
    const fetchInfoScript = async () => {
      const reqData = {
        userScriptId: id as string,
        ...practiceSorting,
      }
      const result = await callGetInfoScript(reqData)
      console.log('callGetInfoScript', reqData, result)
      dispatch(scriptsAction.setRefreshScriptDetail(false))
      const { data, statusCode, error } = result ?? {}
      if (!data) {
        message.error(`Script not exist`)
        // router.replace('/scripts')
        return
      }
      dispatch(scriptsAction.setScriptDetailInfo(data))
      dispatch(
        scriptsAction.setScriptDetailPracticeRecords(
          Array.isArray(data.practices) ? data.practices : [],
        ),
      )
    }

    if (refreshScriptDetail) {
      if (!router.isReady) {
        return
      }
      if (!isLoadAppDataDone) {
        return
      }
      if (isLoadingGetInfoScript) {
        return
      }
      fetchInfoScript()
    }
  }, [
    callGetInfoScript,
    refreshScriptDetail,
    practiceSorting,
    id,
    dispatch,
    isLoadingGetInfoScript,
    router,
    isLoadAppDataDone,
  ])

  // const msgKeyRecording = 'recordingUserScript'
  // useEffect(() => {
  //   if (isRecordingUserAudio) {
  //     message.info({
  //       key: msgKeyRecording,
  //       duration: 0,
  //       className: `mt-20 *:rounded-3xl *:bg-[#3188d0] text-[#fff]`,
  //       content: `Recording...`,
  //       icon: <RecordIcon className={`mr-2 w-[20px] h-[20px] *:fill-[#fff]`} />,
  //     })
  //   } else {
  //     message.destroy(msgKeyRecording)
  //   }
  //   // return () => {
  //   //   message.destroy(msgKeyRecording)
  //   // }
  // }, [isRecordingUserAudio])

  const handleBack = () => {
    router.back()
  }

  const titleText = 'Personalized Scripts'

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
        <LoadingOverlay isLoading={isLoadingGetInfoScript} />
        {/* <div className={styles.bgLayer}>
          <Image src={imageStudentBg} alt="" width={1374} height={1144} />
        </div> */}
        <div className={styles.pageLayer}>
          <div className={styles.page}>
            {!breakpoints.isMobile && <PageHeader />}
            <div className={styles.pageMain}>
              <div className={styles.pageContentContainer}>
                <div
                  className={breakpoints.isDesktop ? 'flex flex-col gap-6' : ''}
                >
                  <div className={styles.pageContentHeader}>
                    <PageTitle />
                    {breakpoints.isMobile ? <ScriptContent /> : null}
                    <PageAction />
                  </div>
                  {(breakpoints.isDesktop || breakpoints.isTablet) && (
                    <ScriptContent />
                  )}
                </div>
                <div className={styles.pageContentMain}>
                  <div className={styles.descriptionsWrapper}>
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
      <NewRecordResultDialog />
      <PracticeItemViewDialog />
    </PageLayout>
  )
}

ScriptDetail.getLayout = (page: ReactElement) => {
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

export default ScriptDetail
