import React, { ReactElement, useEffect } from 'react'
import styles from './index.module.scss'
import { NextPageWithLayout } from '~/pages/_app'
import AdminLayout from '~/components/AdminLayout/AdminLayout'
import GeneralPageHeader from '~/components/AdminLayout/GeneralPageHeader'
import ListFiltering from '~/pageComponents/cms-lesson-list/ListFiltering'
import ListToolbar from '~/pageComponents/cms-lesson-list/ListToolbar'
import List from '~/pageComponents/cms-lesson-list/List'
import Head from 'next/head'
import { useDispatch } from 'react-redux'
import { cmsLessonActions } from '../../../redux/cmsLesson/slice'
import { APP_TITLE } from '~/constant/app'

const PAGE_TITLE = 'Lesson List'

interface LessonsProps {}

const Lessons: NextPageWithLayout<LessonsProps> = () => {
  const dispatch = useDispatch()

  useEffect(() => {
    return () => {
      dispatch(cmsLessonActions.clearListState())
    }
  }, [dispatch])

  return (
    <div className={styles.pageContainer}>
      <div className={`flex flex-col`}>
        <ListFiltering />
        <div className={`px-6 bg-white`}>
          <ListToolbar />
          <List />
        </div>
      </div>
    </div>
  )
}

Lessons.getLayout = (page: ReactElement) => {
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

export default Lessons
