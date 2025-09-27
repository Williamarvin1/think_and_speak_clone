import React, { useEffect, useMemo, useState } from 'react'
import styles from './index.module.scss'
import { useRouter } from 'next/router'
import { useSelector, useDispatch } from 'react-redux'
import AppNav from '~/components/AdminLayout/AppNav'
import { Button, Tabs, TabsProps } from 'antd'
import { LeftOutlined } from '@ant-design/icons'

const routes = [
  { key: 'info', label: 'User Info', pathname: '/cms/users/[id]/edit/info' },
  {
    key: 'courses',
    label: 'Courses',
    pathname: '/cms/users/[id]/edit/courses',
  },
]

interface Props {}

export default function EditPageHeader({}: Props) {
  const router = useRouter()

  const activeKey = routes.find(
    (route) => router.pathname === route.pathname,
  )?.key

  const handleTabsChange: TabsProps['onChange'] = (activeKey) => {
    const nextRoute = routes.find((route) => activeKey === route.key)
    if (!nextRoute) {
      return
    }
    router.replace({
      pathname: nextRoute.pathname,
      query: router.query,
    })
  }

  const handlePageBack = () => {
    router.back()
  }

  return (
    <div className={`px-6 pt-4 bg-white`}>
      <div className={`flex flex-col gap-2`}>
        <div className={`flex items-center gap-4`}>
          <Button type="text" size="small" onClick={handlePageBack}>
            <LeftOutlined />
            <div>{`Users`}</div>
          </Button>
          <AppNav />
        </div>
        <div className={styles.tabsWrapper}>
          <Tabs
            activeKey={activeKey}
            items={routes}
            onChange={handleTabsChange}
          />
        </div>
      </div>
    </div>
  )
}
