import { useCallback, useState } from 'react'
import { SpeakExerciseApi } from '~/api/api-speak-exercise'
import { ApiResponse } from '../type'
import { callApi } from '../utils'
import { useAppDispatch } from '~/hooks/use-redux'
import { userAction } from '~/redux/user/userSlice'
import { PrimaryApi } from '~/api/api'

export type loginThinkificRespData = string

export type loginThinkificResponse = ApiResponse<loginThinkificRespData>

export type loginThinkificRequest = {
  email: string
  createdAt: string
  firstName: string
  lastName: string
}

export const useCallLoginThinkific = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<loginThinkificResponse | null>(null)
  const dispatch = useAppDispatch()

  const callLoginThinkific = useCallback(
    async (data: loginThinkificRequest) =>
      await callApi(
        async () => {
          const result = await SpeakExerciseApi.post<loginThinkificResponse>(
            `/user/loginThinkific`,
            {
              config: {
                headers: {
                  authorization: false,
                },
              },
              type: 'application/json',
              body: data,
            },
          )

          // const result = await SpeakExerciseApi.post<loginThinkificResponse>(
          //   `/user/loginThinkific`,
          //   {
          //     config: {
          //       headers: {
          //         authorization: false,
          //       },
          //     },
          //     type: 'application/json',
          //     body: {
          //       email: 'kun.huang@asiaalliedgroup.com',
          //       // email: 'kah.yang@asiaalliedgroup.com',
          //       createdAt: '2024-12-12T03:27:51',
          //       firstName: 'kun',
          //       lastName: 'huang',
          //     },
          //   },
          // )
          // const result = await new Promise((resolve) => {
          //   setTimeout(() => {
          //     resolve({
          //       data: 'asd',
          //       statusCode: 200,
          //     })
          //   }, 1000)
          // })

          if (result?.data !== null) {
            dispatch(userAction.setSpeakExerciseToken(result?.data!))
            dispatch(userAction.setSpeakExerciseLoginParams(data))
          }

          setData(result)
          return result
        },
        setIsLoading,
        (err) => {
          // console.log('callLoginThinkific err', err)
          return true
        },
      ),

    [],
  )
  return { callLoginThinkific, isLoading, data }
}
