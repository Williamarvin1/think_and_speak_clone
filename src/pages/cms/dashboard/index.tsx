import React, { ReactElement } from 'react'
import styles from './index.module.scss'
import { NextPageWithLayout } from '~/pages/_app'
import AdminLayout from '~/components/AdminLayout/AdminLayout'
import GeneralPageHeader from '~/components/AdminLayout/GeneralPageHeader'
import Head from 'next/head'
import { APP_TITLE } from '~/constant/app'

const PAGE_TITLE = 'Dashboard'

interface DashboardProps {}

const Dashboard: NextPageWithLayout<DashboardProps> = () => {
  return <div>dashboard</div>
}

Dashboard.getLayout = (page: ReactElement) => {
  return (
    <AdminLayout>
      <Head>
        <title>
          {APP_TITLE} - {PAGE_TITLE}
        </title>
      </Head>
      <div className={`flex flex-col h-full`}>
        <GeneralPageHeader />
        <div className={`flex-1 h-0 overflow-auto`}>{page}</div>
      </div>
    </AdminLayout>
  )
}

export default Dashboard
