import React from 'react'
import { NextPageWithLayout } from '~/pages/_app'
import Head from 'next/head'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import { APP_TITLE } from '~/constant/app'
import { PAGE_TITLE } from '~/pageComponents/vocab-bank/constant'
import CategoryDetailPage from '~/pageComponents/vocab-bank/pages/CategoryDetail'
import { useRouter } from 'next/router'

const Page: NextPageWithLayout = () => {
  const router = useRouter()

  const id = router.query.id as string

  return <CategoryDetailPage id={id} />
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
