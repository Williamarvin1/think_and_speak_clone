import { useCallback, useState } from 'react'
import { studentPlatformApi } from '~/api/api-student-platform'
import { ApiResponse, ListRequestSort, SortOrder } from '../type'
import { callApi } from '../utils'
import { ApiError } from '~/api/api-error'
import { useDispatch } from 'react-redux'
import { wordDetail, wordList } from '~/constant/words'
import { WordDetailPracticeRecord } from '~/redux/words/type'
import { wait } from '~/utils/utils'
import axios from 'axios'

export type GetListWordRequestFilter = {
  [k: string]: any
  startDate?: string | null
  endDate?: string | null
  minScore?: number | string | null
  maxScore?: number | string | null
  minPracticeCount?: number | string | null
  maxPracticeCount?: number | string | null
  contentId?: number[]
  courseId?: number[]
  partOfSpeech?: string[]
}

export type GetListWordRequestSort = {
  sort: ListRequestSort
}

export type GetListWordRequest = GetListWordRequestFilter &
  GetListWordRequestSort

export type GetListWordItem = {
  id: number
  userId: number
  vocabulary: string
  partOfSpeech: PartOfSpeech
  lastScore?: number
  bestScore?: number
  createTime: string | null
  updateTime: string | null
  lastPractice: string
  practiceCount: number
  contentIds: number[]
  practices: WordDetailPracticeRecord[]
  contents: {
    id: number
    refId: number
    name: string
    sequence: number
  }[]
  audioUrl: string | null
  dictionaryId: number
  status: any
}

export type PartOfSpeech = 'Noun' | 'Verb' | 'Adjective' | 'Adverb'

export type GetListWordResponseData = GetListWordItem[]

export type GetListWordResponse = ApiResponse<GetListWordResponseData>

export const useCallGetListWord = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetListWordResponseData | null>(null)

  const callGetListWord = useCallback(async (data: GetListWordRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<GetListWordResponse>(
        `/userVocabulary/getList`,
        {
          body: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { callGetListWord, isLoading, data }
}

export type getInfoWordRequest = {
  userVocabularyId: any
  sortField?: string | null
  sortOrder?: SortOrder | null
}

export type getInfoWordResponseData = GetListWordItem

export type getInfoWordResponse = ApiResponse<getInfoWordResponseData>

export const useCallGetInfoWord = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<getInfoWordResponseData | null>(null)

  const callGetInfoWord = useCallback(async (data: getInfoWordRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<getInfoWordResponse>(
        `/userVocabulary/getVocabulary`,
        {
          param: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordDetail,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { callGetInfoWord, isLoading, data }
}

export type uploadWordPracticeRequest = {
  userVocabularyId: string
  data: FormData
}

export type uploadWordPracticeResponseData = WordDetailPracticeRecord & {
  hasSpeech?: boolean
}

export type uploadWordPracticeResponse =
  ApiResponse<uploadWordPracticeResponseData>

export const useCallUploadWordPractice = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<uploadWordPracticeResponseData | null>(null)

  const callUploadWordPractice = useCallback(
    async (data: uploadWordPracticeRequest) => {
      return await callApi(async () => {
        const result =
          await studentPlatformApi.post<uploadWordPracticeResponse>(
            `/userVocabulary/uploadVocabulary?userVocabularyId=${data.userVocabularyId}`,
            {
              type: 'multipart/form-data',
              body: data.data,
              config: {
                timeout: 1000 * 60 * 60,
              },
            },
          )

        // await wait(1500)
        // const result = {
        //   data: null,
        //   statusCode: 200,
        // }

        setData(result?.data ?? null)
        return result
      }, setIsLoading)
    },
    [],
  )

  return { callUploadWordPractice, isLoading, data }
}

export type getListLessonRequest = {}

export type getListLessonResponseData = {
  id: number
  name: string
  refId: number
  sequence: number
}[]

export type getListLessonResponse = ApiResponse<getListLessonResponseData>

export const useCallGetListLesson = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<getListLessonResponseData | null>(null)

  const callGetListLesson = useCallback(async () => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<getListLessonResponse>(
        `/userContent/getUsedContentIds`,
      )

      // await wait(1500)
      // const result = {
      //   data: [],
      //   statusCode: 200,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { callGetListLesson, isLoading, data }
}

export type getDictionaryRequest = {
  language: string
  entry: string
}

export type getDictionaryResponseData = {
  word: string
  pos: string[]
  verbs: {
    id: number
    type: string
    text: string
  }[]
  pronunciation: {
    pos: string
    lang: string
    url: string
    pron: string
  }[]
  definition: {
    id: number
    pos: string
    text: string
    translation: string
    example: {
      id: number
      text: string
      translation: string
    }[]
  }[]
}

export type getDictionaryResponse = ApiResponse<getDictionaryResponseData>

export const useCallGetDictionary = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<getDictionaryResponse['data'] | null>(null)

  const callGetDictionary = useCallback(async (data: getDictionaryRequest) => {
    return await callApi(async () => {
      const result = await axios.get(`/api/dictionary`, {
        params: data,
      })

      // await wait(1500)
      // const result = {
      //   data: {},
      //   statusCode: 200,
      // }

      setData(result.data?.data ?? null)
      return result.data
    }, setIsLoading)
  }, [])

  return { callGetDictionary, isLoading, data }
}

export type getWordVoiceRequest = {
  word?: string
  [property: string]: any
}

export type getWordVoiceResponse = ApiResponse<string>

export const useCallGetWordVoice = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<getWordVoiceResponse | null>(null)

  const call = useCallback(
    async (data: getWordVoiceRequest) =>
      await callApi(async () => {
        const result = await studentPlatformApi.get<getWordVoiceResponse>(
          `/userVocabulary/getWordVoice`,
          {
            param: data,
          },
        )

        // const result = await new Promise((resolve) => {
        //   setTimeout(() => {
        //     resolve({
        //       data: lessonResult,
        //       statusCode: 200,
        //     })
        //   }, 1000)
        // })

        setData(result)
        return result
      }, setIsLoading),
    [],
  )
  return { call, isLoading, data }
}
