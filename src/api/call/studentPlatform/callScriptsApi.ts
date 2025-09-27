import { useCallback, useState } from 'react'
import { studentPlatformApi } from '~/api/api-student-platform'
import { aiTutorApi } from '~/api/api-ai-tutor'
import { ApiResponse, ListRequestSort, SortOrder } from '../type'
import { callApi } from '../utils'
import { ApiError } from '~/api/api-error'
import { useDispatch } from 'react-redux'
import { scriptList, scriptDetail } from '~/constant/scripts'
import { wait } from '~/utils/utils'
import { ScriptDetailNewPracticeResult } from '~/redux/scripts/type'

export type GetListScriptRequestFilter = {
  startDate: string | null
  endDate: string | null
  minScore: number | string | null
  maxScore: number | string | null
  minPracticeCount: number | string | null
  maxPracticeCount: number | string | null
}

export type GetListScriptRequestSort = {
  sort: ListRequestSort
}

export type GetListScriptRequest = GetListScriptRequestFilter &
  GetListScriptRequestSort

export type GetListScriptItem = {
  [k: string]: any
  id: number
  userId: number
  name: string
  script: string
  createTime: string
  updateTime: string | null
  bestScore: number
  lastPractice: string | null
  practiceCount: number
  practices: any[]
  audioUrl: string
}

export type GetListScriptResponse = ApiResponse<GetListScriptItem[]>

export const useCallGetListScript = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetListScriptResponse['data'] | null>(null)

  const callGetListScript = useCallback(async (data: GetListScriptRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<GetListScriptResponse>(
        `/userScript/getList`,
        {
          body: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: scriptList,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { callGetListScript, isLoading, data }
}

export type GetInfoScriptRequest = {
  userScriptId: string
} & ListRequestSort

export type GetInfoScriptResponse = ApiResponse<GetListScriptItem>

export const useCallGetInfoScript = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetInfoScriptResponse['data'] | null>(null)

  const callGetInfoScript = useCallback(async (data: GetInfoScriptRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<GetInfoScriptResponse>(
        `/userScript/getUserScript`,
        {
          param: data,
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

  return { callGetInfoScript, isLoading, data }
}

export type AddScriptRequest = {
  name: string
  script: string
}

export type AddScriptResponse = ApiResponse<any>

export const useCallAddScript = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<AddScriptResponse['data'] | null>(null)

  const callAddScript = useCallback(async (data: AddScriptRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<AddScriptResponse>(
        `/userScript/insert`,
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

  return { callAddScript, isLoading, data }
}

export type DeleteScriptRequest = {
  userScriptId: string
}

export type DeleteScriptResponse = ApiResponse<any>

export const useCallDeleteScript = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<DeleteScriptResponse['data'] | null>(null)

  const callDeleteScript = useCallback(async (data: DeleteScriptRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<DeleteScriptResponse>(
        `/userScript/delete`,
        {
          param: data,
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

  return { callDeleteScript, isLoading, data }
}

export type UploadScriptPracticeRequest = {
  userScriptId: string
  form: FormData
}

export type UploadScriptPracticeResponse =
  ApiResponse<ScriptDetailNewPracticeResult>

export const useCallUploadScriptPractice = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<UploadScriptPracticeResponse['data'] | null>(
    null,
  )

  const callUploadScriptPractice = useCallback(
    async (data: UploadScriptPracticeRequest) => {
      return await callApi(async () => {
        const result = await studentPlatformApi.post<DeleteScriptResponse>(
          `/userScript/uploadUserScript?userScriptId=${data.userScriptId}`,
          {
            type: 'multipart/form-data',
            body: data.form,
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

        try {
          if ('string' === typeof result?.data?.result) {
            result.data.result = JSON.parse(result.data.result)
          }
        } catch (err: any) {}

        setData(result?.data ?? null)
        return result
      }, setIsLoading)
    },
    [],
  )

  return { callUploadScriptPractice, isLoading, data }
}

export type EditScriptRequest = {
  id: number
  name: string
  script: string
}

export type EditScriptResponse = ApiResponse<any>

export const useCallEditScript = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<EditScriptResponse['data'] | null>(null)

  const callEditScript = useCallback(async (data: EditScriptRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<EditScriptResponse>(
        `/userScript/update`,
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

  return { callEditScript, isLoading, data }
}

// export type ApiRequestSpeechHighlight = {
//   user_id: string
//   file: Blob
//   text: string
// }
export type ApiRequestSpeechHighlight = FormData
export type ApiResponseSpeechHighlight = {
  [k: string]: any
  fragment?: string
  recognized_text?: string
  match_method?: string
  score?: number
  position?: number
  gpt_match?: string
  timings?: {
    [k: string]: any
    write_tmp_file?: number
    azure_recognition?: number
    total_recognition?: number
    fast_match_time?: number
    gpt_match_time?: number
    upload_file_read?: number
    process_audio_and_match_text?: number
  }
  upload_file_read_time?: number
  process_logic_time?: number
}

export const useCallSpeechHighlight = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseSpeechHighlight | null>(null)

  const call = useCallback(async (data: ApiRequestSpeechHighlight) => {
    return await callApi(async () => {
      const result = await aiTutorApi.post<ApiResponseSpeechHighlight>(
        `/speech/highlight`,
        {
          type: 'multipart/form-data',
          body: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestGetDailyScript = any

export type ApiResponseGetDailyScript = {
  audioUrl?: string
  bestScore?: number
  createTime?: string
  id?: string
  isFree?: boolean
  isPublic?: boolean
  lastPractice?: string
  name?: string
  practiceCount?: number
  practices?: PracticeVO[]
  script?: string
  text?: string
  updateTime?: string
  userId?: number
  reachLimit?: boolean
  [property: string]: any
}

export interface PracticeVO {
  audioUrl?: string
  costSecond?: number
  practiceTime?: string
  result?: string
  score?: number
  [property: string]: any
}

export const useCallGetDailyScript = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseGetDailyScript | null>(null)

  const call = useCallback(async (data?: ApiRequestGetDailyScript) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<ApiResponseGetDailyScript>(
        `/userScript/getDailyScript`,
        {
          param: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}
