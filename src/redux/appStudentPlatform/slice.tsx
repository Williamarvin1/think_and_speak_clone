import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import { useSelector } from 'react-redux'
import { AppState } from '../store'
import { AppStudentPlatformState } from './type'

export const initialState = {
  isSiderCollapsed: true,
  isPreviewing: false,
  isBeforeLoadDataProcessDone: false,
  isLoadingAppData: false,
  isLoadAppDataDone: false,
  userInfo: null,
  userPreference: null,
  userSetting: null,
  userPoints: null,
  subscriptionStatus: null,
  subscriptionPlanUsage: {
    used: null,
    total: null,
  },
  subscriptionPlans: [],
  subscriptionDetail: null,
  planUsageDialog: {
    open: false,
  },
  aioPermissions: null,
  subscriptionDialog: {
    show: false,
  },
  questionnaire: null,
  pathBeforeQuestionnaire: null,
  userInfoFull: null,
  userSettingsListVoice: null,
} as AppStudentPlatformState

const appStudentPlatformSlice = createSlice({
  name: 'appStudentPlatform',
  initialState,
  reducers: {
    toggleIsSiderCollapsed: (state: AppStudentPlatformState) => {
      state.isSiderCollapsed = !state.isSiderCollapsed
    },
    setIsSiderCollapsed: (
      state: AppStudentPlatformState,
      action: PayloadAction<AppStudentPlatformState['isSiderCollapsed']>,
    ) => {
      state.isSiderCollapsed = action.payload
    },
    setState: (
      state: AppStudentPlatformState,
      action: PayloadAction<Partial<AppStudentPlatformState>>,
    ) => {
      Object.entries(action.payload).forEach(([k, v]) => {
        if (Object.hasOwn(state, k)) {
          state[k] = v
        }
      })
    },
    updateUserSetting: (
      state: AppStudentPlatformState,
      action: PayloadAction<AppStudentPlatformState['userSetting']>,
    ) => {
      state.userSetting = {
        ...(state.userSetting || {}),
        ...action.payload,
      }
    },
    setPlanUsageDialogProps: (
      state: AppStudentPlatformState,
      action: PayloadAction<
        Partial<AppStudentPlatformState['planUsageDialog']>
      >,
    ) => {
      state.planUsageDialog = {
        ...state.planUsageDialog,
        ...action.payload,
      }
    },
    setSubscriptionDialogProps: (
      state: AppStudentPlatformState,
      action: PayloadAction<
        Partial<AppStudentPlatformState['subscriptionDialog']>
      >,
    ) => {
      state.subscriptionDialog = {
        ...state.subscriptionDialog,
        ...action.payload,
      }
    },
    updateQuestionnaire: (
      state: AppStudentPlatformState,
      action: PayloadAction<Partial<AppStudentPlatformState['questionnaire']>>,
    ) => {
      state.questionnaire = {
        ...(state.questionnaire || {}),
        ...action.payload,
      }
    },
  },
})

export const selectAppStudentPlatform = (state: AppState) =>
  state.appStudentPlatform

export const appStudentPlatformActions = appStudentPlatformSlice.actions

export default appStudentPlatformSlice.reducer
