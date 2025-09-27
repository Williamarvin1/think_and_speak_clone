import React from 'react'
import { NextPageWithLayout } from '~/pages/_app'
import Head from 'next/head'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import LiveTranslationPage from '~/pageComponents/live-translation/pages/Index/index'
import { APP_TITLE } from '~/constant/app'
import { PAGE_TITLE } from '~/pageComponents/live-translation/constants'

const Page: NextPageWithLayout = () => {
  return <LiveTranslationPage />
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
