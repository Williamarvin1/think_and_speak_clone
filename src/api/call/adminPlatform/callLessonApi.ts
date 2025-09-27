import { LESSON_STATUS } from '~/constant/cmsLesson'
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
import { Lesson, LessonSentence, ListItem } from '~/redux/cmsLesson/type'
import { ListItem as CourseListItem } from '~/redux/course/types'

export type GetListLessonRequestFilter = {
  name?: string | null
  creator?: string | null
  status?: LESSON_STATUS | null
  courseIds?: any[]
  refCourseIds?: any[]
}

export type GetListLessonRequestSort = ListRequestSort

export type GetListLessonRequestPage = ListRequestPage

export type GetListLessonRequest = GetListLessonRequestFilter & {
  sort: GetListLessonRequestSort
} & GetListLessonRequestPage

export type GetListLessonItem = ListItem

export type GetListLessonResponse = ListResponsePage<GetListLessonItem>

export const useCallGetListLesson = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetListLessonResponse['data'] | null>(null)

  const call = useCallback(async (data: GetListLessonRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.post<GetListLessonResponse>(
        `/content/manager/getContentList`,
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

export type GetInfoLessonRequest = {
  contentId: any
}

export type GetInfoLessonResponse = ApiResponse<Lesson>

export const useCallGetInfoLesson = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetInfoLessonResponse['data'] | null>(null)

  const call = useCallback(async (data: GetInfoLessonRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.get<GetInfoLessonResponse>(
        `/content/manager/getContent`,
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

export type SaveLessonRequest = {
  id?: number
  refCourseId: number
  sequence: string
  name: string
  locale: string
  description: string
  descriptionI18n: { [k: string]: string }
  welcome: string
  welcomeI18n: { [k: string]: string }
  gifUrl: string
  audioVoice: string
  status: LESSON_STATUS
  sentences: LessonSentence[]
}

export type SaveLessonResponse = ApiResponse<SaveLessonRequest>

export const useCallSaveLesson = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<SaveLessonResponse['data'] | null>(null)

  const call = useCallback(async (data: SaveLessonRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.post<SaveLessonResponse>(
        `/content/manager/saveContent`,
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

export type DeleteLessonRequest = {
  contentId: any
}

export type DeleteLessonResponse = ApiResponse<any>

export const useCallDeleteLesson = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<DeleteLessonResponse['data'] | null>(null)

  const call = useCallback(async (data: DeleteLessonRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.get<DeleteLessonResponse>(
        `/content/manager/deleteContent`,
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

export type GenLessonUrlRequest = {
  contentId: any
}

export type GenLessonUrlResponse = ApiResponse<any>

export const useCallGenLessonUrl = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GenLessonUrlResponse['data'] | null>(null)

  const call = useCallback(async (data: GenLessonUrlRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.get<GenLessonUrlResponse>(
        `/content/manager/genUrl`,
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

export type ApiRequestPublishLesson = {
  contentId: any
  refContentId: any
}

export type ApiResponsePublishLesson = ApiResponse<any>

export const useCallPublishLLesson = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponsePublishLesson['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestPublishLesson) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.get<ApiResponsePublishLesson>(
        `/content/manager/publish`,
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

export type ApiRequestImportLessons = {
  file: File
}

export type ApiResponseImportLessons = ApiResponse<{
  info: string[]
  warn: string[]
  error: string[]
}>

export const useCallImportLessons = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseImportLessons['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestImportLessons) => {
    return await callApi(async () => {
      const formData = new FormData()
      Object.entries(data).forEach(([k, v]) => formData.append(k, v))

      const result = await adminPlatformApi.post<ApiResponseImportLessons>(
        `/content/manager/uploadTemplate`,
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

export type ApiRequestGenerateLessonTemplate = {}

export type ApiResponseGenerateLessonTemplate = ApiResponse<any>

export const useCallGenerateLessonTemplate = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ApiResponseGenerateLessonTemplate['data'] | null
  >(null)

  const call = useCallback(async () =>
    // data: ApiRequestGenerateLessonTemplate
    {
      return await callApi(async () => {
        const result =
          await adminPlatformApi.get<ApiResponseGenerateLessonTemplate>(
            `/content/manager/genTemplate`,
          )

        // await wait(1500)
        // const result = {
        //   statusCode: 200,
        //   error: null,
        //   data: null,
        // }

        // setData(result?.data ?? null)
        setData(result)
        return result
      }, setIsLoading)
    }, [])

  return { call, isLoading, data }
}

export type GetListCourseRequestFilter = {}

export type GetListCourseRequestSort = ListRequestSort

export type GetListCourseRequestPage = ListRequestPage

export type GetListCourseRequest = GetListCourseRequestFilter & {
  sort: GetListCourseRequestSort
} & GetListCourseRequestPage

export type GetListCourseItem = CourseListItem

export type GetListCourseResponse = ListResponsePage<GetListCourseItem>

export const useCallGetListCourse = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetListCourseResponse['data'] | null>(null)

  const call = useCallback(async (data: GetListCourseRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.post<GetListCourseResponse>(
        `/course/getCourseList`,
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
