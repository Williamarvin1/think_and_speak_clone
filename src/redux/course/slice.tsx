import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import { useSelector } from 'react-redux'
import Router from 'next/router'
import { AppState } from '../store'
import { CourseState } from './types'
import { useMemo } from 'react'
import { optionsCourseListSorting } from '~/constant/course'
import { GetListCourseRequestFilter } from '~/api/call/studentPlatform/callCourseApi'

export const initialState = {
  listData: [],
  listFiltering: {},
  listSorting: optionsCourseListSorting.find(
    ({ label }) => 'Most recently practiced' === label,
  )?.sort,
  listPagination: {
    current: 1,
    pageSize: 6,
    pageSizes: [6],
    total: 0,
  },
  refreshList: false,
} as CourseState

const courseSlice = createSlice({
  name: 'course',
  initialState,
  reducers: {
    setState: (
      state: CourseState,
      action: PayloadAction<Partial<CourseState>>,
    ) => {
      Object.entries(action.payload).forEach(([k, v]) => {
        if (Object.hasOwn(state, k)) {
          state[k] = v
        }
      })
    },
    clearCourseState: (state: CourseState) => {
      state.listData = initialState.listData
      state.listFiltering = initialState.listFiltering
      state.listSorting = initialState.listSorting
      state.listPagination = initialState.listPagination
    },
    updateListFiltering: (
      state: CourseState,
      action: PayloadAction<Partial<CourseState['listFiltering']>>,
    ) => {
      state.listFiltering = {
        ...state.listFiltering,
        ...action.payload,
      }
    },
    updateListSorting: (
      state: CourseState,
      action: PayloadAction<Partial<CourseState['listSorting']>>,
    ) => {
      state.listSorting = {
        ...state.listSorting,
        ...action.payload,
      }
    },
    updateListPagination: (
      state: CourseState,
      action: PayloadAction<Partial<CourseState['listPagination']>>,
    ) => {
      state.listPagination = {
        ...state.listPagination,
        ...action.payload,
      }
    },
  },
})

export const selectCourse = (state: AppState) => state.course

export const selectCourseListFilteringReqData = (
  state: AppState,
): GetListCourseRequestFilter => {
  const formData = selectCourse(state).listFiltering
  const {} = formData
  let reqData: GetListCourseRequestFilter = {}
  // if (time) {
  //   reqData = {
  //     ...reqData,
  //     ...time.data,
  //   }
  // }
  // if (practiceStatus) {
  //   // reqData[''] = practiceStatus.map(({ value }) => value)
  //   reqData[''] = practiceStatus.value
  // }
  return reqData
}

export const courseAction = courseSlice.actions
export default courseSlice.reducer
