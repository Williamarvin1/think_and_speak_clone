import React, { ReactElement } from 'react'
import { NextPageWithLayout } from '~/pages/_app'
import Head from 'next/head'
import AdminLayout from '~/components/AdminLayout/AdminLayout'
import GeneralPageHeader from '~/components/AdminLayout/GeneralPageHeader'
import { APP_TITLE } from '~/constant/app'
import { PAGE_TITLE } from '~/pageComponents/cms-progress-report/constant'
import StudentProgressPage from '~/pageComponents/cms-progress-report/pages/StudentProgress'

const Page: NextPageWithLayout = () => {
  return <StudentProgressPage isInsideCMS />
}

Page.getLayout = (page: ReactElement) => {
  return (
    <AdminLayout>
      <Head>
        <title>{[APP_TITLE, PAGE_TITLE].join(' - ')}</title>
      </Head>
      <div className={`flex flex-col h-full`}>
        <GeneralPageHeader />
        <div className={`flex-1 h-0 overflow-auto`}>{page}</div>
      </div>
    </AdminLayout>
  )
}

export default Page
