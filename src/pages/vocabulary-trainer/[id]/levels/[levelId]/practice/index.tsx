import React from 'react'
import { NextPageWithLayout } from '~/pages/_app'
import Head from 'next/head'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import { APP_TITLE } from '~/constant/app'
import { PAGE_TITLE } from '~/pageComponents/vocab-bank/constant'
import { useRouter } from 'next/router'
import dynamic from 'next/dynamic'
const PracticePage = dynamic(
  () => import('~/pageComponents/vocab-bank/pages/Practice'),
  {
    ssr: false,
  },
)

const Page: NextPageWithLayout = () => {
  const router = useRouter()

  const id = router.query.id as string
  const levelId = router.query.levelId as string

  return <PracticePage categoryId={id} levelId={levelId} />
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
