import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import { useSelector } from 'react-redux'
import { AppState } from '~/redux/store'
import { CmsLessonState } from './type'
import {
  EDIT_SENTENCES_MAX,
  LESSON_STATUS,
  optionsLessonListSorting,
} from '~/constant/cmsLesson'

export const initialState = {
  listData: [],
  listFiltering: {
    name: null,
    status: null,
  },
  listSorting: optionsLessonListSorting.find(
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
  editSentencesMax: EDIT_SENTENCES_MAX,
  add: {
    show: false,
  },
  edit: {
    show: false,
    dataId: null,
    dataObj: null,
  },
  delete: {
    show: false,
  },
  publish: {
    show: false,
    dataId: null,
    dataObj: null,
  },
  import: {
    show: false,
  },
} as CmsLessonState

const cmsLessonSlice = createSlice({
  name: 'cmsLesson',
  initialState,
  reducers: {
    clearListState: (state: CmsLessonState) => {
      state.listData = initialState.listData
      state.listFiltering = initialState.listFiltering
      state.listSorting = initialState.listSorting
      state.listPagination = initialState.listPagination
    },
    setListData: (
      state: CmsLessonState,
      action: PayloadAction<CmsLessonState['listData']>,
    ) => {
      state.listData = action.payload
    },
    setListFiltering: (state: CmsLessonState, action: PayloadAction<any>) => {
      state.listFiltering = {
        ...state.listFiltering,
        ...action.payload,
      }
    },
    setListSorting: (
      state: CmsLessonState,
      action: PayloadAction<CmsLessonState['listSorting']>,
    ) => {
      state.listSorting = {
        ...state.listSorting,
        ...action.payload,
      }
    },
    setListPagination: (state: CmsLessonState, action: PayloadAction<any>) => {
      state.listPagination = {
        ...state.listPagination,
        ...action.payload,
      }
    },
    setReloadList: (
      state: CmsLessonState,
      action: PayloadAction<CmsLessonState['reloadList']>,
    ) => {
      state.reloadList = action.payload
    },
    setIsLoadingList: (
      state: CmsLessonState,
      action: PayloadAction<CmsLessonState['isLoadingList']>,
    ) => {
      state.isLoadingList = action.payload
    },
    setAddProps: (
      state: CmsLessonState,
      action: PayloadAction<Partial<CmsLessonState['add']>>,
    ) => {
      state.add = {
        ...state.add,
        ...action.payload,
      }
    },
    setEditProps: (
      state: CmsLessonState,
      action: PayloadAction<Partial<CmsLessonState['edit']>>,
    ) => {
      state.edit = {
        ...state.edit,
        ...action.payload,
      }
    },
    setDeleteProps: (
      state: CmsLessonState,
      action: PayloadAction<Partial<CmsLessonState['delete']>>,
    ) => {
      state.delete = {
        ...state.delete,
        ...action.payload,
      }
    },
    setPublishProps: (
      state: CmsLessonState,
      action: PayloadAction<Partial<CmsLessonState['publish']>>,
    ) => {
      state.publish = {
        ...state.publish,
        ...action.payload,
      }
    },
    setImportProps: (
      state: CmsLessonState,
      action: PayloadAction<Partial<CmsLessonState['import']>>,
    ) => {
      state.import = {
        ...state.import,
        ...action.payload,
      }
    },
  },
})

export const selectCmsLesson = (state: AppState) => state.cmsLesson

export const cmsLessonActions = cmsLessonSlice.actions

export default cmsLessonSlice.reducer
