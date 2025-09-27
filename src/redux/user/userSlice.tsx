import { AccountInfo, AuthenticationResult } from '@azure/msal-browser'
import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import addSeconds from 'date-fns/addSeconds'
import Router from 'next/router'
import { tokenExchangeResponse } from '~/api/call/aaiGraph/callTokenExchangeApi'
import { AppState, AppThunk } from '../store'
import { UserInfo, UserState, userDetailsType } from './type'
import { chatAIActions } from '../chatAI/slice'
import { Role } from '~/constant/user'
import { vocabBankActions } from '~/pageComponents/vocab-bank/slice'

const userSlice = createSlice({
  name: 'user',
  initialState: {
    userDetails: null,
    microsoftUser: null,
    token: null,
    tokenExchange: null,
    userType: null,
    userProjects: null,
    userProjectProfile: null,
    tokenSpeakExercise: null,
    loginParamsSpeakExercise: null,
    tokenStudentPlatform: null,
    isPreviewingStudent: false,
    userInfo: {},
    tokenAdminPlatform: null,
  } as UserState,
  reducers: {
    setState: (state: UserState, action: PayloadAction<Partial<UserState>>) => {
      Object.entries(action.payload).forEach(([k, v]) => {
        if (Object.hasOwn(state, k)) {
          state[k] = v
        }
      })
    },
    setMicrosoftUser(state, action: PayloadAction<AccountInfo>) {
      state.microsoftUser = action.payload
    },
    setAzureToken(state, action: PayloadAction<AuthenticationResult>) {
      state.token = action.payload
    },
    cleanAzureToken(state) {
      state.token = null
    },
    setExchangeToken(state, action: PayloadAction<tokenExchangeResponse>) {
      state.tokenExchange = {
        ...action.payload,
        expiryDate: addSeconds(new Date(), action.payload.expiresIn),
      }
    },
    cleanExchangeToken(stater) {
      stater.tokenExchange = null
    },
    removeUser(state) {
      state.microsoftUser = null
      state.userType = null
    },
    setUserType(state, action: PayloadAction<number>) {
      state.userType = action.payload
    },
    setUserDetails(state, action: PayloadAction<userDetailsType>) {
      state.userDetails = action.payload
    },
    setSpeakExerciseToken: (
      state,
      action: PayloadAction<UserState['tokenSpeakExercise']>,
    ) => {
      state.tokenSpeakExercise = action.payload
    },
    setSpeakExerciseLoginParams: (state, action: PayloadAction<any>) => {
      state.loginParamsSpeakExercise = action.payload
    },
    clearSpeakExerciseToken: (state) => {
      state.tokenSpeakExercise = null
    },
    setStudentPlatformToken: (
      state,
      action: PayloadAction<UserState['tokenStudentPlatform']>,
    ) => {
      state.tokenStudentPlatform = action.payload
    },
    clearStudentPlatformToken: (state) => {
      state.tokenStudentPlatform = null
    },
    setUserInfo: (state, action: PayloadAction<UserState['userInfo']>) => {
      state.userInfo = {
        ...state.userInfo,
        ...action.payload,
      }
    },
    setAdminPlatformToken: (
      state,
      action: PayloadAction<UserState['tokenAdminPlatform']>,
    ) => {
      state.tokenAdminPlatform = action.payload
    },
    clearAdminPlatformToken: (state) => {
      state.tokenAdminPlatform = null
    },
  },
})

export const selectUser = (state: AppState) => state.user

export const selectIsUserSuperAdmin = (state: AppState) =>
  Role.Admin === selectUser(state).userInfo?.role

export const selectIsUserSchoolAdmin = (state: AppState) =>
  Role.School === selectUser(state).userInfo?.role

export const selectIsUserTeacherAdmin = (state: AppState) =>
  Role.Teacher === selectUser(state).userInfo?.role

export const selectIsUserCommonUser = (state: AppState) =>
  Role.Common === selectUser(state).userInfo?.role

export const useSelectIsUserThinkificUser = (state: AppState) =>
  Role.Thinkific === selectUser(state).userInfo?.role

const logout = (): AppThunk => (dispatch) => {
  const redirectToPath =
    Router.locale === Router.defaultLocale ? '/' : `/${Router.locale}/`
  Router.replace(redirectToPath).then(() => {
    //clean any user related data
    dispatch(userAction.removeUser())
    dispatch(userAction.cleanAzureToken())
    dispatch(userAction.cleanExchangeToken())
    localStorage.clear()
  })
}

const logoutStudentPlatform =
  ({ redirect = false }: { redirect?: boolean } = {}): AppThunk =>
  (dispatch) => {
    dispatch(userAction.clearStudentPlatformToken())
    dispatch(userAction.setState({ isPreviewingStudent: false }))
    dispatch(chatAIActions.clearMessages())
    dispatch(chatAIActions.clearSettings())
    dispatch(vocabBankActions.clearSettings())
    window.location.href =
      '/login' + (redirect ? `?redirect=${window.location.href}` : '')
  }

const logoutAdminPlatform =
  ({ redirect = false }: { redirect?: boolean } = {}): AppThunk =>
  (dispatch) => {
    dispatch(userAction.clearAdminPlatformToken())
    window.location.href =
      '/login' + (redirect ? `?redirect=${window.location.href}` : '')
  }

export const userAction = {
  ...userSlice.actions,
  logout,
  logoutStudentPlatform,
  logoutAdminPlatform,
}
export default userSlice.reducer
