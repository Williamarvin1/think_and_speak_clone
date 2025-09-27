import { useCallback, useState } from 'react'
import { adminPlatformApi } from '~/api/api-admin-platform'
import {
  ApiResponse,
  ListRequestPage,
  ListRequestSort,
  ListResponsePage,
  SortOrder,
} from '../type'
import { callApi } from '../utils'
import { ApiError } from '~/api/api-error'
import { useDispatch } from 'react-redux'
import { wait } from '~/utils/utils'
import { Course, ListItem } from '~/redux/cmsUser/type'

export type GetListUserRequestFilter = {
  email: any
  schoolId: any
}

export type GetListUserRequestSort = ListRequestSort

export type GetListUserRequestPage = ListRequestPage

export type GetListUserRequest = GetListUserRequestFilter & {
  sort: GetListUserRequestSort
} & GetListUserRequestPage

export type GetListUserItem = ListItem

export type GetListUserResponse = ListResponsePage<GetListUserItem>

export const useCallGetListUser = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetListUserResponse['data'] | null>(null)

  const call = useCallback(async (data: GetListUserRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.post<GetListUserResponse>(
        `/user/manager/getUserList`,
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

export type GetInfoUserRequest = {
  userId: any
}

export type GetInfoUserResponse = ApiResponse<ListItem>

export const useCallGetInfoUser = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetInfoUserResponse['data'] | null>(null)

  const call = useCallback(async (data: GetInfoUserRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.get<GetInfoUserResponse>(
        `/user/manager/getUserInfo`,
        {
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

export type AddUserRequest = {
  email: string
  firstname: string
  lastname: string
  password: string
  schoolId: number
  schoolClassIds: number[]
  voiceSpeed: string
  role: string
  [property: string]: any
}

export type AddUserResponse = ApiResponse<{}>

export const useCallAddUser = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<AddUserResponse['data'] | null>(null)

  const call = useCallback(async (data: AddUserRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.post<AddUserResponse>(
        `/user/manager/addUser`,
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

export type EditUserRequest = {
  firstname: string
  lastname: string
  password: string | null
  schoolId: number
  schoolClassId: number[]
  userId: string
  voiceSpeed: string
  role: string
  [property: string]: any
}

export type EditUserResponse = ApiResponse<{}>

export const useCallEditUser = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<EditUserResponse['data'] | null>(null)

  const call = useCallback(async (data: EditUserRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.post<EditUserResponse>(
        `/user/manager/editUser`,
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

export type DeleteUserRequest = number[]

export type DeleteUserResponse = ApiResponse<{}>

export const useCallDeleteUser = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<DeleteUserResponse['data'] | null>(null)

  const call = useCallback(async (data: DeleteUserRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.post<DeleteUserResponse>(
        `/user/manager/deleteUser`,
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

export type GetListUserCourseRequest = {
  userId: any
}

export interface GetListUserCourseItem extends Course {
  enrolled: boolean
  expiryDate: string | null
  expired: boolean
}

export type GetListUserCourseResponse = ApiResponse<GetListUserCourseItem[]>

export const useCallGetListUserCourse = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetListUserCourseResponse['data'] | null>(
    null,
  )

  const call = useCallback(async (data: GetListUserCourseRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.get<GetListUserCourseResponse>(
        `/user/manager/getUserCourse`,
        {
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

export type EditUserCourseRequest = {
  userId: number
  courseId: number
  operation: EditUserCourseOperation
  expiryDate: string | null
}

export const EditUserCourseOperation = {
  Add: 'Add',
  SetExpiryDate: 'SetExpiryDate',
  Delete: 'Delete',
} as const

export type EditUserCourseOperation =
  (typeof EditUserCourseOperation)[keyof typeof EditUserCourseOperation]

export type EditUserCourseResponse = ApiResponse<{}>

export const useCallEditUserCourse = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<EditUserCourseResponse['data'] | null>(null)

  const call = useCallback(async (data: EditUserCourseRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.post<EditUserCourseResponse>(
        `/user/manager/editUserCourse`,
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

export type ApiRequestImportUsers = {
  file: File
}

export type ApiResponseImportUsers = ApiResponse<{
  info: string[]
  warn: string[]
  error: string[]
}>

export const useCallImportUsers = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseImportUsers['data'] | null>(null)

  const call = useCallback(async (data: ApiRequestImportUsers) => {
    return await callApi(async () => {
      const formData = new FormData()
      Object.entries(data).forEach(([k, v]) => formData.append(k, v))

      const result = await adminPlatformApi.post<ApiResponseImportUsers>(
        `/user/manager/uploadTemplate`,
        {
          type: 'multipart/form-data',
          body: formData,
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
