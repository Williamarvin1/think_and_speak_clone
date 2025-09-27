import {
  ApiResponseGetDailyScript,
  ApiResponseSpeechHighlight,
  GetListScriptItem,
  PracticeVO,
} from '~/api/call/studentPlatform/callScriptsApi'
import { ListRequestSort } from '~/api/call/type'

export interface ScriptsState {
  [k: string]: any
  practiceScripts: Script[]
  scriptListFiltering: {
    time: any
    score: any
    practiceCount: any
  }
  scriptListSorting: ListRequestSort
  scriptListPagination: Pagination
  refreshScriptList: boolean
  scriptListSearchParamsToSyncWithRouter: { [k: string]: any }
  scriptDetailInfo: ScriptDetailInfo | null
  scriptDetailPracticeRecords: ScriptDetailPracticeRecord[]
  scriptDetailPracticeSorting: ListRequestSort
  refreshScriptDetail: boolean
  isRecordingUserAudio: boolean
  isAssessingUserAudio: boolean
  scriptListMax: number
  practiceCountMax: number
  scriptDetailNewPracticeResult: ScriptDetailNewPracticeResult | null
  scriptReadResults: ApiResponseSpeechHighlight[]
  newRecordResultDialog: {
    open: boolean
  }
  addScriptDialog: {
    open: boolean
  }
  editScriptDialog: {
    open: boolean
    dataId: string | null
    dataObj: any
  }
  deleteScriptDialog: {
    open: boolean
    dataObj: any
  }
  scriptDetailPracticeItemViewDialog: {
    open: boolean
    dataId: string | null
    dataObj: ScriptDetailPracticeRecord | null
  }
  scriptDaily: ApiResponseGetDailyScript | null
  refreshScriptDaily: boolean
  scriptDailyNewPracticeResult: ScriptDetailNewPracticeResult | null
  scriptDailyNewRecordResultDialog: {
    open: boolean
  }
  scriptDailyPracticeItemViewDialog: {
    open: boolean
    dataId: string | null
    dataObj: PracticeVO | null
  }
}

export type Script = GetListScriptItem

export type ScriptDetailInfo = GetListScriptItem

export type ScriptDetailPracticeRecord = {
  score: number
  audioUrl: string
  practiceTime: string
  result: string
}

export type ScriptDetailNewPracticeResult = ScriptDetailPracticeRecord & {
  result: AzurePronunciationAssessResult
  reachLimit?: boolean
  hasSpeech?: boolean
}

export interface Pagination {
  current: number
  pageSize: number
  pageSizes: number[]
  total: number
}

export interface AzurePronunciationAssessResult {
  Id: string
  SNR: number
  NBest: AzureNBestItem[]
  Offset: number
  Channel: number
  Duration: number
  DisplayText: string
  RecognitionStatus: string
}

export interface AzureNBestItem {
  ITN: string
  Words: AzureWord[]
  Display: string
  Lexical: string
  MaskedITN: string
  Confidence: number
  PronunciationAssessment: AzureNBestItemPronunciationAssessment
}

export interface AzureWord {
  Word: string
  Offset: number
  Duration: number
  PronunciationAssessment: AzureWordPronunciationAssessment
}

export interface AzureWordPronunciationAssessment {
  Feedback: AzureWordPronunciationAssessmentFeedback
  ErrorType: string
  AccuracyScore: number
}

export interface AzureWordPronunciationAssessmentFeedback {
  Prosody: {
    Break: {
      ErrorTypes: string[]
      BreakLength: number
      MissingBreak: null
      UnexpectedBreak: null
    }
    Intonation: {
      Monotone: {
        SyllablePitchDeltaConfidence: number
      }
      ErrorTypes: string[]
    }
  }
}

export interface AzureNBestItemPronunciationAssessment {
  PronScore: number
  FluencyScore: number
  ProsodyScore: number
  AccuracyScore: number
  CompletenessScore: number
}
