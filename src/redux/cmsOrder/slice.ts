import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import { useSelector } from 'react-redux'
import { AppState } from '~/redux/store'
import { CmsOrderState } from './type'
import { optionsListSorting } from '~/constant/cmsOrder'

type SliceState = CmsOrderState

export const initialState = {
  listData: [],
  listFiltering: {
    name: null,
    status: null,
    productId: null,
  },
  listSorting: optionsListSorting.find(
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
} as SliceState

const slice = createSlice({
  name: 'cmsOrder',
  initialState,
  reducers: {
    setState: (
      state: SliceState,
      action: PayloadAction<Partial<SliceState>>,
    ) => {
      Object.entries(action.payload).forEach(([k, v]) => {
        if (Object.hasOwn(state, k)) {
          state[k] = v
        }
      })
    },
    clearListState: (state: SliceState) => {
      state.listData = initialState.listData
      state.listFiltering = initialState.listFiltering
      state.listSorting = initialState.listSorting
      state.listPagination = initialState.listPagination
    },
    setListData: (
      state: SliceState,
      action: PayloadAction<SliceState['listData']>,
    ) => {
      state.listData = action.payload
    },
    setListFiltering: (state: SliceState, action: PayloadAction<any>) => {
      state.listFiltering = {
        ...state.listFiltering,
        ...action.payload,
      }
    },
    setListSorting: (
      state: SliceState,
      action: PayloadAction<SliceState['listSorting']>,
    ) => {
      state.listSorting = {
        ...state.listSorting,
        ...action.payload,
      }
    },
    setListPagination: (state: SliceState, action: PayloadAction<any>) => {
      state.listPagination = {
        ...state.listPagination,
        ...action.payload,
      }
    },
    setReloadList: (
      state: SliceState,
      action: PayloadAction<SliceState['reloadList']>,
    ) => {
      state.reloadList = action.payload
    },
    setIsLoadingList: (
      state: SliceState,
      action: PayloadAction<SliceState['isLoadingList']>,
    ) => {
      state.isLoadingList = action.payload
    },
  },
})

export const selectCmsOrder = (state: AppState) => state.cmsOrder

export const cmsOrderActions = slice.actions

export default slice.reducer
