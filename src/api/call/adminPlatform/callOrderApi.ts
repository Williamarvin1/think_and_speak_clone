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
import { ListItem, SubscriptionPlan } from '~/redux/cmsOrder/type'

export type GetListSubscriptionPlanRequest = any

export type GetListSubscriptionPlanItem = SubscriptionPlan

export type GetListSubscriptionPlanResponse = ApiResponse<
  GetListSubscriptionPlanItem[]
>

export const useCallGetListSubscriptionPlan = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    GetListSubscriptionPlanResponse['data'] | null
  >(null)

  const call = useCallback(async (data: GetListSubscriptionPlanRequest) => {
    return await callApi(async () => {
      const result =
        await adminPlatformApi.get<GetListSubscriptionPlanResponse>(
          `/subscription/listPlan`,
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

export type GetListSubscriptionOrderRequest = ListRequestPage & {
  sort: ListRequestSort
} & {
  email: any
  status: any
  productId: any
}

export type GetListSubscriptionOrderItem = ListItem

export type GetListSubscriptionOrderResponse =
  ListResponsePage<GetListSubscriptionOrderItem>

export const useCallGetListSubscriptionOrder = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    GetListSubscriptionOrderResponse['data'] | null
  >(null)

  const call = useCallback(async (data: GetListSubscriptionOrderRequest) => {
    return await callApi(async () => {
      const result =
        await adminPlatformApi.post<GetListSubscriptionOrderResponse>(
          `/subscription/manager/getList`,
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
