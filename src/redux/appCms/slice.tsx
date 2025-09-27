import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import { useSelector } from 'react-redux'
import { AppState } from '../store'
import { AppCmsState } from './type'
import { useCallback, useEffect, useRef } from 'react'
import { useCallGetListSchool } from '~/api/call/adminPlatform/callSchoolApi'
import { useDispatch } from 'react-redux'
import { routes } from '~/constant/appCms'
import { useCallGetListSubscriptionPlan } from '~/api/call/adminPlatform/callOrderApi'
import { Role } from '~/constant/user'

export const initialState = {
  routeBaseUrl: '/cms',
  routes,
  isSiderCollapsed: false,
  isBeforeLoadDataProcessDone: false,
  userInfo: null,
  schoolList: null,
  subscriptionPlanList: null,
} as AppCmsState

const appCmsSlice = createSlice({
  name: 'appCms',
  initialState,
  reducers: {
    setState: (
      state: AppCmsState,
      action: PayloadAction<Partial<AppCmsState>>,
    ) => {
      Object.entries(action.payload).forEach(([k, v]) => {
        if (Object.hasOwn(state, k)) {
          state[k] = v
        }
      })
    },
    toggleIsSiderCollapsed: (state: AppCmsState) => {
      state.isSiderCollapsed = !state.isSiderCollapsed
    },
  },
})

export const selectAppCms = (state: AppState) => state.appCms

export const selectIsUserSuperAdmin = (state: AppState) =>
  Role.Admin === selectAppCms(state).userInfo?.role

export const selectIsUserSchoolAdmin = (state: AppState) =>
  Role.School === selectAppCms(state).userInfo?.role

export const selectIsUserTeacherAdmin = (state: AppState) =>
  Role.Teacher === selectAppCms(state).userInfo?.role

export const selectIsUserCommonUser = (state: AppState) =>
  Role.Common === selectAppCms(state).userInfo?.role

export const useSelectIsUserThinkificUser = (state: AppState) =>
  Role.Thinkific === selectAppCms(state).userInfo?.role

export const useSelectSchoolList = () => {
  const dispatch = useDispatch()
  const { schoolList } = useSelector(selectAppCms)

  const { call, isLoading } = useCallGetListSchool()

  const isMounted = useRef(true)

  useEffect(() => {
    return () => {
      isMounted.current = false
    }
  }, [])

  const fetchSchoolList = useCallback(async () => {
    try {
      const reqData = null
      const result = await call(reqData)
      console.log('fetchSchoolList', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      const schoolList = Array.isArray(data) ? data : []
      if (isMounted.current) {
        dispatch(appCmsActions.setState({ schoolList }))
      }
    } catch (err: any) {
      console.log('fetchSchoolList err', err)
    }
  }, [call, dispatch])

  useEffect(() => {
    if (!Array.isArray(schoolList) && !isLoading) {
      fetchSchoolList()
    }
  }, [schoolList, fetchSchoolList, isLoading])

  return {
    schoolList: Array.isArray(schoolList) ? schoolList : [],
    isLoading,
    refresh: fetchSchoolList,
  }
}

export const useSelectSubscriptionPlanList = () => {
  const dispatch = useDispatch()
  const { subscriptionPlanList } = useSelector(selectAppCms)

  const { call, isLoading } = useCallGetListSubscriptionPlan()

  const isMounted = useRef(true)

  useEffect(() => {
    return () => {
      isMounted.current = false
    }
  }, [])

  const fetchSubscriptionPlanList = useCallback(async () => {
    try {
      const reqData = null
      const result = await call(reqData)
      console.log('fetchSubscriptionPlanList', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      const listData = Array.isArray(data) ? data : []
      if (isMounted.current) {
        dispatch(appCmsActions.setState({ subscriptionPlanList: listData }))
      }
    } catch (err: any) {
      console.log('fetchSubscriptionPlanList err', err)
    }
  }, [call, dispatch])

  useEffect(() => {
    if (!Array.isArray(subscriptionPlanList) && !isLoading) {
      fetchSubscriptionPlanList()
    }
  }, [subscriptionPlanList, fetchSubscriptionPlanList, isLoading])

  return {
    subscriptionPlanList: Array.isArray(subscriptionPlanList)
      ? subscriptionPlanList
      : [],
    isLoading,
    refresh: fetchSubscriptionPlanList,
  }
}

export const appCmsActions = appCmsSlice.actions

export default appCmsSlice.reducer
