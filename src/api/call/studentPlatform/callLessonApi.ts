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
import { ListItem } from '~/redux/lesson/types'

export type GetListLessonRequestFilter = {
  courseId: number | null
  practiceStartDate: string | null
  practiceEndDate: string | null
  practiceStatus: string | null
}

export type GetListLessonRequestSort = {
  sort: ListRequestSort
}

export type GetListLessonRequestPage = ListRequestPage

export type GetListLessonRequest = GetListLessonRequestFilter &
  GetListLessonRequestSort &
  GetListLessonRequestPage

export type GetListLessonItem = ListItem

export type GetListLessonResponse = ListResponsePage<GetListLessonItem>

export const useCallGetListLesson = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetListLessonResponse['data'] | null>(null)

  const call = useCallback(async (data: GetListLessonRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<GetListLessonResponse>(
        `/content/getContentList`,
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
