import { TaskStatus } from './../../../pageComponents/vocab-bank/constant'
import { ListRequestPage } from './../type'
import { useCallback, useState } from 'react'
import { studentPlatformApi } from '~/api/api-student-platform'
import { ApiResponse, ListRequestSort, SortOrder } from '../type'
import { callApi } from '../utils'
import { ApiError } from '~/api/api-error'
import { objectToFormData, objectToUrlParams } from '~/utils/utils'
import { PhonemeScore } from '~/redux/words/type'

export type GetListSeriesRequestFilter = {
  [k: string]: any
  isActive: boolean
}

export type GetListSeriesRequestSort = {
  sort: ListRequestSort
}

export type GetListSeriesRequest = GetListSeriesRequestFilter & ListRequestPage

export type ListItemSeries = {
  createTime: string
  id: number
  imagePath: null | string
  isCompleted: boolean
  lastPractice: null | string
  levelCount: number
  name: string
  sortOrder: number
  updateTime: string
  userId: number
  canAccess?: boolean
  display?: boolean
  isFree?: boolean
  isLock?: boolean
  redeemPoints?: number
  [property: string]: any
}

export type GetListSeriesResponse = ApiResponse<{
  current: number
  pages: number
  records: ListItemSeries[]
  size: number
  total: number
  [property: string]: any
}>

export const useCallGetListSeries = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetListSeriesResponse['data'] | null>(null)

  const call = useCallback(async (data: GetListSeriesRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<GetListSeriesResponse>(
        `/vocabBank/getVocabBankList`,
        {
          body: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type GetItemSeriesRequest = {
  [k: string]: any
  id: any
}

export type GetItemSeriesResponse = ApiResponse<{
  createTime: string
  id: number
  imagePath: string
  isCompleted: boolean
  lastPractice: string
  levelCount: null
  name: string
  progress: number
  sortOrder: number
  timeSpent: string
  updateTime: string
  userId: null
  wordPracticed: number
  wordTotal: number
  [property: string]: any
}>

export const useCallGetItemSeries = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetItemSeriesResponse['data'] | null>(null)

  const call = useCallback(async (data: GetItemSeriesRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<GetItemSeriesResponse>(
        `/vocabBank/getVocabBank`,
        {
          body: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type GetListSeriesChapterRequestFilter = {
  [k: string]: any
  isActive: boolean
  vocabBankId: any
}

export type GetListSeriesChapterRequestSort = {
  sort: ListRequestSort
}

export type GetListSeriesChapterRequest = GetListSeriesChapterRequestFilter &
  ListRequestPage

export type ListItemSeriesChapter = {
  awardPoint: number
  createTime: string
  currentRoundId: number | null
  currentWord: string | null
  currentWordId: number | null
  id: number
  imagePath: string
  info: null
  isCompleted: boolean
  lastCompletedWord: string
  lastCompletedWordId: number
  lastPractice: string
  level: number
  minScore: number
  name: string
  progress: number
  suggestion: null
  summary: null
  timeSpentInMinutes: number | null
  updateTime: string
  userId: number
  vocabBankId: number
  wordPracticed: number
  wordCompleted: number
  completeRequireWords: number
  wordTotal: number
  isRoundCompleted?: boolean
  roundPracticed?: number
  roundCompleted?: number
  [property: string]: any
}

export type GetListSeriesChapterResponse = ApiResponse<{
  current: number
  pages: number
  records: ListItemSeriesChapter[]
  size: number
  total: number
  [property: string]: any
}>

export const useCallGetListSeriesChapter = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetListSeriesChapterResponse['data'] | null>(
    null,
  )

  const call = useCallback(async (data: GetListSeriesChapterRequest) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.post<GetListSeriesChapterResponse>(
          `/vocabBankLevel/getVocabBankLevelList`,
          {
            body: data,
          },
        )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type GetItemChapterRequest = {
  [k: string]: any
  id: any
}

export type GetItemChapterResponse = ApiResponse<{
  awardPoint: number
  createTime: string
  currentRoundId: number | null
  currentWord: string | null
  currentWordId: number | null
  id: number
  imagePath: string
  info: null
  isCompleted: boolean
  lastCompletedWord: string
  lastCompletedWordId: number
  lastPractice: string
  level: number
  minScore: number
  name: string
  progress: number
  suggestion: null
  summary: null
  timeSpentInMinutes: number | null
  updateTime: string
  userId: number
  vocabBankId: number
  wordPracticed: number
  wordCompleted: number
  completeRequireWords: number
  wordTotal: number
  isRoundCompleted?: boolean
  roundPracticed?: number
  roundCompleted?: number
  [property: string]: any
}>

export const useCallGetItemChapter = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetItemChapterResponse['data'] | null>(null)

  const call = useCallback(async (data: GetItemChapterRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<GetItemChapterResponse>(
        `/vocabBankLevel/getVocabBankLevel`,
        {
          body: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type GetWordTaskStateRequest = {
  costSecond?: number
  roundId?: number
  taskId?: number
  userId?: number
  vocabBankId?: number
  vocabBankLevelId?: number
  vocabWordId?: number
  [property: string]: any
}

export type GetWordTaskStateResponse = ApiResponse<{
  task_1: Task1 | null
  task_2: Task2 | null
  task_3: Task3 | null
  task_4: Task4 | null
  task_5: Task5 | null
  [property: string]: any
}>

export interface Task1 {
  attempted: number
  audioUrl: null
  bestScore: number
  createTime: string
  deleteTime: null
  id: number
  isCompleted: boolean
  lastPractice: null
  practices: ResponseUploadWordPronunciation['data'][] | null
  status: (typeof TaskStatus)[keyof typeof TaskStatus]
  taskId: number
  updateTime: string
  userId: number
  userVocabWordId: number
  vocabBankId: number
  vocabBankLevelId: number
  vocabWordId: number
  [property: string]: any
}

export interface Task2 {
  attempted: number
  audioUrl: null
  bestScore: number
  createTime: string
  deleteTime: null
  id: number
  isCompleted: boolean
  lastPractice: null
  practices: ResponseUploadWordSentencePickingUsage['data'][] | null
  status: (typeof TaskStatus)[keyof typeof TaskStatus]
  taskId: number
  updateTime: string
  userId: number
  userVocabWordId: number
  vocabBankId: number
  vocabBankLevelId: number
  vocabWordId: number
  [property: string]: any
}

export interface Task3 {
  attempted: number
  audioUrl: null
  bestScore: number
  createTime: string
  deleteTime: null
  id: number
  isCompleted: boolean
  lastPractice: null
  practices: ResponseUploadWordSentencePickingUsage['data'][] | null
  status: (typeof TaskStatus)[keyof typeof TaskStatus]
  taskId: number
  updateTime: string
  userId: number
  userVocabWordId: number
  vocabBankId: number
  vocabBankLevelId: number
  vocabWordId: number
  [property: string]: any
}

export interface Task4 {
  attempted: number
  audioUrl: null
  bestScore: number
  createTime: string
  deleteTime: null
  id: number
  isCompleted: boolean
  lastPractice: null
  practices: ResponseUploadWordSentencePickingUsage['data'][] | null
  status: (typeof TaskStatus)[keyof typeof TaskStatus]
  taskId: number
  updateTime: string
  userId: number
  userVocabWordId: number
  vocabBankId: number
  vocabBankLevelId: number
  vocabWordId: number
  [property: string]: any
}

export interface Task5 {
  attempted: number
  audioUrl: null
  bestScore: number
  createTime: string
  deleteTime: null
  id: number
  isCompleted: boolean
  lastPractice: null
  practices: ResponseAnswerWordDictation['data'][] | null
  status: (typeof TaskStatus)[keyof typeof TaskStatus]
  taskId: number
  updateTime: string
  userId: number
  userVocabWordId: number
  vocabBankId: number
  vocabBankLevelId: number
  vocabWordId: number
  [property: string]: any
}

export const useCallGetWordTaskState = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetWordTaskStateResponse['data'] | null>(
    null,
  )

  const call = useCallback(async (data: GetWordTaskStateRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<GetWordTaskStateResponse>(
        `/userVocabWordTask/getUserVocabWordTaskState`,
        {
          body: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type RequestGetNewWord = {
  [k: string]: any
  isIncludePreviousPracticed: boolean
  vocabBankLevelId: any
  roundId: any
}

export type ResponseGetNewWord = ApiResponse<{
  addInfo: null
  createTime: string
  deleteTime: null
  exampleSentences: null
  explanations: null
  id: number
  partOfSpeech: string
  pronunciations: null
  pronunciationTips: null
  syntax: null
  updateTime: string
  vocabBankId: number
  vocabBankLevelId: number
  word: string
  wordI18n: WordI18N
  reachLimit?: boolean
  [property: string]: any
}>

export const useCallGetNewWord = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ResponseGetNewWord['data'] | null>(null)

  const call = useCallback(async (data: RequestGetNewWord) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ResponseGetNewWord>(
        `/vocabWord/getUnpracticedVocabWord`,
        {
          body: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type RequestGetVocabWord = {
  id: any
}

export type ResponseGetVocabWord = ApiResponse<{
  addInfo: AddInfo[]
  createTime: string
  deleteTime: null
  exampleSentences: ExampleSentence[]
  explanations: Explanation[]
  id: number
  partOfSpeech: string
  pronunciations: Pronunciation[]
  pronunciationTips: PronunciationTip[]
  updateTime: string
  vocabBankId: number
  vocabBankLevelId: number
  word: string
  wordI18n: WordI18N
  audioPath: string
  audioUrl: string
  [property: string]: any
}>

export interface AddInfo {
  addInfo?: string
  addInfoI18n?: AddInfoI18N
  audioUrl: string
  [property: string]: any
}

export interface AddInfoI18N {
  'zh-HK': string
  [property: string]: string
}

export interface ExampleSentence {
  exampleSentence?: string
  exampleSentenceI18n?: ExampleSentenceI18N
  audioUrl: string
  [property: string]: any
}

export interface ExampleSentenceI18N {
  'zh-HK': string
  [property: string]: string
}

export interface Explanation {
  explanation?: string
  explanationI18n?: ExplanationI18N
  audioUrl: string
  [property: string]: any
}

export interface ExplanationI18N {
  'zh-HK': string
  [property: string]: string
}

export interface PronunciationTip {
  pronunciationTip?: string
  pronunciationTipI18n?: PronunciationTipI18N
  [property: string]: any
}

export interface PronunciationTipI18N {
  'zh-HK': string
  [property: string]: string
}

export interface Pronunciation {
  pronunciation?: string
  [property: string]: any
}

export interface WordI18N {
  'zh-HK': string
  [property: string]: string
}

export const useCallGetVocabWord = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ResponseGetVocabWord['data'] | null>(null)

  const call = useCallback(async (data: RequestGetVocabWord) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ResponseGetVocabWord>(
        `/vocabWord/getVocabWordById`,
        {
          body: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestGetVocabWordImage = {
  vocabWordId: any
}

export type ApiResponseGetVocabWordImage = ApiResponse<string>

export const useCallGetVocabWordImage = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseGetVocabWordImage['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestGetVocabWordImage) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.post<ApiResponseGetVocabWordImage>(
          `/vocabWord/getVocabWordImage?${objectToUrlParams(data)}`,
          // {
          //   body: data,
          // },
        )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

// export type RequestUploadWordPronunciation = {
//   file: Blob
//   vocabWordId: any
//   attempt: number
//   roundId: number
//   costSeconds: number
// }
export type RequestUploadWordPronunciation = FormData

export type UploadWordPronunciationResult = {
  hasSpeech?: boolean
  audioUrl: string
  costSecond: number
  practiceTime: string
  score: number
  status: (typeof TaskStatus)[keyof typeof TaskStatus]
  allPhonemeScores: PhonemeScore[][]
  pronResult?: string | null
  practiceId: string
  [property: string]: any
}

export type ResponseUploadWordPronunciation =
  ApiResponse<UploadWordPronunciationResult>

export const useCallUploadWordPronunciation = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ResponseUploadWordPronunciation['data'] | null
  >(null)

  const call = useCallback(async (data: RequestUploadWordPronunciation) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.post<ResponseUploadWordPronunciation>(
          `/userVocabWordTaskPronunciation/uploadUserVocabWordTaskPronunciation`,
          {
            body: data,
            type: 'multipart/form-data',
            config: {
              timeout: 1000 * 60 * 60,
            },
          },
        )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type RequestGetWordSentenceOptions = {
  taskType: 'spelling' | 'usage' | string
  vocabWordId: any
  [property: string]: any
}

export type ResponseGetWordSentenceOptions = ApiResponse<
  {
    id: number
    isCorrect: boolean
    sentence: string
    vocabWordId: number
  }[]
>

export const useCallGetWordSentenceOptions = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ResponseGetWordSentenceOptions['data'] | null
  >(null)

  const call = useCallback(async (data: RequestGetWordSentenceOptions) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.post<ResponseGetWordSentenceOptions>(
          `/vocabWordSentence/getRandomSentenceChoices`,
          {
            body: data,
          },
        )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

// export type RequestUploadWordSentencePickingUsage = {
//   file: Blob
//   vocabWordId: any
//   attempt: number
//   sentenceIds: string
//   taskId: number
//   roundId: number
//   costSeconds: number
// }
export type RequestUploadWordSentencePickingUsage = FormData

export type UploadWordSentencePickingResult = {
  hasSpeech?: boolean
  result: {
    closest_sentence: string | null
    closest_type: null
    latency: number
    matched: boolean
    method: string
    similarity_score: number
    status: string
    [property: string]: any
  }
  status: string
  userInput: string
  taskType: 'pronunciation_test' | 'usage_test' | string
  allPhonemeScores: PhonemeScore[][]
  pronResult?: string | null
  taskId: number
  practiceId: string
  [property: string]: any
}

export type ResponseUploadWordSentencePickingUsage =
  ApiResponse<UploadWordSentencePickingResult>

export const useCallUploadWordSentencePickingUsage = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ResponseUploadWordSentencePickingUsage['data'] | null
  >(null)

  const call = useCallback(
    async (data: RequestUploadWordSentencePickingUsage) => {
      return await callApi(async () => {
        const result =
          await studentPlatformApi.post<ResponseUploadWordSentencePickingUsage>(
            `/userVocabWordTaskSentence/uploadUserVocabWordTaskSentence`,
            {
              body: data,
              type: 'multipart/form-data',
              config: {
                timeout: 1000 * 60 * 60,
              },
            },
          )

        // await wait(1500)
        // const result = {
        //   statusCode: 200,
        //   error: null,
        //   data: null,
        // }

        setData(result?.data ?? null)
        return result
      }, setIsLoading)
    },
    [],
  )

  return { call, isLoading, data }
}

export type RequestGetVocabGuess = {
  vocabWordId: any
  [property: string]: any
}

export type ResponseGetVocabGuess = ApiResponse<{
  audioPath: string
  audioUrl: string
  createTime: string
  deleteTime: null
  id: number
  imageUrl: string
  imagePath: string
  updateTime: string
  vocabBankId: number
  vocabBankLevelId: number
  vocabWordId: number
  word: string
  wordI18N: WordI18N
  [property: string]: any
}>

export const useCallGetVocabGuess = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ResponseGetVocabGuess['data'] | null>(null)

  const call = useCallback(async (data: RequestGetVocabGuess) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ResponseGetVocabGuess>(
        `/vocabWordGuess/getVocabWordGuess`,
        {
          body: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type RequestAnswerWordDictation = {
  vocabWordId: any
  attempt: number
  userInput: string
  roundId: any
  costSeconds: number
  [property: string]: any
}

export type AnswerWordDictationResult = {
  attempted: number
  status: (typeof TaskStatus)[keyof typeof TaskStatus]
  userInput: string
  vocabWord: string
  practiceId: string
  [property: string]: any
}

export type ResponseAnswerWordDictation = ApiResponse<AnswerWordDictationResult>

export const useCallAnswerWordDictation = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ResponseAnswerWordDictation['data'] | null>(
    null,
  )

  const call = useCallback(async (data: RequestAnswerWordDictation) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ResponseAnswerWordDictation>(
        `/userVocabWordTaskGuess/uploadUserVocabWordTaskGuess`,
        {
          body: objectToFormData(data),
          type: 'multipart/form-data',
          config: {
            timeout: 1000 * 60 * 60,
          },
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type RequestCalculateWordScore = {
  vocabWordID: any
  [property: string]: any
}

export type ResponseCalculateWordScore = ApiResponse<number>

export const useCallCalculateWordScore = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ResponseCalculateWordScore['data'] | null>(
    null,
  )

  const call = useCallback(async (data: RequestCalculateWordScore) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ResponseCalculateWordScore>(
        `/userVocabWordTask/calculateFinalScoreByVocabWordId`,
        {
          body: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type RequestGetAIFeedbackOnLevel = {
  vocabBankLevelId: number
  roundId: number
  [property: string]: any
}

export type ResponseGetAIFeedbackOnLevel = ApiResponse<{
  suggestion: Suggestion
  summary: Summary
  [property: string]: any
}>

export interface Suggestion {
  en: string
  'zh-HK': null
  [property: string]: any
}

export interface Summary {
  en: string
  'zh-HK': null
  [property: string]: any
}

export const useCallGetAIFeedbackOnLevel = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ResponseGetAIFeedbackOnLevel['data'] | null>(
    null,
  )

  const call = useCallback(async (data: RequestGetAIFeedbackOnLevel) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.post<ResponseGetAIFeedbackOnLevel>(
          `/userVocabBankLevel/getSummaryAndSuggestion`,
          {
            body: data,
          },
        )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type RequestGetResultOnRound = {
  roundId: any
  [property: string]: any
}

export type ResponseGetResultOnRound = ApiResponse<{
  accuracy?: number
  attemptAvg?: number
  completeness?: number
  /**
   * score
   */
  confidence?: number
  createTime?: string
  finishWords?: number
  fluency?: number
  guessLowest?: string
  guessTop?: string
  id?: number
  intonation?: number
  isCompleted?: boolean
  no?: number
  pronAvg?: number
  spellingLowest?: string
  spellingTop?: string
  totalWords?: number
  updateTime?: string
  usageLowest?: string
  usageTop?: string
  userId?: number
  vocabBankId?: number
  vocabBankLevelId?: number
  wordsNum?: number
  [property: string]: any
}>

export const useCallGetResultOnRound = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ResponseGetResultOnRound['data'] | null>(
    null,
  )

  const call = useCallback(async (data: RequestGetResultOnRound) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<ResponseGetResultOnRound>(
        `/userVocabRound/get/${data.roundId}`,
        // {
        //   body: data,
        // },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type RequestGetListWordOnRound = {
  roundId: any
  [property: string]: any
}

export type ResponseGetListWordOnRound = ApiResponse<
  {
    awardPoint?: number
    createTime?: string
    deleteTime?: string
    id?: number
    isCompleted?: boolean
    isMastered?: boolean
    pronScore?: number
    tryScore?: number
    updateTime?: string
    userId?: number
    userVocabRoundId?: number
    vocabBankId?: number
    vocabBankLevelId?: number
    vocabWord?: string
    vocabWordId?: number
    [property: string]: any
  }[]
>

export const useCallGetListWordOnRound = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ResponseGetListWordOnRound['data'] | null>(
    null,
  )

  const call = useCallback(async (data: RequestGetListWordOnRound) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<ResponseGetListWordOnRound>(
        `/userVocabRound/getWordListByRound?${objectToUrlParams(data)}`,
        // {
        //   body: data,
        // },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type RequestGetDetailWordOnRound = {
  wordId: any
  roundId: any
  [property: string]: any
}

export type ResponseGetDetailWordOnRound = ApiResponse<{
  avgScore?: number
  dictationAttempt?: number
  difficult?: string
  partOfSpeech?: string
  pron?: string
  pronAttempt?: number
  spelling1Attempt?: number
  spelling2Attempt?: number
  usageAttempt?: number
  word?: string
  word18n?: MapObject
}>

export interface MapObject {
  key?: { [key: string]: any }
  [property: string]: any
}

export const useCallGetDetailWordOnRound = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ResponseGetDetailWordOnRound['data'] | null>(
    null,
  )

  const call = useCallback(async (data: RequestGetDetailWordOnRound) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<ResponseGetDetailWordOnRound>(
        `/userVocabRound/getWordDetailByRound?${objectToUrlParams(data)}`,
        // {
        //   body: data,
        // },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type RequestGetTaskPracticeResult = {
  practiceId?: any
  roundId?: any
  taskId?: any
  vocabWordId?: any
  [property: string]: any
}

export type ResponseGetTaskPracticeResult = ApiResponse<{
  allPhonemeScores?: Array<PhonemeScoreVO[]>
  /**
   * 练习ID
   */
  practiceId?: string
  pronResult?: string
  taskId?: number
  [property: string]: any
}>

/**
 * com.seechange_edu.speaking_exercise.dto.PhonemeScoreVO
 *
 * PhonemeScoreVO
 */
export interface PhonemeScoreVO {
  phoneme?: string
  score?: number
  voicePhoneme?: string
  [property: string]: any
}

export const useCallGetTaskPracticeResult = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ResponseGetTaskPracticeResult['data'] | null
  >(null)

  const call = useCallback(async (data: RequestGetTaskPracticeResult) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.get<ResponseGetTaskPracticeResult>(
          `/userVocabWordTaskSentence/waitForTask?${objectToUrlParams(data)}`,
          // {
          //   body: data,
          // },
        )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestSkipTask = {
  costSecond?: number
  roundId?: number
  taskId?: number
  userId?: number
  vocabBankId?: number
  vocabBankLevelId?: number
  vocabWordId?: number
  [property: string]: any
}

export type ApiResponseSkipTask = ApiResponse<any>

export const useCallSkipTask = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseSkipTask['data'] | null>(null)

  const call = useCallback(async (data: ApiRequestSkipTask) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ApiResponseSkipTask>(
        `/userVocabWordTask/skipTask`,
        {
          body: data,
        },
        // {
        //   body: data,
        // },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestSkipWord = {
  costSecond?: number
  roundId?: number
  taskId?: number
  userId?: number
  vocabBankId?: number
  vocabBankLevelId?: number
  vocabWordId?: number
  [property: string]: any
}

export type ApiResponseSkipWord = ApiResponse<any>

export const useCallSkipWord = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseSkipWord['data'] | null>(null)

  const call = useCallback(async (data: ApiRequestSkipWord) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ApiResponseSkipWord>(
        `/userVocabWordTask/skipWord`,
        {
          body: data,
        },
        // {
        //   body: data,
        // },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestStartNewRound = {
  userId?: number
  vocabBankId?: number
  vocabBankLevelId?: number
  [property: string]: any
}

export type ApiResponseStartNewRound = ApiResponse<any>

export const useCallStartNewRound = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseStartNewRound['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestStartNewRound) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ApiResponseSkipWord>(
        `/userVocabRound/startNewRound`,
        {
          body: data,
        },
        // {
        //   body: data,
        // },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestUnlockCategory = {
  vocabBankId: any
  [property: string]: any
}

export type ApiResponseUnlockCategory = ApiResponse<any>

export const useCallUnlockCategory = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseUnlockCategory['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestUnlockCategory) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ApiResponseUnlockCategory>(
        `/vocabBank/UnlockVocabBank?${objectToUrlParams(data)}`,
        // {
        //   body: data,
        // },
        // {
        //   body: data,
        // },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}
