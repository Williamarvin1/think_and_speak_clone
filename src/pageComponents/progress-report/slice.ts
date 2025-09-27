import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import {
  ApiResponseGetUserDashboard,
  ApiResponseGetUserReportCourse,
  ApiResponseGetUserReportScript,
  ApiResponseGetUserReportVocabBank,
} from '~/api/call/studentPlatform/callDashboardApi'
import { AppState, AppThunk } from '~/redux/store'
import { optionsTimeRange } from './constants'

export interface ProgressReportState {
  userDashboard: ApiResponseGetUserDashboard['data'] | null
  isLoadingUserDashboard: boolean
  reportCourseFiltering: {
    [k: string]: any
  }
  dataReportCourse: ApiResponseGetUserReportCourse['data'] | null
  isLoadingReportCourse: boolean
  reloadReportCourse: boolean
  reportScriptFiltering: {
    [k: string]: any
  }
  dataReportScript: ApiResponseGetUserReportScript['data'] | null
  isLoadingReportScript: boolean
  reloadReportScript: boolean
  reportVocabBankFiltering: {
    [k: string]: any
  }
  dataReportVocabBank: ApiResponseGetUserReportVocabBank['data'] | null
  isLoadingReportVocabBank: boolean
  reloadReportVocabBank: boolean
  [k: string]: any
}

export const initialState = {
  userDashboard: null,
  isLoadingUserDashboard: false,
  reportCourseFiltering: {
    timeRange: optionsTimeRange.find(({ value }) => `Past Week` === value),
  },
  dataReportCourse: null,
  isLoadingReportCourse: false,
  reloadReportCourse: false,
  reportScriptFiltering: {
    timeRange: optionsTimeRange.find(({ value }) => `Past Week` === value),
  },
  dataReportScript: null,
  isLoadingReportScript: false,
  reloadReportScript: false,
  reportVocabBankFiltering: {
    timeRange: optionsTimeRange.find(({ value }) => `Past Week` === value),
  },
  dataReportVocabBank: null,
  isLoadingReportVocabBank: false,
  reloadReportVocabBank: false,
} as ProgressReportState

const slice = createSlice({
  name: 'progressReport',
  initialState,
  reducers: {
    setState: (
      state: ProgressReportState,
      action: PayloadAction<Partial<ProgressReportState>>,
    ) => {
      Object.entries(action.payload).forEach(([k, v]) => {
        if (Object.hasOwn(state, k)) {
          state[k] = v
        }
      })
    },
  },
})

export const selectProgressReport = (state: AppState) => state[slice.name]

const clearState = (): AppThunk => (dispatch, getState) => {
  dispatch(slice.actions.setState(initialState))
}

const clearReportCourseState = (): AppThunk => (dispatch, getState) => {
  dispatch(
    slice.actions.setState({
      reportCourseFiltering: initialState.reportCourseFiltering,
      // dataReportCourse: initialState.dataReportCourse,
      isLoadingReportCourse: initialState.isLoadingReportCourse,
      reloadReportCourse: initialState.reloadReportCourse,
    }),
  )
}

const clearReportScriptState = (): AppThunk => (dispatch, getState) => {
  dispatch(
    slice.actions.setState({
      reportScriptFiltering: initialState.reportScriptFiltering,
      // dataReportScript: initialState.dataReportScript,
      isLoadingReportScript: initialState.isLoadingReportScript,
      reloadReportScript: initialState.reloadReportScript,
    }),
  )
}

const clearReportVocabBankState = (): AppThunk => (dispatch, getState) => {
  dispatch(
    slice.actions.setState({
      reportVocabBankFiltering: initialState.reportVocabBankFiltering,
      // dataReportVocabBank: initialState.dataReportVocabBank,
      isLoadingReportVocabBank: initialState.isLoadingReportVocabBank,
      reloadReportVocabBank: initialState.reloadReportVocabBank,
    }),
  )
}

export const progressReportNamespace = slice.name

export const progressReportActions = {
  ...slice.actions,
  clearState,
  clearReportCourseState,
  clearReportScriptState,
  clearReportVocabBankState,
}
export default slice.reducer
