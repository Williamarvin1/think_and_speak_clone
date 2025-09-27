import React from 'react'
import { NextPageWithLayout } from '~/pages/_app'
import StudentLayout from '~/components/StudentLayout/StudentLayoutV2'
import CourseListPage from '~/pageComponents/think-and-speak/pages/courseList'
import { APP_TITLE } from '~/constant/app'
import { moduleName } from '~/pageComponents/think-and-speak/constant'
import Head from 'next/head'

const CoursesPage: NextPageWithLayout = () => {
  return <CourseListPage />
}

CoursesPage.getLayout = (page) => {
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

export default CoursesPage
