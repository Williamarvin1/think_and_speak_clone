import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import { useSelector } from 'react-redux'
import { AppState } from '~/redux/store'

export interface CmsProgressReportState {
  [k: string]: any
  viewingStudentId: number | null
}

export const initialState = {
  viewingStudentId: null,
} as CmsProgressReportState

const slice = createSlice({
  name: 'cmsProgressReport',
  initialState,
  reducers: {
    setState: (
      state: CmsProgressReportState,
      action: PayloadAction<Partial<CmsProgressReportState>>,
    ) => {
      Object.entries(action.payload).forEach(([k, v]) => {
        if (Object.hasOwn(state, k)) {
          state[k] = v
        }
      })
    },
  },
})

export const selectCmsProgressReport = (state: AppState) =>
  state.cmsProgressReport

export const cmsProgressReportActions = slice.actions

export default slice.reducer
