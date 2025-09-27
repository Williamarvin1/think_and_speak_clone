import React, { useEffect } from 'react'
import styles from './indesx.module.scss'
import UserProfile from '../../components/UserProfile'
import ProgressRecord from '../../components/ProgressRecord'
import Reports from '../../components/Reports'
import { useDispatch, useSelector } from 'react-redux'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { progressReportActions, selectProgressReport } from '../../slice'
import { useCallGetUserDashboard } from '~/api/call/studentPlatform/callDashboardApi'
import { message } from 'antd'

export interface ProgressReportPageProps {}

const ProgressReportPage = (props: ProgressReportPageProps) => {
  const {} = props

  const dispatch = useDispatch()

  const { isLoadAppDataDone } = useSelector(selectAppStudentPlatform)

  const { userDashboard } = useSelector(selectProgressReport)

  const { call: callGetUserDashboard, isLoading: isLoadingGetUserDashboard } =
    useCallGetUserDashboard()
  useEffect(() => {
    dispatch(
      progressReportActions.setState({
        isLoadingUserDashboard: isLoadingGetUserDashboard,
      }),
    )
  }, [dispatch, isLoadingGetUserDashboard])

  useEffect(() => {
    if (!isLoadAppDataDone) {
      return
    }
    const fetchUserDashboard = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = {}
        const result = await callGetUserDashboard()
        console.log('callGetUserDashboard', reqData, result)
        const { data, statusCode, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        dispatch(
          progressReportActions.setState({
            userDashboard: data,
          }),
        )
      } catch (err: any) {
        message.error({
          content: err?.message || `Request failed`,
          key: msgKey,
        })
      }
    }

    fetchUserDashboard()
  }, [callGetUserDashboard, dispatch, isLoadAppDataDone])

  useEffect(() => {
    return () => {
      dispatch(progressReportActions.clearState())
    }
  }, [dispatch])

  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        <div className={styles.heading}>
          <div className={styles.sidebar}>
            <div className={styles.layout}>
              <div className={styles.main}>
                <UserProfile />
              </div>
              <div className={styles.extra}>
                <ProgressRecord />
              </div>
            </div>
          </div>
        </div>
        <div className={styles.main}>
          <Reports />
        </div>
      </div>
    </div>
  )
}

export default ProgressReportPage
