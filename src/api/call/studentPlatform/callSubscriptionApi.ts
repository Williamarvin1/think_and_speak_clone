import { useCallback, useState } from 'react'
import { studentPlatformApi } from '~/api/api-student-platform'
import { ApiResponse, ListRequestSort, SortOrder } from '../type'
import { callApi } from '../utils'
import { ApiError } from '~/api/api-error'
import { useDispatch } from 'react-redux'
import { objectToUrlParams, wait } from '~/utils/utils'
import { SubscriptionPlan } from '~/redux/cmsOrder/type'

export type GetInfoUserSubscriptionRequest = any

export interface PaymentMethod {
  brand: string
  country: string
  exp_month: number
  exp_year: number
  last4: string
  [property: string]: any
}

export interface Payment {
  currency?: string
  customerId?: string
  paymentAmount?: number
  paymentDate?: string
  paymentIntentId?: string
  paymentMethod?: string
  refundAmount?: null
  refundDate?: null
  refundStatus?: null
  relateId?: null
  status?: string
  type?: string
  userId?: number
  createTime?: string
  updateTime?: string
  id?: number
  invoiceId?: string
  [property: string]: any
}

export interface CurrentSubscription {
  autoCycle: boolean
  createTime: string
  currency: string
  customerId: string
  cycleCount: number
  endDate: string
  id: number
  priceId: string
  productId: number
  startDate: string
  status: string
  subscriptionAmount: number
  subscriptionId: string
  subscriptionMethod: null
  type: string
  updateTime: string
  userId: number
  [property: string]: any
}

type SubscribePlan = SubscriptionPlan

export type GetInfoSubscriptionResponse = ApiResponse<{
  currentSubscription: CurrentSubscription
  paymentMethod: PaymentMethod
  payments: Payment[]
  subscribePlan: SubscribePlan
  [property: string]: any
}>

export const useCallGetInfoUserSubscription = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetInfoSubscriptionResponse['data'] | null>(
    null,
  )

  const call = useCallback(async (data: GetInfoUserSubscriptionRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<GetInfoSubscriptionResponse>(
        `/subscription/detail`,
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

export type GetListSubscriptionOrderRequest = any

export type GetListSubscriptionOrderResponse = ApiResponse<any[]>

export const useCallGetListSubscriptionOrder = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    GetListSubscriptionOrderResponse['data'] | null
  >(null)

  const call = useCallback(async (data: GetListSubscriptionOrderRequest) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.get<GetListSubscriptionOrderResponse>(
          `/subscription/list`,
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

export type GetListSubscriptionPlanRequest = any

export type GetListSubscriptionPlanItem = SubscribePlan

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
        await studentPlatformApi.get<GetListSubscriptionPlanResponse>(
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

export type CreateSubscriptionRequest = {
  productId: any
}

export type CreateSubscriptionResponse = ApiResponse<{
  subscriptionId: string
  clientSecret: string
}>

export const useCallCreateSubscription = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<CreateSubscriptionResponse['data'] | null>(
    null,
  )

  const call = useCallback(async (data: CreateSubscriptionRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<CreateSubscriptionResponse>(
        `/subscription/create`,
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

export type CancelSubscriptionRequest = {
  id: any
}

export type CancelSubscriptionResponse = ApiResponse<any>

export const useCallCancelSubscription = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<CancelSubscriptionResponse['data'] | null>(
    null,
  )

  const call = useCallback(async (data: CancelSubscriptionRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<CancelSubscriptionResponse>(
        `/subscription/cancel?${objectToUrlParams(data)}`,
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

export type SwitchAutoRenewalRequest = {
  id: any
  autoCycle: boolean
}

export type SwitchAutoRenewalResponse = ApiResponse<any>

export const useCallSwitchAutoRenewal = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<SwitchAutoRenewalResponse['data'] | null>(
    null,
  )

  const call = useCallback(async (data: SwitchAutoRenewalRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<SwitchAutoRenewalResponse>(
        `/subscription/switchCycle?${objectToUrlParams(data)}`,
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

export type CheckSubscriptionPaymentRequest = {
  subscriptionId?: string
}

export type CheckSubscriptionPaymentResponse = ApiResponse<{
  status: string
  subscriptionId: string
}>

export const useCallCheckSubscriptionPayment = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    CheckSubscriptionPaymentResponse['data'] | null
  >(null)

  const call = useCallback(async (data: CheckSubscriptionPaymentRequest) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.get<CheckSubscriptionPaymentResponse>(
          `/subscription/check`,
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

export type CreateSetupIntentRequest = any

export type CreateSetupIntentResponse = ApiResponse<{
  clientSecret: string
}>

export const useCallCreateSetupIntent = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<CreateSetupIntentResponse['data'] | null>(
    null,
  )

  const call = useCallback(async (data?: CreateSetupIntentRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<CreateSetupIntentResponse>(
        `/subscription/createSetupIntent`,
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

export type ChangeSubscriptionPaymentMethodRequest = {
  id: any
  paymentMethodId: any
}

export type ChangeSubscriptionPaymentMethodResponse = ApiResponse<any>

export const useCallChangeSubscriptionPaymentMethod = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ChangeSubscriptionPaymentMethodResponse['data'] | null
  >(null)

  const call = useCallback(
    async (data: ChangeSubscriptionPaymentMethodRequest) => {
      return await callApi(async () => {
        const result =
          await studentPlatformApi.post<ChangeSubscriptionPaymentMethodResponse>(
            `/subscription/changeCard?${objectToUrlParams(data)}`,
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
    },
    [],
  )

  return { call, isLoading, data }
}

export type ChangeSubscriptionRequest = {
  id: any
  productId: any
}

export type ChangeSubscriptionResponse = ApiResponse<{
  clientSecret: string
  customerSessionClientSecret: string
  id: number
  subscriptionId: string
}>

export const useCallChangeSubscription = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ChangeSubscriptionResponse['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ChangeSubscriptionRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ChangeSubscriptionResponse>(
        `/subscription/change?${objectToUrlParams(data)}`,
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

export type GenerateOrderReceiptRequest = {
  userId: any
  subscriptionId: any
  paymentId: any
}

export type GenerateOrderReceiptResponse = ApiResponse<any>

export const useCallGenerateOrderReceipt = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GenerateOrderReceiptResponse['data'] | null>(
    null,
  )

  const call = useCallback(async (data: GenerateOrderReceiptRequest) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<GenerateOrderReceiptResponse>(
        `/subscription/generateReceipt`,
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

export type GetSubscriptionStatusRequest = any

export type GetSubscriptionStatusResponse = ApiResponse<boolean>

export const useCallGetSubscriptionStatus = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    GetSubscriptionStatusResponse['data'] | null
  >(null)

  const call = useCallback(async (data: GetSubscriptionStatusRequest) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.get<GetSubscriptionStatusResponse>(
          `/subscription/status`,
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

export type GetSubscriptionMemberRequest = any

export type GetSubscriptionMemberResponse = ApiResponse<{
  createTime: null
  endDate: null
  id: null
  refSubscriptionId: null
  startDate: null
  status: string
  subscriptionId: null
  totalTime: number | null
  updateTime: null
  usedTime: number | null
  userId: null
  [property: string]: any
}>

export const useCallGetSubscriptionMember = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    GetSubscriptionMemberResponse['data'] | null
  >(null)

  const call = useCallback(async (data: GetSubscriptionMemberRequest) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.get<GetSubscriptionMemberResponse>(
          `/subscription/member`,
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
