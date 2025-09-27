import React, { ReactElement, useEffect, useMemo, useState } from 'react'
import styles from './index.module.scss'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import Head from 'next/head'
import ChatBox from '~/pageComponents/ai-chat/ChatBox'
import { message, Tour, TourProps, TourStepProps } from 'antd'
import { useRouter } from 'next/router'
import Image from 'next/image'
import imgTutorial from '~/assets/images/ai-tutor-tutorial.png'
import { useSelector } from 'react-redux'
import { useDispatch } from 'react-redux'
import { selectTour, tourAction } from '~/redux/tour/slice'
import { APP_TITLE, TourKeys as TourKeysModule } from '~/constant/app'
import { useCallUpdateUserGuide } from '~/api/call/studentPlatform/callSettingsApi'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import PageLayout from '~/components/StudentLayout/PageLayout'

const pageTitle = `AI Tutor`

const TourKeys = {
  Voice: 'Voice',
}

interface Props {}

function ChatPage({}: Props) {
  const router = useRouter()
  const dispatch = useDispatch()

  const { call } = useCallUpdateUserGuide()

  const { isPreviewing, isBeforeLoadDataProcessDone } = useSelector(
    selectAppStudentPlatform,
  )

  const { subscriptionStatus } = useSelector(selectAppStudentPlatform)
  const isFetchedSubscriptionStatus = 'boolean' === typeof subscriptionStatus
  const isSubscribed = !!subscriptionStatus

  const { isTouringAppPage, tourProgress } = useSelector(selectTour)
  const isTourOpen = isTouringAppPage

  const tourSteps = useMemo(() => {
    return [
      {
        key: TourKeys.Voice,
        target: () =>
          document.querySelector(`.tour-target-ai-tutor-voice`) as HTMLElement,
        title: (
          <div className={styles.tourStepContainer}>
            <div className={styles.layout}>
              <div className={styles.content}>
                <div>
                  Send <span className={styles['highlight-lg']}>voice</span> and
                  it will be automatically converted into text, making
                  communication smooth and efficient.
                </div>
                <div className={`font-semibold`}>
                  <span className={styles.highlight}>傳送語音訊息</span>
                  即可自動轉換為文字，溝通流暢高效。🚀🚀
                </div>
                <div className={`text-center`}>
                  <Image height={150} src={imgTutorial} alt="" />
                </div>
              </div>
            </div>
          </div>
        ),
        placement: 'top' as TourStepProps['placement'],
        prevButtonProps: { children: null },
        nextButtonProps: { className: 'ant-btn-lg ant-btn-round' },
      },
    ]
  }, [])
  const initialTourKey = TourKeys.Voice
  const [currentTourKey, setCurrentTourKey] = useState(initialTourKey)
  const currentTourStepIndex = useMemo(() => {
    return tourSteps.findIndex((step) => currentTourKey === step.key)
  }, [currentTourKey, tourSteps])
  const handleTourClose: TourProps['onClose'] = (current) => {
    dispatch(tourAction.setState({ isTouringAppPage: false }))

    const newTourProgress = {
      ...tourProgress,
      [TourKeysModule.AI]: true,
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
    if (!isBeforeLoadDataProcessDone) {
      return
    }
    if (isFetchedSubscriptionStatus) {
      if (!isSubscribed || isPreviewing) {
        if (isPreviewing) {
          message.info(`AI Tutor is forbidden in preview mode`)
        }
        router.push('/dashboard')
      }
    }
  }, [
    router,
    isFetchedSubscriptionStatus,
    isSubscribed,
    isPreviewing,
    isBeforeLoadDataProcessDone,
  ])

  return (
    <PageLayout>
      <div className={styles.page}>
        <ChatBox />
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

ChatPage.getLayout = (page: ReactElement) => {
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

export default ChatPage
