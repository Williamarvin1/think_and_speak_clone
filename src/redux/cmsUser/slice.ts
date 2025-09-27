import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import { useSelector } from 'react-redux'
import { AppState } from '~/redux/store'
import { CmsUserState } from './type'
import { optionsUserListSorting } from '~/constant/cmsUser'

export const initialState = {
  listData: [],
  listFiltering: {
    name: null,
    status: null,
  },
  listSorting: optionsUserListSorting.find(
    ({ label }) => 'latest' === label.toLowerCase(),
  )?.sort,
  listPagination: {
    current: 1,
    pageSize: 10,
    pageSizes: [10, 20, 50, 100],
    total: 0,
  },
  reloadList: false,
  isLoadingList: false,
  add: {
    show: false,
  },
  edit: {
    show: false,
    dataId: null,
    dataObj: null,
  },
  editCourses: {
    show: false,
    dataId: null,
    dataObj: null,
    listCourse: [],
    listUserCourse: [],
    reloadListCourse: false,
    reloadListUserCourse: false,
  },
  updateCourseExpire: {
    show: false,
    user: null,
    course: null,
  },
  delete: {
    show: false,
    dataId: null,
    dataObj: null,
  },
  import: {
    show: false,
  },
} as CmsUserState

const cmsUserSlice = createSlice({
  name: 'cmsUser',
  initialState,
  reducers: {
    setState: (
      state: CmsUserState,
      action: PayloadAction<Partial<CmsUserState>>,
    ) => {
      Object.entries(action.payload).forEach(([k, v]) => {
        if (Object.hasOwn(state, k)) {
          state[k] = v
        }
      })
    },
    clearListState: (state: CmsUserState) => {
      state.listData = initialState.listData
      state.listFiltering = initialState.listFiltering
      state.listSorting = initialState.listSorting
      state.listPagination = initialState.listPagination
    },
    setListData: (
      state: CmsUserState,
      action: PayloadAction<CmsUserState['listData']>,
    ) => {
      state.listData = action.payload
    },
    setListFiltering: (state: CmsUserState, action: PayloadAction<any>) => {
      state.listFiltering = {
        ...state.listFiltering,
        ...action.payload,
      }
    },
    setListSorting: (
      state: CmsUserState,
      action: PayloadAction<CmsUserState['listSorting']>,
    ) => {
      state.listSorting = {
        ...state.listSorting,
        ...action.payload,
      }
    },
    setListPagination: (state: CmsUserState, action: PayloadAction<any>) => {
      state.listPagination = {
        ...state.listPagination,
        ...action.payload,
      }
    },
    setReloadList: (
      state: CmsUserState,
      action: PayloadAction<CmsUserState['reloadList']>,
    ) => {
      state.reloadList = action.payload
    },
    setIsLoadingList: (
      state: CmsUserState,
      action: PayloadAction<CmsUserState['isLoadingList']>,
    ) => {
      state.isLoadingList = action.payload
    },
    setAddProps: (
      state: CmsUserState,
      action: PayloadAction<Partial<CmsUserState['add']>>,
    ) => {
      state.add = {
        ...state.add,
        ...action.payload,
      }
    },
    setEditProps: (
      state: CmsUserState,
      action: PayloadAction<Partial<CmsUserState['edit']>>,
    ) => {
      state.edit = {
        ...state.edit,
        ...action.payload,
      }
    },
    setEditCoursesProps: (
      state: CmsUserState,
      action: PayloadAction<Partial<CmsUserState['editCourses']>>,
    ) => {
      state.editCourses = {
        ...state.editCourses,
        ...action.payload,
      }
    },
    setUpdateCourseExpireProps: (
      state: CmsUserState,
      action: PayloadAction<Partial<CmsUserState['updateCourseExpire']>>,
    ) => {
      state.updateCourseExpire = {
        ...state.updateCourseExpire,
        ...action.payload,
      }
    },
    setDeleteProps: (
      state: CmsUserState,
      action: PayloadAction<Partial<CmsUserState['delete']>>,
    ) => {
      state.delete = {
        ...state.delete,
        ...action.payload,
      }
    },
    setImportProps: (
      state: CmsUserState,
      action: PayloadAction<Partial<CmsUserState['import']>>,
    ) => {
      state.import = {
        ...state.import,
        ...action.payload,
      }
    },
  },
})

export const selectCmsUser = (state: AppState) => state.cmsUser

export const cmsUserActions = cmsUserSlice.actions

export default cmsUserSlice.reducer
