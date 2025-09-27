import React from 'react'
import { NextPageWithLayout } from '~/pages/_app'
import StudentLayout from '~/components/StudentLayout/StudentLayoutV2'
import Practice from '~/pageComponents/think-and-speak/pages/practice'
import { APP_TITLE } from '~/constant/app'
import { moduleName } from '~/pageComponents/think-and-speak/constant'
import Head from 'next/head'
import { useRouter } from 'next/router'

const PracticePage: NextPageWithLayout = () => {
  const router = useRouter()
  const { id } = router.query

  return <Practice courseId={router.isReady ? (id as string) : ''} />
}

PracticePage.getLayout = (page) => {
  return (
    <StudentLayout>
      <Head>
        <title>
          {APP_TITLE} - {moduleName}
        </title>
      </Head>
      {page}
    </StudentLayout>
  )
}

export default PracticePage
