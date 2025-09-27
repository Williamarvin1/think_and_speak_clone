import { useState, useCallback } from 'react'
import { studentPlatformApi } from '~/api/api-student-platform'
import { ApiResponse, ListResponsePage } from '../type'
import { callApi } from '../utils'
import { useAppDispatch } from '~/hooks/use-redux'
import { objectToUrlParams, wait } from '~/utils/utils'
import { School, SchoolClass } from '~/redux/cmsUser/type'
import { LoginResponse } from './callLoginApi'

export type GetListSchoolRequest = any

export type GetListSchoolItem = School

export type GetListSchoolResponse = ApiResponse<GetListSchoolItem[]>

export const useCallGetListSchool = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetListSchoolResponse['data'] | null>(null)

  const call = useCallback(async (data: GetListSchoolRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<GetListSchoolResponse>(
        `/school/schoolList`,
        {
          config: {
            headers: {
              authorization: false,
            },
          },
          param: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: [],
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type GetListSchoolClassRequest = {
  [property: string]: any
  schoolId: any
}

export type GetListSchoolClassResponse = ApiResponse<SchoolClass[]>

export const useCallGetListSchoolClass = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetListSchoolClassResponse['data'] | null>(
    null,
  )

  const call = useCallback(async (data: GetListSchoolClassRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<GetListSchoolClassResponse>(
        `/school/getSchoolClassList`,
        {
          config: {
            headers: {
              authorization: false,
            },
          },
          param: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: [],
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestGetListVoice = any

export type ApiResponseGetListVoice = ApiResponse<Voice[]>

export type Voice = {
  gender?: string
  shortName?: string
  styleList?: string[]
  [property: string]: any
}

export const useCallGetListVoice = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseGetListVoice['data'] | null>(null)

  const call = useCallback(async (data: ApiRequestGetListVoice) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<ApiResponseGetListVoice>(
        `userSetting/getVoiceList`,
        // `/common/getVoiceList`,
        {
          // config: {
          //   headers: {
          //     authorization: false,
          //   },
          // },
          param: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: [],
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestBackdoorLogin = {
  [k: string]: any
  userId?: any
  email?: any
  secret?: any
}

export type ApiResponseBackdoorLogin = LoginResponse

export const useCallBackdoorLogin = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseBackdoorLogin['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestBackdoorLogin) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ApiResponseBackdoorLogin>(
        `/user/loginStudentWhiteAccess?${objectToUrlParams(data)}`,
        // {
        //   body: data,
        // },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: [],
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}
