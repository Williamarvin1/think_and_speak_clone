import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import styles from './AdminLayout.module.scss'
import { useRouter } from 'next/router'
import { useSelector, useDispatch } from 'react-redux'
import AppHeader from './AppHeader'
import AppSider from './AppSider'
import { appCmsActions, selectAppCms } from '~/redux/appCms/slice'
import { useCallGetUserInfo } from '~/api/call/adminPlatform/callCommonApi'
import { useRollbar } from '@rollbar/react'

interface AdminLayoutProps {
  children: React.ReactNode
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const dispatch = useDispatch()
  const router = useRouter()
  const rollbar = useRollbar()

  const { isBeforeLoadDataProcessDone } = useSelector(selectAppCms)

  const { call: callGetUserInfo, isLoading: isLoadingGetUserInfo } =
    useCallGetUserInfo()

  // useEffect(() => {
  //   // console.log('token', token)
  //   if (!token && router.pathname !== '/login') {
  //     router.push('/login')
  //   }
  // }, [router, token])

  const fetchAppData = useCallback(() => {
    callGetUserInfo().then((result) => {
      console.log('callGetUserInfo', result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode || !data) {
        return
      }
      dispatch(appCmsActions.setState({ userInfo: data }))

      rollbar.configure({
        payload: {
          person: {
            id: data.id,
            email: data.email,
            username: [data.firstname, data.lastname]
              .filter((v) => v)
              .join(' '),
          },
        },
      })
    })
    // fetch any other app data
  }, [callGetUserInfo, dispatch, rollbar])

  // Before load data process
  useEffect(() => {
    if (!router.isReady || isBeforeLoadDataProcessDone) {
      return
    }
    try {
      // TODO:
    } catch (err: any) {
      console.log(`Before load data process err`, err)
    } finally {
      dispatch(
        appCmsActions.setState({
          isBeforeLoadDataProcessDone: true,
        }),
      )
    }
  }, [router.isReady, isBeforeLoadDataProcessDone, router.query, dispatch])

  useEffect(() => {
    if (isBeforeLoadDataProcessDone) {
      fetchAppData()
    }
  }, [fetchAppData, isBeforeLoadDataProcessDone])

  return (
    <div className={styles.appContainer}>
      <div className={`flex flex-col h-full`}>
        <AppHeader />
        <div className={`flex-1 flex relative overflow-hidden`}>
          <AppSider />
          <div className={styles.appMain}>{children}</div>
        </div>
      </div>
    </div>
  )
}

export default AdminLayout
