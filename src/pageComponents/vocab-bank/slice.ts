import {
  ResponseGetListWordOnRound,
  ResponseGetResultOnRound,
  ResponseGetVocabGuess,
  ResponseGetWordSentenceOptions,
} from './../../api/call/studentPlatform/callVocabBankApi'
import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import {
  GetItemChapterResponse,
  GetItemSeriesResponse,
  GetListSeriesChapterResponse,
  GetListSeriesResponse,
  GetWordTaskStateResponse,
  ResponseGetVocabWord,
  Task1,
  Task2,
} from '~/api/call/studentPlatform/callVocabBankApi'
import { AppState, AppThunk } from '~/redux/store'
import {
  SENTENCE_PICKING_PRACTICE_ATTEMPT_MAX,
  SentencePickingPractices,
  Tasks,
  TaskStatus,
  WORD_PRACTICE_ATTEMPT_MAX,
  WORD_SPELLING_PRACTICE_ATTEMPT_MAX,
} from './constant'
import { VocabBankSettingKey } from '../settings/constants'

export interface VocabBankState {
  [k: string]: any
  listData: GetListSeriesResponse['data']['records']
  refreshList: boolean
  isLoadingList: boolean
  detailId: string | number | null
  detailData: GetItemSeriesResponse['data'] | null
  detailSubListData: GetListSeriesChapterResponse['data']['records']
  refreshDetail: boolean
  isLoadingDetail: boolean
  practicingLevelId: string | number | null
  practicingLevel: GetItemChapterResponse['data'] | null
  practicingWordId: string | number | null
  practicingWord: string | null
  practicingWordProgress: GetWordTaskStateResponse['data'] | null
  taskWordInfo: ResponseGetVocabWord['data'] | null
  taskWordSentencePicking: ResponseGetWordSentenceOptions['data'] | null
  taskWordDictation: ResponseGetVocabGuess['data'] | null
  isSkippingTask: boolean
  practiceRoundReviewing: GetItemChapterResponse['data'] | null
  practiceRoundResult: ResponseGetResultOnRound['data'] | null
  wordListData: ResponseGetListWordOnRound['data']
  wordListFiltering: {
    [k: string]: any
  }
  refreshWordList: boolean
  wordDetailProps: {
    open: boolean
    dataId: any
    dataObj: ResponseGetListWordOnRound['data'][number] | null
  }
  levelPracticeAgainProps: {
    open: boolean
    dataId: any
    dataObj: GetItemChapterResponse['data'] | null
  }
  unlockCategoryProps: {
    open: boolean
    dataId: any
    dataObj: GetListSeriesResponse['data']['records'][number] | null
  }
}

export const initialState = {
  listData: [],
  refreshList: false,
  isLoadingList: false,
  detailId: null,
  detailData: null,
  detailSubListData: [],
  refreshDetail: false,
  isLoadingDetail: false,
  practicingLevelId: null,
  practicingLevel: null,
  practicingWordId: null,
  practicingWord: null,
  practicingWordProgress: null,
  taskWordInfo: null,
  taskWordSentencePicking: null,
  taskWordDictation: null,
  isSkippingTask: false,
  practiceRoundReviewing: null,
  practiceRoundResult: null,
  wordListData: [],
  wordListFiltering: {},
  refreshWordList: false,
  wordDetailProps: {
    open: false,
    dataId: null,
    dataObj: null,
  },
  levelPracticeAgainProps: {
    open: false,
    dataId: null,
    dataObj: null,
  },
  unlockCategoryProps: {
    open: false,
    dataId: null,
    dataObj: null,
  },
} as VocabBankState

const slice = createSlice({
  name: 'vocabBank',
  initialState,
  reducers: {
    setState: (
      state: VocabBankState,
      action: PayloadAction<Partial<VocabBankState>>,
    ) => {
      Object.entries(action.payload).forEach(([k, v]) => {
        if (Object.hasOwn(state, k)) {
          state[k] = v
        }
      })
    },
    updatePracticingWordProgressWordPronunciationTask: (
      state: VocabBankState,
      action: PayloadAction<Partial<Task1>>,
    ) => {
      if (state.practicingWordProgress?.task_1) {
        state.practicingWordProgress.task_1 = {
          ...state.practicingWordProgress.task_1,
          ...action.payload,
        }
      }
    },
    updatePracticingWordProgressWordUsageTask: (
      state: VocabBankState,
      action: PayloadAction<Partial<Task2>>,
    ) => {
      if (state.practicingWordProgress?.task_2) {
        state.practicingWordProgress.task_2 = {
          ...state.practicingWordProgress.task_2,
          ...action.payload,
        }
      }
    },
    updatePracticingWordProgressWordSpelling1Task: (
      state: VocabBankState,
      action: PayloadAction<Partial<Task1>>,
    ) => {
      // if (state.practicingWordProgress?.task_1) {
      //   state.practicingWordProgress.task_1 = {
      //     ...state.practicingWordProgress.task_1,
      //     ...action.payload,
      //   }
      // }
    },
    updatePracticingWordProgressWordSpelling2Task: (
      state: VocabBankState,
      action: PayloadAction<Partial<Task1>>,
    ) => {
      // if (state.practicingWordProgress?.task_1) {
      //   state.practicingWordProgress.task_1 = {
      //     ...state.practicingWordProgress.task_1,
      //     ...action.payload,
      //   }
      // }
    },
    updatePracticingWordProgressWordDictationTask: (
      state: VocabBankState,
      action: PayloadAction<Partial<Task1>>,
    ) => {
      // if (state.practicingWordProgress?.task_1) {
      //   state.practicingWordProgress.task_1 = {
      //     ...state.practicingWordProgress.task_1,
      //     ...action.payload,
      //   }
      // }
    },
    setWordListFiltering: (
      state: VocabBankState,
      action: PayloadAction<Partial<VocabBankState['wordListFiltering']>>,
    ) => {
      state.wordListFiltering = {
        ...state.wordListFiltering,
        ...action.payload,
      }
    },
    setWordDetailProps: (
      state: VocabBankState,
      action: PayloadAction<Partial<VocabBankState['wordDetailProps']>>,
    ) => {
      state.wordDetailProps = {
        ...state.wordDetailProps,
        ...action.payload,
      }
    },
    setLevelPracticeAgainProps: (
      state: VocabBankState,
      action: PayloadAction<Partial<VocabBankState['levelPracticeAgainProps']>>,
    ) => {
      state.levelPracticeAgainProps = {
        ...state.levelPracticeAgainProps,
        ...action.payload,
      }
    },
    setUnlockCategoryProps: (
      state: VocabBankState,
      action: PayloadAction<Partial<VocabBankState['unlockCategoryProps']>>,
    ) => {
      state.unlockCategoryProps = {
        ...state.unlockCategoryProps,
        ...action.payload,
      }
    },
    setTaskWordInfo: (
      state: VocabBankState,
      action: PayloadAction<Partial<VocabBankState['taskWordInfo']>>,
    ) => {
      if (state.taskWordInfo) {
        state.taskWordInfo = {
          ...state.taskWordInfo,
          ...action.payload,
        }
      } else {
        // @ts-ignore
        state.taskWordInfo = {
          ...action.payload,
        }
      }
    },
  },
})

export const selectVocabBank = (state: AppState) => state.vocabBank

export const selectIsWordPronunciationTaskDone = (state: AppState) => {
  const { practicingWordProgress } = selectVocabBank(state)
  const isPassed =
    TaskStatus.Passed ===
    practicingWordProgress?.[Tasks.WordPronunciation.taskKey]?.status
  const isReachedMaxAttempt =
    (practicingWordProgress?.[Tasks.WordPronunciation.taskKey]
      ?.attempted as number) >=
    WORD_PRACTICE_ATTEMPT_MAX - 1
  const isSkipped =
    TaskStatus.Skipped ===
    practicingWordProgress?.[Tasks.WordPronunciation.taskKey]?.status
  return isPassed || isReachedMaxAttempt || isSkipped
}

export const selectIsWordUsageTaskDone = (state: AppState) => {
  const { practicingWordProgress } = selectVocabBank(state)
  const isPassed =
    TaskStatus.Passed ===
    practicingWordProgress?.[
      Tasks[SentencePickingPractices.WordUsage.key].taskKey
    ]?.status
  const isReachedMaxAttempt =
    (practicingWordProgress?.[
      Tasks[SentencePickingPractices.WordUsage.key].taskKey
    ]?.attempted as number) >=
    SENTENCE_PICKING_PRACTICE_ATTEMPT_MAX - 1
  const isSkipped =
    TaskStatus.Skipped ===
    practicingWordProgress?.[
      Tasks[SentencePickingPractices.WordUsage.key].taskKey
    ]?.status
  return isPassed || isReachedMaxAttempt || isSkipped
}

export const selectIsWordSpelling1TaskDone = (state: AppState) => {
  const { practicingWordProgress } = selectVocabBank(state)
  const isPassed =
    TaskStatus.Passed ===
    practicingWordProgress?.[
      Tasks[SentencePickingPractices.WordSpelling1.key].taskKey
    ]?.status
  const isReachedMaxAttempt =
    (practicingWordProgress?.[
      Tasks[SentencePickingPractices.WordSpelling1.key].taskKey
    ]?.attempted as number) >=
    SENTENCE_PICKING_PRACTICE_ATTEMPT_MAX - 1
  const isSkipped =
    TaskStatus.Skipped ===
    practicingWordProgress?.[
      Tasks[SentencePickingPractices.WordSpelling1.key].taskKey
    ]?.status
  return isPassed || isReachedMaxAttempt || isSkipped
}

export const selectIsWordSpelling2TaskDone = (state: AppState) => {
  const { practicingWordProgress } = selectVocabBank(state)
  const isPassed =
    TaskStatus.Passed ===
    practicingWordProgress?.[
      Tasks[SentencePickingPractices.WordSpelling2.key].taskKey
    ]?.status
  const isReachedMaxAttempt =
    (practicingWordProgress?.[
      Tasks[SentencePickingPractices.WordSpelling2.key].taskKey
    ]?.attempted as number) >=
    SENTENCE_PICKING_PRACTICE_ATTEMPT_MAX - 1
  const isSkipped =
    TaskStatus.Skipped ===
    practicingWordProgress?.[
      Tasks[SentencePickingPractices.WordSpelling2.key].taskKey
    ]?.status
  return isPassed || isReachedMaxAttempt || isSkipped
}

export const selectIsWordDictationTaskDone = (state: AppState) => {
  const { practicingWordProgress } = selectVocabBank(state)
  const isPassed =
    TaskStatus.Passed ===
    practicingWordProgress?.[Tasks.WordDictation.taskKey]?.status
  const isReachedMaxAttempt =
    (practicingWordProgress?.[Tasks.WordDictation.taskKey]
      ?.attempted as number) >=
    WORD_SPELLING_PRACTICE_ATTEMPT_MAX - 1
  const isSkipped =
    TaskStatus.Skipped ===
    practicingWordProgress?.[Tasks.WordDictation.taskKey]?.status
  return isPassed || isReachedMaxAttempt || isSkipped
}

export const selectIsCurrentWordFinished = (state: AppState) => {
  const isPracticeWordDone = selectIsWordPronunciationTaskDone(state)
  const isPracticeUsageDone = selectIsWordUsageTaskDone(state)
  const isPracticeSpellingInSentence1Done = selectIsWordSpelling1TaskDone(state)
  const isPracticeSpellingInSentence2Done = selectIsWordSpelling2TaskDone(state)
  const isPracticeSpellingWordDone = selectIsWordDictationTaskDone(state)
  return (
    isPracticeWordDone &&
    isPracticeUsageDone &&
    isPracticeSpellingInSentence1Done &&
    isPracticeSpellingInSentence2Done &&
    isPracticeSpellingWordDone
  )
}

const clearListState = (): AppThunk => (dispatch, getState) => {
  dispatch(
    slice.actions.setState({
      listData: [],
      refreshList: false,
    }),
  )
}

const clearDetailState = (): AppThunk => (dispatch, getState) => {
  dispatch(
    slice.actions.setState({
      detailId: null,
      detailData: null,
    }),
  )
}

const clearPracticeState = (): AppThunk => (dispatch, getState) => {
  dispatch(
    slice.actions.setState({
      practicingLevelId: null,
      practicingLevel: null,
      practicingWordId: null,
      practicingWord: null,
      practicingWordProgress: null,
      taskWordInfo: null,
      taskWordSentencePicking: null,
      taskWordDictation: null,
      isSkippingTask: false,
    }),
  )
}

const clearWordPronunciationTaskState =
  (): AppThunk => (dispatch, getState) => {
    dispatch(
      slice.actions.setState({
        taskWordInfo: null,
      }),
    )
  }

const clearWordUsageAndSpellingTaskState =
  (): AppThunk => (dispatch, getState) => {
    dispatch(
      slice.actions.setState({
        taskWordSentencePicking: null,
      }),
    )
  }

const clearWordDictationTaskState = (): AppThunk => (dispatch, getState) => {
  dispatch(
    slice.actions.setState({
      taskWordDictation: null,
    }),
  )
}

const clearPracticeResultState = (): AppThunk => (dispatch, getState) => {
  dispatch(
    slice.actions.setState({
      practiceRoundReviewing: null,
      practiceRoundResult: null,
    }),
  )
}

const clearWordListState = (): AppThunk => (dispatch, getState) => {
  dispatch(
    slice.actions.setState({
      wordListData: initialState.wordListData,
      wordDetailProps: initialState.wordDetailProps,
    }),
  )
}

const clearWordDetailState = (): AppThunk => (dispatch, getState) => {
  dispatch(
    slice.actions.setState({
      wordDetailProps: initialState.wordDetailProps,
    }),
  )
}

const clearSettings = (): AppThunk => (dispatch, getState) => {
  localStorage.removeItem(VocabBankSettingKey)
}

export const vocabBankActions = {
  ...slice.actions,
  clearListState,
  clearDetailState,
  clearPracticeState,
  clearWordPronunciationTaskState,
  clearWordUsageAndSpellingTaskState,
  clearWordDictationTaskState,
  clearPracticeResultState,
  clearWordListState,
  clearWordDetailState,
  clearSettings,
}
export default slice.reducer
