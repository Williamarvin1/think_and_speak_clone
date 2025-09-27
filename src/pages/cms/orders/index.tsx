import React, { ReactElement, useEffect } from 'react'
import styles from './index.module.scss'
import { NextPageWithLayout } from '~/pages/_app'
import AdminLayout from '~/components/AdminLayout/AdminLayout'
import Head from 'next/head'
import GeneralPageHeader from '~/components/AdminLayout/GeneralPageHeader'
import { useDispatch } from 'react-redux'
import { cmsOrderActions } from '~/redux/cmsOrder/slice'
import ListFiltering from '~/pageComponents/cms-order-list/ListFiltering'
import ListToolbar from '~/pageComponents/cms-order-list/ListToolbar'
import List from '~/pageComponents/cms-order-list/List'
import { APP_TITLE } from '~/constant/app'

const pageTitle = 'Order List'

interface Props {}

const OrderListPage: NextPageWithLayout<Props> = ({}) => {
  const dispatch = useDispatch()

  useEffect(() => {
    return () => {
      dispatch(cmsOrderActions.clearListState())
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

OrderListPage.getLayout = (page: ReactElement) => {
  return (
    <AdminLayout>
      <Head>
        <title>
          {APP_TITLE} - {pageTitle}
        </title>
      </Head>
      <div className={`flex flex-col h-full`}>
        <GeneralPageHeader />
        <div className={`flex-1 h-0 overflow-auto`}>{page}</div>
      </div>
    </AdminLayout>
  )
}

export default OrderListPage
