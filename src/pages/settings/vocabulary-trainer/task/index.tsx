import React from 'react'
import { NextPageWithLayout } from '~/pages/_app'
import Head from 'next/head'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import { APP_TITLE } from '~/constant/app'
import VocabBankTaskSettingsPage from '~/pageComponents/settings/pages/VocabBankTaskSettings'
import { PAGE_TITLE } from '~/pageComponents/settings/constants'
import PageLayout from '~/components/StudentLayout/PageLayout'

const Page: NextPageWithLayout = () => {
  return (
    <PageLayout>
      <VocabBankTaskSettingsPage />
    </PageLayout>
  )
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
