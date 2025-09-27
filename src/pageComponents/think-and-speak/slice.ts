import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import { AppState, AppThunk } from '~/redux/store'
import { optionsCourseListSorting } from '~/constant/course'
import {
  Course,
  Lesson,
  Task,
} from '~/api/call/studentPlatform/callThinkAndSpeakApi'

export interface ThinkAndSpeakState {
  [k: string]: any
  courseListData: Course[]
  courseListFiltering: any
  courseListSorting: any
  courseListPagination: any
  refreshCourseList: boolean
  practicingCourseId: number | null
  lessonListData: Lesson[]
  practicingLessonId: number | null
  practicingLesson: Lesson | null
  practicingTaskId: number | null
  practicingTask: Task | null
  courseOverviewDialogProps: {
    [k: string]: any
    open: boolean
  }
}

export const initialState = {
  courseListData: [],
  courseListFiltering: {},
  courseListSorting: optionsCourseListSorting.find(
    ({ label }) => 'Most recently practiced' === label,
  )?.sort,
  courseListPagination: {
    current: 1,
    pageSize: 6,
    pageSizes: [6],
    total: 0,
  },
  refreshCourseList: false,
  practicingCourseId: null,
  practicingCourse: null,
  lessonListData: [],
  practicingLessonId: null,
  practicingLesson: null,
  practicingTaskId: null,
  practicingTask: null,
  courseOverviewDialogProps: {
    open: false,
  },
} as ThinkAndSpeakState

export const namespace = 'thinkAndSpeak'

const slice = createSlice({
  name: namespace,
  initialState,
  reducers: {
    setState: (
      state: ThinkAndSpeakState,
      action: PayloadAction<Partial<ThinkAndSpeakState>>,
    ) => {
      Object.entries(action.payload).forEach(([k, v]) => {
        if (Object.hasOwn(state, k)) {
          state[k] = v
        }
      })
    },
    clearCourseListState: (state: ThinkAndSpeakState) => {
      state.courseListData = initialState.courseListData
      state.courseListFiltering = initialState.courseListFiltering
      state.courseListSorting = initialState.courseListSorting
      state.courseListPagination = initialState.courseListPagination
    },
    updateCourseListFiltering: (
      state: ThinkAndSpeakState,
      action: PayloadAction<Partial<ThinkAndSpeakState['courseListFiltering']>>,
    ) => {
      state.courseListFiltering = {
        ...state.courseListFiltering,
        ...action.payload,
      }
    },
    updateCourseListSorting: (
      state: ThinkAndSpeakState,
      action: PayloadAction<Partial<ThinkAndSpeakState['courseListSorting']>>,
    ) => {
      state.courseListSorting = {
        ...state.courseListSorting,
        ...action.payload,
      }
    },
    updateCourseListPagination: (
      state: ThinkAndSpeakState,
      action: PayloadAction<
        Partial<ThinkAndSpeakState['courseListPagination']>
      >,
    ) => {
      state.courseListPagination = {
        ...state.courseListPagination,
        ...action.payload,
      }
    },
    updateCourseOverviewDialogProps: (
      state: ThinkAndSpeakState,
      action: PayloadAction<
        Partial<ThinkAndSpeakState['courseOverviewDialogProps']>
      >,
    ) => {
      state.courseOverviewDialogProps = {
        ...state.courseOverviewDialogProps,
        ...action.payload,
      }
    },
  },
})

export const selectThinkAndSpeak = (state: AppState) => state[namespace]

export const clearCourseListState = (): AppThunk => (dispatch, getState) => {
  dispatch(
    slice.actions.setState({
      courseListData: initialState.courseListData,
      courseListFiltering: initialState.courseListFiltering,
      courseListSorting: initialState.courseListSorting,
      courseListPagination: initialState.courseListPagination,
    }),
  )
}

export const clearCoursePracticeState =
  (): AppThunk => (dispatch, getState) => {
    dispatch(
      slice.actions.setState({
        practicingCourseId: initialState.practicingCourseId,
        practicingCourse: initialState.practicingCourse,
        lessonListData: initialState.lessonListData,
        practicingLessonId: initialState.practicingLessonId,
        practicingLesson: initialState.practicingLesson,
        practicingTaskId: initialState.practicingTaskId,
        practicingTask: initialState.practicingTask,
      }),
    )
  }

export const thinkAndSpeakActions = {
  ...slice.actions,
  clearCourseListState,
  clearCoursePracticeState,
}
export default slice.reducer
