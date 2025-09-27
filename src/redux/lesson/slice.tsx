import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import { useSelector } from 'react-redux'
import Router from 'next/router'
import { AppState } from '../store'
import { LessonState } from './types'
import { useMemo } from 'react'
import { optionsLessonListSorting } from '~/constant/lesson'
import { GetListLessonRequestFilter } from '~/api/call/studentPlatform/callLessonApi'

export const initialState = {
  listData: [],
  listFiltering: {
    time: null,
    practiceStatus: null,
  },
  listSorting: optionsLessonListSorting.find(
    // ({ label }) => 'Most recently practiced' === label,
    ({ label }) => 'Easiest' === label,
  )?.sort,
  listPagination: {
    current: 1,
    pageSize: 9,
    pageSizes: [9],
    total: 0,
  },
  refreshList: false,
} as LessonState

const lessonSlice = createSlice({
  name: 'lesson',
  initialState,
  reducers: {
    setState: (
      state: LessonState,
      action: PayloadAction<Partial<LessonState>>,
    ) => {
      Object.entries(action.payload).forEach(([k, v]) => {
        if (Object.hasOwn(state, k)) {
          state[k] = v
        }
      })
    },
    clearLessonState: (state: LessonState) => {
      state.listData = initialState.listData
      state.listFiltering = initialState.listFiltering
      state.listSorting = initialState.listSorting
      state.listPagination = initialState.listPagination
    },
    updateListFiltering: (
      state: LessonState,
      action: PayloadAction<Partial<LessonState['listFiltering']>>,
    ) => {
      state.listFiltering = {
        ...state.listFiltering,
        ...action.payload,
      }
    },
    updateListSorting: (
      state: LessonState,
      action: PayloadAction<Partial<LessonState['listSorting']>>,
    ) => {
      state.listSorting = {
        ...state.listSorting,
        ...action.payload,
      }
    },
    updateListPagination: (
      state: LessonState,
      action: PayloadAction<Partial<LessonState['listPagination']>>,
    ) => {
      state.listPagination = {
        ...state.listPagination,
        ...action.payload,
      }
    },
  },
})

export const selectLesson = (state: AppState) => state.lesson

export const selectLessonListFilteringReqData = (
  state: AppState,
): GetListLessonRequestFilter => {
  const formData = selectLesson(state).listFiltering
  const { time, practiceStatus } = formData
  let reqData: GetListLessonRequestFilter = {
    courseId: null,
    practiceStartDate: null,
    practiceEndDate: null,
    practiceStatus: null,
  }
  if (time) {
    reqData = {
      ...reqData,
      ...time.data,
    }
  }
  if (practiceStatus) {
    // reqData['practiceStatus'] = practiceStatus.map(({ value }) => value)
    reqData['practiceStatus'] = practiceStatus.value
  }
  return reqData
}

export const lessonAction = lessonSlice.actions
export default lessonSlice.reducer
