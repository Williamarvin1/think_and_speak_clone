import { useState, useCallback } from 'react'
import { studentPlatformApi } from '~/api/api-student-platform'
import { ApiResponse, ListResponsePage } from '../type'
import { callApi } from '../utils'
import { useAppDispatch } from '~/hooks/use-redux'
import { objectToUrlParams, wait } from '~/utils/utils'
import axios from 'axios'

export type getTokenRequest = {
  [k: string]: any
  publicKeyPem?: string
  keyId?: string
}

export type getTokenResponseDataEncrypted = {
  [k: string]: any
  result: {
    encKey: string
    iv: string
    ciphertext: string
  }
  region: string
}

export type getTokenResponseDataDecrypted = {
  [k: string]: any
  accessToken: string
  region: string
}

export type getTokenResponse = ApiResponse<getTokenResponseDataEncrypted>

export const useCallGetToken = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<getTokenResponse['data'] | null>(null)

  const call = useCallback(async (data?: getTokenRequest) => {
    return await callApi(async () => {
      // const result = await axios.get(`/api/speech/token`, {
      //   params: data,
      // })
      const result = await studentPlatformApi.get<getTokenResponse>(
        `/api/chat/getAccessToken`,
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
