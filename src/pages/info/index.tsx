import React, { ReactElement, useEffect, useMemo, useState } from 'react'
import styles from './index.module.scss'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import Head from 'next/head'
import { Col, Row, Tour, TourProps, TourStepProps } from 'antd'
import useBreakpoints from '~/hooks/useBreakpoints'
import Image from 'next/image'
import imgCourseCoverTutorial from '~/assets/images/course-cover-tutorial.png'
import { useRouter } from 'next/router'
import imageTitleBgYellow from '~/assets/images/dashboard/title-bg-yellow.png'
import { selectTour, tourAction } from '~/redux/tour/slice'
import { useDispatch, useSelector } from 'react-redux'
import { APP_TITLE, TourKeys as TourKeysModule } from '~/constant/app'
import { useCallUpdateUserGuide } from '~/api/call/studentPlatform/callSettingsApi'

const pageTitle = 'Info'

const TourKeys = {
  List: 'List',
}

interface Props {}

function InfoPage({}: Props) {
  const router = useRouter()
  const dispatch = useDispatch()

  const breakpoints = useBreakpoints()

  const { call } = useCallUpdateUserGuide()

  const { isTouringAppPage, tourProgress } = useSelector(selectTour)
  const isTourOpen = isTouringAppPage

  const tourSteps = useMemo(() => {
    return [
      {
        key: TourKeys.List,
        target: () =>
          document.querySelector(`.tour-target-info-list`) as HTMLElement,
        title: (
          <div className={styles.tourStepContainer}>
            <div className={`${styles.layout} ${styles.layoutInfo}`}>
              <div className={styles.title}>
                <div className={`opacity-0`}>{`Info`}</div>
                <div className={styles.decorator}>
                  <Image src={imageTitleBgYellow} alt="" />
                </div>
                <div className={`absolute top-0 left-0 right-0 bottom-0`}>
                  {`Info`}
                </div>
              </div>
              <div className={styles.content}>
                <div>
                  Click here to view the user manual and{' '}
                  <span className={styles['highlight-lg']}>
                    get started quickly⚡️.
                  </span>
                </div>
                <div className={`font-semibold`}>
                  點擊此處查看使用指南，就能快速上手啦！⚡️
                </div>
              </div>
              <div
                className={`absolute`}
                style={{
                  fontSize: 48,
                  top: -48,
                  right: 0,
                  transform: 'rotateZ(15deg)',
                }}
              >
                👀
              </div>
              <div
                className={`absolute`}
                style={{
                  fontSize: 48,
                  bottom: 12,
                  right: 0,
                  transform: 'rotateZ(15deg)',
                }}
              >
                ✌️
              </div>
              <div
                className={`absolute`}
                style={{
                  fontSize: 32,
                  bottom: -12,
                  right: 48,
                  transform: 'rotateZ(-15deg)',
                }}
              >
                ✌️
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
      [TourKeysModule.Info]: true,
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

  const handleTutorial = () => {
    dispatch(tourAction.startAutoTouring())
  }

  return (
    <div className={styles.page}>
      <div className={`flex flex-col gap-8`}>
        <div className={styles.pageTitle}>{pageTitle}</div>
        <div className={styles.listContainer}>
          <Row className={styles.list} gutter={[24, 16]}>
            <Col
              span={breakpoints.isMobile ? 24 : breakpoints.isTablet ? 12 : 8}
            >
              <div
                className={`${styles.listItem} tour-target-info-list`}
                onClick={handleTutorial}
              >
                <div className={styles.listItemLayout}>
                  <div className={styles.listItemBody}>
                    <div className={styles.listItemCover}>
                      <Image src={imgCourseCoverTutorial} alt="" />
                    </div>
                  </div>
                  <div
                    className={styles.listItemFooter}
                  >{`Tutorial about Think & Speak`}</div>
                </div>
              </div>
            </Col>
          </Row>
        </div>
      </div>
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
    </div>
  )
}

InfoPage.getLayout = (page: ReactElement) => {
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

export default InfoPage
