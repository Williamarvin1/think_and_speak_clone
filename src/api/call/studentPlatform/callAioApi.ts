import { useState, useCallback } from 'react'
import { studentPlatformApi } from '~/api/api-student-platform'
import { ApiResponse } from '../type'
import { callApi } from '../utils'
import { useAppDispatch } from '~/hooks/use-redux'
import { wait } from '~/utils/utils'
import { AioPermission } from '~/redux/appStudentPlatform/type'

export type ApiRequestGetAioPermissions = any

export type ApiResponseGetAioPermissions = ApiResponse<AioPermission[]>

export const useCallGetAioPermissions = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseGetAioPermissions['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestGetAioPermissions) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<ApiResponseGetAioPermissions>(
        `/user/manager/getCmsPermissions`,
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
