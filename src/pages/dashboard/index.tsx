import React, { ReactElement } from 'react'
import styles from './index.module.scss'
import { NextPageWithLayout } from '../_app'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import Head from 'next/head'
// import Welcome from '~/pageComponents/dashboard/Welcome'
import Welcome from '~/pageComponents/dashboard/WelcomeV2'
import ProgressReportPage from '~/pageComponents/progress-report/pages/index'
import { APP_TITLE } from '~/constant/app'
import PageLayout from '~/components/StudentLayout/PageLayout'

const PAGE_TITLE = 'Dashboard'

export interface DashboardProps {}

const Dashboard: NextPageWithLayout<DashboardProps> = ({}) => {
  return (
    // <div className={styles.page}>
    //   <div className={styles.pageTitle}>My Dashboard</div>
    //   <Welcome />
    // </div>
    <PageLayout>
      <div className={styles.page}>
        <div className={styles.bgLayer}></div>
        <div className={styles.contentLayer}>
          <div className={styles.pageContainer}>
            <div className={styles.layout}>
              <div className={styles.heading}>
                <div className={styles.pageTitle}>My Dashboard</div>
              </div>
              <div className={styles.main}>
                <ProgressReportPage />
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}

Dashboard.getLayout = (page: ReactElement) => {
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

export default Dashboard
