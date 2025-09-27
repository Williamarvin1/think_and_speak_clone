import { useCallback, useState } from 'react'
import { studentPlatformApi } from '~/api/api-student-platform'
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
import { ListItem } from '~/redux/course/types'

export type GetListCourseRequestFilter = {}

export type GetListCourseRequestSort = {
  sort: ListRequestSort
}

export type GetListCourseRequestPage = ListRequestPage

export type GetListCourseRequest = GetListCourseRequestFilter &
  GetListCourseRequestSort &
  GetListCourseRequestPage

export type GetListCourseItem = ListItem

export type GetListCourseResponse = ListResponsePage<GetListCourseItem>

export const useCallGetListCourse = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetListCourseResponse['data'] | null>(null)

  const call = useCallback(async (data: GetListCourseRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<GetListCourseResponse>(
        `/course/getCourseList`,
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

  return { call, isLoading, data }
}

export type GetListCourseConversationRequest = GetListCourseRequestFilter

export type GetListCourseConversationResponse = GetListCourseResponse

export const useCallGetListCourseConversation = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    GetListCourseConversationResponse['data'] | null
  >(null)

  const call = useCallback(async (data: GetListCourseConversationRequest) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.post<GetListCourseConversationResponse>(
          `/course/getCourseBasicList`,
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

  return { call, isLoading, data }
}

export type GetListCourseAllRequest = {
  [k: string]: any
  containUnPractice?: boolean
  /**
   * 系统后台赋值，无需填入
   */
  userId?: number
}

export type GetListCourseAllResponse = ApiResponse<ListItemCourseAll[]>

export type ListItemCourseAll = {
  [k: string]: any
  courseId?: number
  name?: string
  lessons?: ListItemCourseAllLesson[]
}

export type ListItemCourseAllLesson = {
  [k: string]: any
  id?: number
  name?: string
  refId?: number
  sequence?: number
}

export const useCallGetListCourseAll = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetListCourseAllResponse['data'] | null>(
    null,
  )

  const call = useCallback(async (data?: GetListCourseAllRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<GetListCourseAllResponse>(
        `/course/getAllCourseList`,
        {
          param: data,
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

  return { call, isLoading, data }
}
