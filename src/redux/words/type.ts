import { GetListWordItem } from '~/api/call/studentPlatform/callWordsApi'
import { ListRequestSort } from '~/api/call/type'

export interface WordsState {
  [k: string]: any
  practiceWords: PracticeWord[]
  wordListFiltering: {
    time: any
    score: any
    practiceCount: any
    category: any[]
    lesson: any[]
  }
  optionsWordListFilterFormLesson: {
    [k: string]: any
    value?: number
    label?: string
  }[]
  wordListSorting: ListRequestSort
  wordListPagination: Pagination
  refreshWordList: boolean
  wordDetailInfo: WordDetailInfo | null
  wordDetailPracticeRecords: WordDetailPracticeRecord[]
  wordDetailPracticeSorting: ListRequestSort
  refreshWordDetail: boolean
  isRecordingUserAudio: boolean
  isAssessingUserAudio: boolean
  practiceCountMax: number
  wordDetailNewPracticeResult: WordDetailPracticeRecord | null
  dictionaryDialog: {
    open: boolean
  }
  newRecordResultDialog: {
    open: boolean
  }
}

export type PracticeWord = GetListWordItem

export type WordDetailInfo = GetListWordItem

export interface WordDetailPracticeRecord {
  score: number
  audioUrl: string
  practiceTime: string
  costSecond: number | null
  userSentenceId: number | null
  phonemeScores: PhonemeScore[]
}

export interface PhonemeScore {
  phoneme: string
  score: number
  voicePhoneme: string
}

export interface Pagination {
  current: number
  pageSize: number
  pageSizes: number[]
  total: number
}
