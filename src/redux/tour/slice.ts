import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import { useSelector } from 'react-redux'
import { AppState, AppThunk } from '../store'
import { TourState } from './type'
import { TourKeys } from '~/constant/app'

export const initialState = {
  isTouringAppNav: false,
  isTouringAppPage: false,
  isAutoTouring: false,
  tourProgress: Object.fromEntries(
    Object.values(TourKeys).map((k) => [k, true]),
  ),
} as TourState

const tourSlice = createSlice({
  name: 'tour',
  initialState,
  reducers: {
    setState: (state: TourState, action: PayloadAction<Partial<TourState>>) => {
      Object.entries(action.payload).forEach(([k, v]) => {
        if (Object.hasOwn(state, k)) {
          state[k] = v
        }
      })
    },
  },
})

export const selectTour = (state: AppState) => state.tour

export const startAutoTouring = (): AppThunk => (dispatch, getState) => {
  const { tourProgress } = getState().tour
  dispatch(
    tourAction.setState({
      tourProgress: Object.fromEntries(
        Object.entries(tourProgress).map(([k]) => [k, false]),
      ),
      isAutoTouring: true,
    }),
  )
}

export const tourAction = { startAutoTouring, ...tourSlice.actions }

export default tourSlice.reducer
