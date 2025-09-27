import { useCallback, useState } from 'react'
import { adminPlatformApi } from '~/api/api-admin-platform'
import { ApiResponse } from '../type'
import { callApi } from '../utils'
import { ApiError } from '~/api/api-error'
import { useDispatch } from 'react-redux'
import { wait } from '~/utils/utils'
import { useSelector } from 'react-redux'
import { AppState } from '~/redux/store'
import axios from 'axios'
import { UserInfo } from '~/redux/appStudentPlatform/type'

export type ApiRequestTryoutVoice = {
  text: string
  voice: string
}

export type ApiResponseTryoutVoice = ApiResponse<any>

export const useCallTryoutVoice = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseTryoutVoice['data'] | null>(null)

  const call = useCallback(async (data: ApiRequestTryoutVoice) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.get<ApiResponseTryoutVoice>(
        `/common/tryoutVoice`,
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

  return { call, isLoading, data }
}

export type ApiRequestGetListVoiceType = any

export type ApiResponseGetListVoiceType = ApiResponse<
  { shortName: string; gender: string; styleList: string }[]
>

export const useCallGetListVoiceType = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseGetListVoiceType['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestGetListVoiceType) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.get<ApiResponseGetListVoiceType>(
        `/common/getVoiceList`,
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

  return { call, isLoading, data }
}

export type ApiRequestGetUploadUrl = {
  format: string
}

export type ApiResponseGetUploadUrl = ApiResponse<{ path: string; url: string }>

export const useCallGetUploadUrl = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseGetUploadUrl['data'] | null>(null)

  const call = useCallback(async (data: ApiRequestGetUploadUrl) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.get<ApiResponseGetUploadUrl>(
        `/common/uploadUrl`,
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

  return { call, isLoading, data }
}

export type ApiRequestUploadFile = {
  format: string
  file: File
}

export type ApiResponseUploadFile = ApiResponse<ApiResponseGetUploadUrl['data']>

export const useCallUploadFile = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseUploadFile['data'] | null>(null)

  const { call: callGetUploadUrl } = useCallGetUploadUrl()

  const call = useCallback(
    async (data: ApiRequestUploadFile) => {
      return await callApi(async () => {
        const { format, file } = data
        // console.log('useCallUploadFile', format, file)

        const resultUploadUrl = await callGetUploadUrl({ format })
        // console.log('callGetUploadUrl', resultUploadUrl)
        const {
          data: dataRespUploadUrl,
          statusCode,
          error,
        } = resultUploadUrl ?? {}
        if (200 !== statusCode || !dataRespUploadUrl) {
          return resultUploadUrl
        }

        const { path, url } = dataRespUploadUrl
        const responseUploadFile = await axios.put(url, file, {
          headers: {
            'Content-Type': file.type,
          },
          timeout: process.env.NEXT_PUBLIC_API_TIMEOUT as unknown as number,
        })
        const result = {
          statusCode: responseUploadFile.status,
          data: {
            path,
            url,
          },
          error: null,
        }

        // await wait(1500)
        // const result = {
        //   statusCode: 200,
        //   error: null,
        //   data: {
        //     path: '',
        //     url: '',
        //   },
        // }

        setData(result?.data ?? null)
        return result
      }, setIsLoading)
    },
    [callGetUploadUrl],
  )

  return { call, isLoading, data }
}

export type ApiRequestGetUserInfo = any

export type ApiResponseGetUserInfo = ApiResponse<UserInfo>

export const useCallGetUserInfo = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseGetUserInfo['data'] | null>(null)

  const call = useCallback(async () => {
    return await callApi(async () => {
      const result = await adminPlatformApi.get<ApiResponseGetUserInfo>(
        `/userSetting/mine`,
        // {
        //   param: data,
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
