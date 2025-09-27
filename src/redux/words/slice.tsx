import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import { useSelector } from 'react-redux'
import { AppState } from '../store'
import { WordsState } from './type'
import { GetListWordRequestFilter } from '~/api/call/studentPlatform/callWordsApi'
import {
  optionsWordDetailPracticeListSorting,
  optionsWordListSorting,
} from '~/constant/words'
import { useMemo } from 'react'

export const initialState = {
  practiceWords: [],
  wordListFiltering: {
    time: null,
    score: null,
    practiceCount: null,
    category: [],
    lesson: [],
  },
  optionsWordListFilterFormLesson: [],
  wordListSorting: optionsWordListSorting.find(
    ({ label }) => 'newest' === label.toLowerCase(),
  )?.sort,
  wordListPagination: {
    current: 1,
    pageSize: 4 * 2,
    pageSizes: [4 * 2],
    total: 0,
  },
  refreshWordList: false,
  wordDetailInfo: null,
  wordDetailPracticeRecords: [],
  wordDetailPracticeSorting: optionsWordDetailPracticeListSorting.find(
    ({ label }) => 'newest' === label.toLowerCase(),
  )?.sort,
  refreshWordDetail: false,
  isRecordingUserAudio: false,
  isAssessingUserAudio: false,
  practiceCountMax: 20,
  wordDetailNewPracticeResult: null,
  dictionaryDialog: {
    open: false,
  },
  newRecordResultDialog: {
    open: false,
  },
} as WordsState

const wordsSlice = createSlice({
  name: 'words',
  initialState,
  reducers: {
    setState: (
      state: WordsState,
      action: PayloadAction<Partial<WordsState>>,
    ) => {
      Object.entries(action.payload).forEach(([k, v]) => {
        if (Object.hasOwn(state, k)) {
          state[k] = v
        }
      })
    },
    clearWordsState: (state: WordsState) => {
      state.practiceWords = initialState.practiceWords
      state.wordListFiltering = initialState.wordListFiltering
      state.wordListSorting = initialState.wordListSorting
      state.wordListPagination = initialState.wordListPagination
    },
    clearWordDetailState: (state: WordsState) => {
      state.wordDetailInfo = initialState.wordDetailInfo
      state.wordDetailPracticeRecords = initialState.wordDetailPracticeRecords
      state.wordDetailPracticeSorting = initialState.wordDetailPracticeSorting
    },
    setPracticeWords: (
      state: WordsState,
      action: PayloadAction<WordsState['practiceWords']>,
    ) => {
      state.practiceWords = action.payload
    },
    setWordListFiltering: (state: WordsState, action: PayloadAction<any>) => {
      state.wordListFiltering = {
        ...state.wordListFiltering,
        ...action.payload,
      }
    },
    setWordListSorting: (
      state: WordsState,
      action: PayloadAction<WordsState['wordListSorting']>,
    ) => {
      state.wordListSorting = {
        ...state.wordListSorting,
        ...action.payload,
      }
    },
    setWordListPagination: (state: WordsState, action: PayloadAction<any>) => {
      state.wordListPagination = {
        ...state.wordListPagination,
        ...action.payload,
      }
    },
    setRefreshWordList: (
      state: WordsState,
      action: PayloadAction<WordsState['refreshWordList']>,
    ) => {
      state.refreshWordList = action.payload
    },
    setRefreshWordDetail: (
      state: WordsState,
      action: PayloadAction<WordsState['refreshWordDetail']>,
    ) => {
      state.refreshWordDetail = action.payload
    },
    setWordDetailInfo: (
      state: WordsState,
      action: PayloadAction<WordsState['wordDetailInfo']>,
    ) => {
      if (!state.wordDetailInfo) {
        state.wordDetailInfo = action.payload
      } else {
        state.wordDetailInfo = {
          ...state.wordDetailInfo,
          ...(action.payload ?? {}),
        }
      }
    },
    setWordDetailPracticeRecords: (
      state: WordsState,
      action: PayloadAction<WordsState['wordDetailPracticeRecords']>,
    ) => {
      state.wordDetailPracticeRecords = action.payload
    },
    setWordDetailPracticeSorting: (
      state: WordsState,
      action: PayloadAction<WordsState['wordDetailPracticeSorting']>,
    ) => {
      state.wordDetailPracticeSorting = {
        ...state.wordDetailPracticeSorting,
        ...action.payload,
      }
    },
    setIsRecordingUserAudio: (
      state: WordsState,
      action: PayloadAction<WordsState['isRecordingUserAudio']>,
    ) => {
      state.isRecordingUserAudio = action.payload
    },
    setIsAssessingUserAudio: (
      state: WordsState,
      action: PayloadAction<WordsState['isAssessingUserAudio']>,
    ) => {
      state.isAssessingUserAudio = action.payload
    },
    toggleDictionaryDialog: (
      state: WordsState,
      action: PayloadAction<boolean>,
    ) => {
      state.dictionaryDialog.open = action.payload
    },
    toggleNewRecordResultDialog: (
      state: WordsState,
      action: PayloadAction<boolean>,
    ) => {
      state.newRecordResultDialog.open = action.payload
    },
    setWordDetailNewPracticeResult: (
      state: WordsState,
      action: PayloadAction<WordsState['wordDetailNewPracticeResult']>,
    ) => {
      state.wordDetailNewPracticeResult = action.payload
    },
  },
})

export const selectWords = (state: AppState) => state.words

export const selectWordListFilteringReqData = (
  state: AppState,
): GetListWordRequestFilter => {
  const formData = selectWords(state).wordListFiltering
  const { time, score, practiceCount, category, lesson } = formData
  let reqData: GetListWordRequestFilter = {
    startDate: null,
    endDate: null,
    minScore: null,
    maxScore: null,
    minPracticeCount: null,
    maxPracticeCount: null,
    courseId: [],
    contentId: [],
    partOfSpeech: [],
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
  reqData['courseId'] = lesson
    ?.filter?.(({ key }) => key.includes(`course_`))
    ?.map(({ key }) => Number.parseInt(key.split(`course_`)[1]))
  reqData['contentId'] = lesson
    ?.filter?.(({ key }) => key.includes(`lesson_`))
    ?.map(({ key }) => Number.parseInt(key.split(`lesson_`)[1]))
  reqData['partOfSpeech'] = category?.map(({ value }) => value)
  return reqData
}

export const useSelectOptionsWordListFilterFormPracticeCount = () => {
  const { practiceCountMax } = useSelector(selectWords)
  const optionsPracticeCount = useMemo(() => {
    return [
      {
        label: '> 10',
        data: {
          minPracticeCount: 10,
          maxPracticeCount: practiceCountMax,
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
  }, [practiceCountMax])
  return optionsPracticeCount
}

export const wordsAction = wordsSlice.actions

export default wordsSlice.reducer
