import { useState, useCallback } from 'react'
import { studentPlatformApi } from '~/api/api-student-platform'
import { ApiResponse } from '../type'
import { callApi } from '../utils'
import { useAppDispatch } from '~/hooks/use-redux'
import { wait } from '~/utils/utils'
import { UserInfo } from '~/redux/appStudentPlatform/type'

interface UserSetting {
  [property: string]: any
  locale: string
  voiceSpeed: number
  wordNum: number
  voiceName: string
}

export type ApiRequestGetUserSetting = any

export type ApiResponseGetUserSetting = ApiResponse<UserSetting>

export const useCallGetUserSetting = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseGetUserSetting['data'] | null>(
    null,
  )

  const call = useCallback(async () => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<ApiResponseGetUserSetting>(
        `/userSetting/getSetting`,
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

export type ApiRequestSetUserSetting = Partial<UserSetting>

export type ApiResponseSetUserSetting = ApiResponse<UserSetting>

export const useCallSetUserSetting = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseSetUserSetting['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestSetUserSetting) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ApiResponseSetUserSetting>(
        `/userSetting/setSetting`,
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

export type ApiRequestGetUserInfoGuide = any

export type ApiResponseGetUserInfoGuide = ApiResponse<UserInfo>

export const useCallGetUserInfoGuide = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseGetUserInfoGuide['data'] | null>(
    null,
  )

  const call = useCallback(async () => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<ApiResponseGetUserInfoGuide>(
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

export type ApiRequestUpdateUserGuide = {
  userGuide: { [k: string]: any }
}

export type ApiResponseUpdateUserGuide = ApiResponse<null>

export const useCallUpdateUserGuide = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseUpdateUserGuide['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestUpdateUserGuide) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<ApiResponseUpdateUserGuide>(
        `/userSetting/ChangeUserGuide`,
        {
          param: {
            ...data,
            userGuide: JSON.stringify(data.userGuide),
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
