import { useCallback, useState } from 'react'
import { SpeakExerciseApi } from '~/api/api-speak-exercise'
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

export type ApiRequestUserBehaviorRecordClick = {
  /**
   * 访问时间
   */
  accessTime?: string
  /**
   * 访问的菜单名
   */
  menuName: string
  /**
   * 在菜单上停留的时间（秒）
   */
  menuUrl: string
  /**
   * 学校名称
   */
  schoolName?: string
  [property: string]: any
}

export type ApiResponseUserBehaviorRecordClick = ApiResponse<any>

export const useCallUserBehaviorRecordClick = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ApiResponseUserBehaviorRecordClick['data'] | null
  >(null)

  const call = useCallback(async (data: ApiRequestUserBehaviorRecordClick) => {
    return await callApi(async () => {
      const result =
        await SpeakExerciseApi.post<ApiResponseUserBehaviorRecordClick>(
          `/dashboard/userBehavior/recordClick`,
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

export type ApiRequestUserBehaviorRecordDuration = {
  /**
   * 访问时间
   */
  accessTime?: string
  /**
   * 访问的菜单名
   */
  menuName: string
  // /**
  //  * 学校ID
  //  */
  // schoolId?: number
  // /**
  //  * 学校名称
  //  */
  // schoolName?: string
  // /**
  //  * 在菜单上停留的时间（秒）
  //  */
  stayDuration: number
  [property: string]: any
}

export type ApiResponseUserBehaviorRecordDuration = ApiResponse<any>

export const useCallUserBehaviorRecordDuration = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ApiResponseUserBehaviorRecordDuration['data'] | null
  >(null)

  const call = useCallback(
    async (data: ApiRequestUserBehaviorRecordDuration) => {
      return await callApi(async () => {
        const result =
          await SpeakExerciseApi.post<ApiResponseUserBehaviorRecordDuration>(
            `/dashboard/userBehavior/recordDuration`,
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
    },
    [],
  )

  return { call, isLoading, data }
}
