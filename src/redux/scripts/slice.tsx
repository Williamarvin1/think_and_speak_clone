import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import { useSelector } from 'react-redux'
import { AppState } from '../store'
import { ScriptsState } from './type'
import {
  ApiResponseSpeechHighlight,
  GetListScriptRequestFilter,
} from '~/api/call/studentPlatform/callScriptsApi'
import {
  optionsScriptListSorting,
  optionsScriptDetailPracticeListSorting,
  scriptReadResultsTest,
} from '~/constant/scripts'
import { useMemo } from 'react'

export const initialState = {
  practiceScripts: [],
  scriptListFiltering: {
    time: null,
    score: null,
    practiceCount: null,
    category: [],
    lesson: [],
  },
  scriptListSorting: optionsScriptListSorting.find(
    ({ label }) => 'newest' === label.toLowerCase(),
  )?.sort,
  scriptListPagination: {
    current: 1,
    pageSize: 2 * 2,
    pageSizes: [2 * 2],
    total: 0,
  },
  refreshScriptList: false,
  scriptListSearchParamsToSyncWithRouter: {},
  scriptDetailInfo: null,
  scriptDetailPracticeRecords: [],
  scriptDetailPracticeSorting: optionsScriptDetailPracticeListSorting.find(
    ({ label }) => 'newest' === label.toLowerCase(),
  )?.sort,
  refreshScriptDetail: false,
  isRecordingUserAudio: false,
  isAssessingUserAudio: false,
  scriptListMax: 10,
  practiceCountMax: 20,
  scriptDetailNewPracticeResult: null,
  scriptReadResults: [],
  // scriptReadResults: scriptReadResultsTest,
  newRecordResultDialog: {
    open: false,
  },
  addScriptDialog: {
    open: false,
  },
  editScriptDialog: {
    open: false,
    dataId: null,
    dataObj: null,
  },
  deleteScriptDialog: {
    open: false,
    dataObj: null,
  },
  scriptDetailPracticeItemViewDialog: {
    open: false,
    dataId: null,
    dataObj: null,
  },
  scriptDaily: null,
  refreshScriptDaily: false,
  scriptDailyNewPracticeResult: null,
  scriptDailyNewRecordResultDialog: {
    open: false,
  },
  scriptDailyPracticeItemViewDialog: {
    open: false,
    dataId: null,
    dataObj: null,
  },
} as ScriptsState

const scriptsSlice = createSlice({
  name: 'scripts',
  initialState,
  reducers: {
    setState: (
      state: ScriptsState,
      action: PayloadAction<Partial<ScriptsState>>,
    ) => {
      Object.entries(action.payload).forEach(([k, v]) => {
        if (Object.hasOwn(state, k)) {
          state[k] = v
        }
      })
    },
    clearScriptsState: (state: ScriptsState) => {
      state.practiceScripts = initialState.practiceScripts
      state.scriptListFiltering = initialState.scriptListFiltering
      state.scriptListSorting = initialState.scriptListSorting
      state.scriptListPagination = initialState.scriptListPagination
      state.refreshScriptList = initialState.refreshScriptList
    },
    clearScriptDetailState: (state: ScriptsState) => {
      state.scriptDetailInfo = initialState.scriptDetailInfo
      state.scriptDetailPracticeRecords =
        initialState.scriptDetailPracticeRecords
      state.scriptDetailPracticeSorting =
        initialState.scriptDetailPracticeSorting
      state.refreshScriptDetail = initialState.refreshScriptDetail
      state.isRecordingUserAudio = initialState.isRecordingUserAudio
      state.isAssessingUserAudio = initialState.isAssessingUserAudio
      state.scriptDetailNewPracticeResult =
        initialState.scriptDetailNewPracticeResult
      state.scriptReadResults = initialState.scriptReadResults
    },
    clearScriptDailyState: (state: ScriptsState) => {
      state.scriptDaily = initialState.scriptDaily
      state.refreshScriptDaily = initialState.refreshScriptDaily
      state.scriptDailyNewPracticeResult =
        initialState.scriptDailyNewPracticeResult
      state.scriptDailyNewRecordResultDialog =
        initialState.scriptDailyNewRecordResultDialog
      state.scriptDailyPracticeItemViewDialog =
        initialState.scriptDailyPracticeItemViewDialog
      state.isRecordingUserAudio = initialState.isRecordingUserAudio
      state.isAssessingUserAudio = initialState.isAssessingUserAudio
    },
    setPracticeScripts: (
      state: ScriptsState,
      action: PayloadAction<ScriptsState['practiceScripts']>,
    ) => {
      state.practiceScripts = action.payload
    },
    setScriptListFiltering: (
      state: ScriptsState,
      action: PayloadAction<any>,
    ) => {
      state.scriptListFiltering = {
        ...state.scriptListFiltering,
        ...action.payload,
      }
    },
    setScriptListSorting: (
      state: ScriptsState,
      action: PayloadAction<ScriptsState['scriptListSorting']>,
    ) => {
      state.scriptListSorting = {
        ...state.scriptListSorting,
        ...action.payload,
      }
    },
    setScriptListPagination: (
      state: ScriptsState,
      action: PayloadAction<any>,
    ) => {
      state.scriptListPagination = {
        ...state.scriptListPagination,
        ...action.payload,
      }
    },
    setRefreshScriptList: (
      state: ScriptsState,
      action: PayloadAction<ScriptsState['refreshScriptList']>,
    ) => {
      state.refreshScriptList = action.payload
    },
    setRefreshScriptDetail: (
      state: ScriptsState,
      action: PayloadAction<ScriptsState['refreshScriptDetail']>,
    ) => {
      state.refreshScriptDetail = action.payload
    },
    setScriptDetailInfo: (
      state: ScriptsState,
      action: PayloadAction<ScriptsState['scriptDetailInfo']>,
    ) => {
      if (!state.scriptDetailInfo) {
        state.scriptDetailInfo = action.payload
      } else {
        state.scriptDetailInfo = {
          ...state.scriptDetailInfo,
          ...(action.payload ?? {}),
        }
      }
    },
    setScriptDetailPracticeRecords: (
      state: ScriptsState,
      action: PayloadAction<ScriptsState['scriptDetailPracticeRecords']>,
    ) => {
      state.scriptDetailPracticeRecords = action.payload
    },
    setScriptDetailPracticeSorting: (
      state: ScriptsState,
      action: PayloadAction<ScriptsState['scriptDetailPracticeSorting']>,
    ) => {
      state.scriptDetailPracticeSorting = {
        ...state.scriptDetailPracticeSorting,
        ...action.payload,
      }
    },
    setIsRecordingUserAudio: (
      state: ScriptsState,
      action: PayloadAction<ScriptsState['isRecordingUserAudio']>,
    ) => {
      state.isRecordingUserAudio = action.payload
    },
    setIsAssessingUserAudio: (
      state: ScriptsState,
      action: PayloadAction<ScriptsState['isAssessingUserAudio']>,
    ) => {
      state.isAssessingUserAudio = action.payload
    },
    toggleNewRecordResultDialog: (
      state: ScriptsState,
      action: PayloadAction<boolean>,
    ) => {
      state.newRecordResultDialog.open = action.payload
    },
    setScriptDetailNewPracticeResult: (
      state: ScriptsState,
      action: PayloadAction<ScriptsState['scriptDetailNewPracticeResult']>,
    ) => {
      state.scriptDetailNewPracticeResult = action.payload
    },
    toggleAddScriptDialog: (
      state: ScriptsState,
      action: PayloadAction<boolean>,
    ) => {
      state.addScriptDialog.open = action.payload
    },
    toggleEditScriptDialog: (
      state: ScriptsState,
      action: PayloadAction<boolean>,
    ) => {
      state.editScriptDialog.open = action.payload
    },
    setEditScriptDialogDataId: (
      state: ScriptsState,
      action: PayloadAction<any>,
    ) => {
      state.editScriptDialog.dataId = action.payload
    },
    setEditScriptDialogDataObj: (
      state: ScriptsState,
      action: PayloadAction<any>,
    ) => {
      state.editScriptDialog.dataObj = action.payload
    },
    toggleDeleteScriptDialog: (
      state: ScriptsState,
      action: PayloadAction<boolean>,
    ) => {
      state.deleteScriptDialog.open = action.payload
    },
    setDeleteScriptDialogDataObj: (
      state: ScriptsState,
      action: PayloadAction<any>,
    ) => {
      state.deleteScriptDialog.dataObj = action.payload
    },
    setScriptDetailPracticeItemViewDialogProps: (
      state: ScriptsState,
      action: PayloadAction<
        Partial<ScriptsState['scriptDetailPracticeItemViewDialog']>
      >,
    ) => {
      state.scriptDetailPracticeItemViewDialog = {
        ...state.scriptDetailPracticeItemViewDialog,
        ...action.payload,
      }
    },
    appendScriptReadResult: (
      state: ScriptsState,
      action: PayloadAction<ApiResponseSpeechHighlight>,
    ) => {
      state.scriptReadResults.push(action.payload)
    },
    setScriptDailyNewRecordResultDialog: (
      state: ScriptsState,
      action: PayloadAction<
        Partial<ScriptsState['scriptDailyNewRecordResultDialog']>
      >,
    ) => {
      state.scriptDailyNewRecordResultDialog = {
        ...state.scriptDailyNewRecordResultDialog,
        ...action.payload,
      }
    },
    setScriptDailyPracticeItemViewDialogProps: (
      state: ScriptsState,
      action: PayloadAction<
        Partial<ScriptsState['scriptDailyPracticeItemViewDialog']>
      >,
    ) => {
      state.scriptDailyPracticeItemViewDialog = {
        ...state.scriptDailyPracticeItemViewDialog,
        ...action.payload,
      }
    },
  },
})

export const selectScripts = (state: AppState) => state.scripts

export const selectScriptListFilteringReqData = (
  state: AppState,
): GetListScriptRequestFilter => {
  const { time, score, practiceCount } =
    selectScripts(state).scriptListFiltering
  let reqData: GetListScriptRequestFilter = {
    startDate: null,
    endDate: null,
    minScore: null,
    maxScore: null,
    minPracticeCount: null,
    maxPracticeCount: null,
  }
  if (time) {
    reqData = {
      ...reqData,
      ...time.data,
    }
  }
  if (score) {
    reqData = {
      ...reqData,
      ...score.data,
    }
  }
  if (practiceCount) {
    reqData = {
      ...reqData,
      ...practiceCount.data,
    }
  }
  return reqData
}

export const useSelectOptionsScriptListFilterFormPracticeCount = () => {
  const { practiceCountMax } = useSelector(selectScripts)
  const optionsPracticeCount = useMemo(() => {
    return [
      {
        label: '> 10',
        data: {
          minPracticeCount: 10,
          // maxPracticeCount: practiceCountMax,
          maxPracticeCount: 10000,
        },
      },
      {
        label: '5 - 10',
        data: { minPracticeCount: 5, maxPracticeCount: 10 },
      },
      {
        label: '3 - 5',
        data: { minPracticeCount: 3, maxPracticeCount: 5 },
      },
      {
        label: '1 - 3',
        data: { minPracticeCount: 1, maxPracticeCount: 3 },
      },
      { label: '0', data: { minPracticeCount: 0, maxPracticeCount: 0 } },
    ]
  }, [])
  return optionsPracticeCount
}

export const useSelectScriptDetailContent = () => {
  const { scriptDetailInfo, scriptReadResults } = useSelector(selectScripts)

  const fragments = useMemo(() => {
    const { script = '' } = scriptDetailInfo ?? {}

    const fragments: {
      sequence: number
      content: string
      type: 'read' | 'unread'
    }[] = []
    let unreadContent = script

    scriptReadResults.forEach((item) => {
      const fragment = item?.fragment || item?.gpt_match
      if (fragment) {
        const readIndexStart = unreadContent.indexOf(fragment)
        if (readIndexStart !== -1) {
          const readIndexEnd = readIndexStart + fragment.length
          // skip(unread) ... read ... unread
          const readContent = unreadContent.slice(readIndexStart, readIndexEnd)
          const skipContent = unreadContent.slice(0, readIndexStart)
          unreadContent = unreadContent.slice(readIndexEnd)
          // if (skipContent) {
          //   fragments.push({
          //     sequence: fragments.length,
          //     content: skipContent,
          //     type: 'unread',
          //   })
          // }
          // if (readContent) {
          //   fragments.push({
          //     sequence: fragments.length,
          //     content: readContent,
          //     type: 'read',
          //   })
          // }

          if (skipContent && !/^\s+$/.test(skipContent)) {
            fragments.push({
              sequence: fragments.length,
              content: skipContent,
              type: 'unread',
            })
          }
          if (readContent) {
            if (skipContent && /^\s+$/.test(skipContent)) {
              fragments.push({
                sequence: fragments.length,
                content: skipContent + readContent,
                type: 'read',
              })
            } else {
              fragments.push({
                sequence: fragments.length,
                content: readContent,
                type: 'read',
              })
            }
          }
        }
      }
    })

    if (unreadContent) {
      fragments.push({
        sequence: fragments.length,
        content: unreadContent,
        type: 'unread',
      })
    }

    return fragments
  }, [scriptDetailInfo, scriptReadResults])

  // console.log('scriptReadResults', scriptReadResults)
  // console.log('fragments', fragments)

  return {
    fragments,
  }
}

export const scriptsAction = scriptsSlice.actions

export default scriptsSlice.reducer
