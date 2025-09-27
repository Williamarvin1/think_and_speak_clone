import { useState, useCallback } from 'react'
import { studentPlatformApi } from '~/api/api-student-platform'
import {
  ApiResponse,
  ListResponsePage,
  ListRequestPage,
  ListRequestSort,
} from '../type'
import { callApi } from '../utils'
import { useAppDispatch } from '~/hooks/use-redux'
import { objectToUrlParams, objectToUrlParamsInDot, wait } from '~/utils/utils'
import { Role as UserRole } from '~/constant/user'

export type ApiRequestGetUserInfo = any

export type ApiResponseGetUserInfo = ApiResponse<{
  audioSpeed?: AudioSpeed
  avatarUrl?: string
  createTime?: string
  customerId?: string
  earnPoints?: number
  email?: string
  firstName?: string
  fromType?: FromType
  id?: number
  lastActiveTime?: string
  lastName?: string
  locale?: Locale
  otherRoles?: OtherRole[]
  password?: string
  pointsLeft?: number
  refCreatedAt?: string
  refEmail?: string
  refId?: number
  role?: Role
  roles?: Role[]
  schoolClassId?: number
  schoolId?: number
  tag?: string[]
  updateTime?: string
  userGuide?: string
  utm?: Utm
  [property: string]: any
}>

export enum AudioSpeed {
  X060 = 'X060',
  X075 = 'X075',
  X090 = 'X090',
  X100 = 'X100',
  X110 = 'X110',
  X125 = 'X125',
}

export enum FromType {
  Self = 'Self',
  Thinkific = 'Thinkific',
}

export enum Locale {
  En = 'en',
  ZhCN = 'zh_CN',
  ZhHK = 'zh_HK',
}

export enum OtherRole {
  CourseAdmin = 'CourseAdmin',
  Owner = 'Owner',
  SiteAdmin = 'SiteAdmin',
}

export enum Role {
  Admin = 'Admin',
  CommonUser = 'CommonUser',
  Readonly = 'Readonly',
  SchoolManager = 'SchoolManager',
  TeacherManager = 'TeacherManager',
  ThinkificUser = 'ThinkificUser',
}

/**
 * UTM
 */
export interface Utm {
  campaign?: string
  medium?: string
  source?: string
  [property: string]: any
}

export const useCallGetUserInfo = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseGetUserInfo['data'] | null>(null)

  const call = useCallback(async (data?: ApiRequestGetUserInfo) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<ApiResponseGetUserInfo>(
        `/user/info/getUserInfo`,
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

export type ApiRequestGetQuestionnaire = any

export type ApiResponseGetQuestionnaire = ApiResponse<{
  age?: string
  createTime?: string
  engLevel?: string
  gender?: string
  id?: number
  interestedTopic?: string
  interests?: string
  motivation?: string
  role?: string
  updateTime?: string
  userId?: number
  [property: string]: any
}>

export const useCallGetQuestionnaire = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseGetQuestionnaire['data'] | null>(
    null,
  )

  const call = useCallback(async (data?: ApiRequestGetQuestionnaire) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<ApiResponseGetQuestionnaire>(
        `/questionnaire/get`,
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

export type ApiRequestSubmitQuestionnaire = {
  age?: string
  createTime?: string
  engLevel?: string
  gender?: string
  id?: number
  interestedTopic?: string
  interests?: string
  motivation?: string
  role?: string
  updateTime?: string
  userId?: number
  [property: string]: any
}

export type ApiResponseSubmitQuestionnaire = ApiResponse<any>

export const useCallSubmitQuestionnaire = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ApiResponseSubmitQuestionnaire['data'] | null
  >(null)

  const call = useCallback(async (data: ApiRequestSubmitQuestionnaire) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.post<ApiResponseSubmitQuestionnaire>(
          `/questionnaire/submit?${objectToUrlParamsInDot(data)}`,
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

export type GetListUserSimpleRequest = ListRequestPage & {
  sort: ListRequestSort
} & {
  email?: string
  role?: UserRole
  schoolClassId?: number
  schoolId?: number
}

export type GetListUserSimpleResponse = ListResponsePage<UserSimple>

/**
 * com.seechange_edu.speaking_exercise.dto.Users.UserSimple
 *
 * UserSimple
 */
export interface UserSimple {
  audioSpeed?: any
  email?: string
  firstName?: string
  fromType?: FromType
  id?: number
  lastName?: string
  locale?: Locale
  refEmail?: string
  refId?: number
  registered?: boolean
  role?: UserRole
  schoolClasses?: SchoolClass[]
  schoolClassId?: number
  schoolId?: number
  schoolName?: string
  [property: string]: any
}

/**
 * com.seechange_edu.speaking_exercise.module.core.model.SchoolClass
 *
 * SchoolClass
 */
export interface SchoolClass {
  createTime?: string
  grade?: Grade
  id?: number
  name?: string
  schoolId?: number
  teacherIds?: number[]
  updateTime?: string
  /**
   * 学年
   */
  year?: number
  [property: string]: any
}

export enum Grade {
  F1 = 'F1',
  F2 = 'F2',
  F3 = 'F3',
  F4 = 'F4',
  F5 = 'F5',
  F6 = 'F6',
  P1 = 'P1',
  P2 = 'P2',
  P3 = 'P3',
  P4 = 'P4',
  P5 = 'P5',
  P6 = 'P6',
}

export const useCallGetListUserSimple = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetListUserSimpleResponse['data'] | null>(
    null,
  )

  const call = useCallback(async (data: GetListUserSimpleRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<GetListUserSimpleResponse>(
        `/user/manager/getUserSimpleList`,
        {
          body: data,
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
