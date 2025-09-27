import React from 'react'
import { NextPageWithLayout } from '~/pages/_app'
import Head from 'next/head'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import VocabBankPage from '~/pageComponents/vocab-bank/pages/CategoryList'
import { APP_TITLE } from '~/constant/app'
import { PAGE_TITLE } from '~/pageComponents/vocab-bank/constant'

const Page: NextPageWithLayout = () => {
  return <VocabBankPage />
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
