import { ListRequestPage, ListResponse, ListResponsePage } from './../type'
import { useCallback, useState } from 'react'
import { studentPlatformApi } from '~/api/api-student-platform'
import { ApiResponse, ListRequestSort, SortOrder } from '../type'
import { callApi } from '../utils'
import { ApiError } from '~/api/api-error'
import { objectToFormData, objectToUrlParams } from '~/utils/utils'
import {
  PracticeStatus,
  TaskType,
  TaskStatus,
} from '~/pageComponents/think-and-speak/constant'

export type ApiRequestGetListCourseFilter = {
  [k: string]: any
  practiceStatus?: (typeof PracticeStatus)[keyof typeof PracticeStatus]['key']
  practiceStartDate?: string
  practiceEndDate?: string
}

export type ApiRequestGetListCourseSort = {
  sort: ListRequestSort
}

export type ApiRequestGetListCourse = ListRequestPage &
  ApiRequestGetListCourseFilter &
  ApiRequestGetListCourseSort

export type ApiResponseGetListCourse = ListResponsePage<Course>

export type Course = {
  cardImageUrl?: string
  createTime?: string
  description?: string
  display?: boolean
  fromType?: FromType
  id?: number
  isEnrolled?: boolean
  isFree?: boolean
  keywords?: string
  name?: string
  practiceCount?: number
  practiceStatus?: (typeof PracticeStatus)[keyof typeof PracticeStatus]['key']
  refId?: number
  status?: Status
  subtitle?: string
  type?: Type
  updateTime?: string
  lessonTotal?: number
  completedLesson?: number
  completedTask?: number
  taskTotal?: number
  [property: string]: any
}

export enum FromType {
  Self = 'Self',
  Thinkific = 'Thinkific',
}

export enum Status {
  None = 'None',
  Speak = 'Speak',
  ThinkAndSpeak = 'ThinkAndSpeak',
}

export enum Type {
  Free = 'Free',
  Self = 'Self',
  Thinkific = 'Thinkific',
}

export const useCallGetListCourse = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseGetListCourse['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestGetListCourse) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ApiResponseGetListCourse>(
        `/course/getSelfCourseList`,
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

export type ApiRequestGetCourseById = {
  [k: string]: any
  courseId: number
}

export type ApiResponseGetCourseById = ApiResponse<Course>

export const useCallGetCourseById = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseGetCourseById['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestGetCourseById) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ApiResponseGetCourseById>(
        `/course/getSelfCourseById?${objectToUrlParams(data)}`,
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

export type ApiRequestGetListLessonByCourse = {
  [k: string]: any
  courseId: number
}

export type ApiResponseGetListLessonByCourse = ApiResponse<Lesson[]>

export type Lesson = {
  active?: boolean
  courseId?: number
  createTime?: string
  description?: string
  id?: number
  isCompleted?: boolean
  lastPracticeTime?: string
  name?: string
  shortName?: string
  sort?: number
  taskList?: Task[]
  updateTime?: string
  userId?: number
  archivedWords?: number
  wrongWords?: number
  [property: string]: any
}

export type Task = {
  active?: boolean
  content?: string
  courseId?: number
  createTime?: string
  externalId?: number
  externalType?: string
  id?: number
  isCompleted?: boolean
  lessonId?: number
  name?: string
  sort?: number
  type?: (typeof TaskType)[keyof typeof TaskType]['key']
  updateTime?: string
  archivedWords?: number
  wrongWords?: number
  [property: string]: any
}

export const useCallGetListLessonByCourse = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ApiResponseGetListLessonByCourse['data'] | null
  >(null)

  const call = useCallback(async (data: ApiRequestGetListLessonByCourse) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.get<ApiResponseGetListLessonByCourse>(
          `/lesson/getLessonByCourseId`,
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

export type ApiRequestGetListTaskByLesson = {
  [k: string]: any
  lessonId: number
}

export type ApiResponseGetListTaskByLesson = ApiResponse<Task[]>

export const useCallGetListTaskByLesson = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ApiResponseGetListTaskByLesson['data'] | null
  >(null)

  const call = useCallback(async (data: ApiRequestGetListTaskByLesson) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.get<ApiResponseGetListTaskByLesson>(
          `/lesson/getTaskByLessonId`,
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

export type ApiRequestGetTaskWithUserData = {
  taskId?: number
  [property: string]: any
}

export type ApiResponseGetTaskWithUserData = ApiResponse<{
  completeTime?: string
  lastPracticeTime?: string
  lessonId?: number
  practice?: { [key: string]: any }
  status?: (typeof TaskStatus)[keyof typeof TaskStatus]['key']
  taskId?: number
  [property: string]: any
}>

export const useCallGetTaskWithUserData = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ApiResponseGetTaskWithUserData['data'] | null
  >(null)

  const call = useCallback(async (data: ApiRequestGetTaskWithUserData) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.get<ApiResponseGetTaskWithUserData>(
          `/userTask/getUserTaskByTaskId`,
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

export type ApiRequestGetTaskContent = {
  [k: string]: any
  taskId: number
}

export type ApiResponseGetTaskContent = ApiResponse<{
  content?: { [key: string]: any }
  /**
   * 原始JSON内容
   */
  contentJson?: string
  taskId?: number
  taskName?: string
  taskType?: (typeof TaskType)[keyof typeof TaskType]['key']
  [property: string]: any
}>

export const useCallGetTaskContent = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseGetTaskContent['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestGetTaskContent) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ApiResponseGetTaskContent>(
        `/api/taskContent/getContent?${objectToUrlParams(data)}`,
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

export type ApiRequestUpdateTaskStatus = {
  taskId?: number
  taskStatus?: (typeof TaskStatus)[keyof typeof TaskStatus]['key']
  userId?: number
  [property: string]: any
}

export type ApiResponseUpdateTaskStatus = ApiResponse<Task>

export const useCallUpdateTaskStatus = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseUpdateTaskStatus['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestUpdateTaskStatus) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ApiResponseUpdateTaskStatus>(
        `/lesson/updateUserTaskStatus`,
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

export type ApiRequestUpdateTaskVideo = {
  taskId?: number
  taskStatus?: (typeof TaskStatus)[keyof typeof TaskStatus]['key']
  userId?: number
  currentSeconds?: number
  [property: string]: any
}

export type ApiResponseUpdateTaskVideo = ApiResponse<any>

export const useCallUpdateTaskVideo = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseUpdateTaskVideo['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestUpdateTaskVideo) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ApiResponseUpdateTaskVideo>(
        `/lesson/uploadVideoTask`,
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

export type ApiRequestUpdateTaskQuiz = {
  taskId?: number
  taskStatus?: (typeof TaskStatus)[keyof typeof TaskStatus]['key']
  userId?: number
  selectedItems?: string[]
  index?: number
  costSeconds?: number
  [property: string]: any
}

export type ApiResponseUpdateTaskQuiz = ApiResponse<any>

export const useCallUpdateTaskQuiz = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseUpdateTaskQuiz['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestUpdateTaskQuiz) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ApiResponseUpdateTaskQuiz>(
        `/lesson/uploadQuizTask`,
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

export type ApiRequestUpdateTaskWithUserData = {
  taskId?: number
  type?: (typeof TaskType)[keyof typeof TaskType]['key']
  data?: any
  [property: string]: any
}

export type ApiResponseUpdateTaskWithUserData = ApiResponse<any>

export const useCallUpdateTaskWithUserData = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ApiResponseUpdateTaskWithUserData['data'] | null
  >(null)

  const call = useCallback(async (data: ApiRequestUpdateTaskWithUserData) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.post<ApiResponseUpdateTaskWithUserData>(
          `/lesson/uploadUserTask`,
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
