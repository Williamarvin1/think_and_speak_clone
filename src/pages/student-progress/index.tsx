import React from 'react'
import { NextPageWithLayout } from '~/pages/_app'
import Head from 'next/head'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import { APP_TITLE } from '~/constant/app'
import { PAGE_TITLE } from '~/pageComponents/cms-progress-report/constant'
import StudentProgressPage from '~/pageComponents/cms-progress-report/pages/StudentProgress'

const Page: NextPageWithLayout = () => {
  return <StudentProgressPage />
}

Page.getLayout = (page) => {
  return (
    <>
      <Head>
        <title>{[APP_TITLE, PAGE_TITLE].join(' - ')}</title>
      </Head>
      <StudentLayout>{page}</StudentLayout>
    </>
  )
}

export default Page
