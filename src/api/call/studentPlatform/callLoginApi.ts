import { useState, useCallback } from 'react'
import { studentPlatformApi } from '~/api/api-student-platform'
import { ApiResponse } from '../type'
import { callApi } from '../utils'
import { useAppDispatch } from '~/hooks/use-redux'
import { userAction } from '~/redux/user/userSlice'
import { wait } from '~/utils/utils'
import { Role } from '~/constant/user'
import {
  isAccountAdmin,
  isAccountSchool,
  isAccountTeacher,
} from '~/pageComponents/user/utils'

export type LoginRequest = {
  email: string
  password: string
}

export type LoginResponse = ApiResponse<{
  token: string
  role: Role
  availableRoles: Role[]
  firstName: string
  userId: number
  schoolId: number | null
}>

export const useCallLogin = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<LoginResponse | null>(null)
  const dispatch = useAppDispatch()

  const callLogin = useCallback(
    async (data: LoginRequest) =>
      await callApi(async () => {
        const result = await studentPlatformApi.post<LoginResponse>(
          `/user/login`,
          {
            config: {
              headers: {
                authorization: false,
              },
            },
            body: data,
          },
        )

        // await wait(1500)
        // const result = {
        //   statusCode: 200,
        //   data: {
        //     token: 'asd',
        //     role: 'common_user',
        //   },
        //   error: null,
        // }

        if (result?.data) {
          const { token, availableRoles: roles, ...userInfo } = result.data
          dispatch(
            userAction.setUserInfo({
              ...userInfo,
              roles,
            }),
          )
          // if ([Role.Thinkific, Role.Common].includes(userInfo.role as any)) {
          //   dispatch(userAction.setStudentPlatformToken(token))
          // } else if (
          //   [Role.Admin, Role.School, Role.Teacher].includes(
          //     userInfo.role as any,
          //   )
          // ) {
          //   dispatch(userAction.setAdminPlatformToken(token))
          // }
          dispatch(userAction.setStudentPlatformToken(token))
          // const roles = Array.isArray(userInfo.role)
          //   ? userInfo.role
          //   : [userInfo.role]
          roles?.some((role) => {
            if (
              isAccountTeacher({ role }) ||
              isAccountSchool({ role }) ||
              isAccountAdmin({ role })
            ) {
              dispatch(userAction.setAdminPlatformToken(token))
              return true
            }
            return false
          })
        }

        setData(result)
        return result
      }, setIsLoading),
    [],
  )
  return { callLogin, isLoading, data }
}

export type VerifyEmailRequest = {
  email: string
  'g-recaptcha-response'?: string
}

export type VerifyEmailResponse = ApiResponse<any>

export const useCallVerifyEmail = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<VerifyEmailResponse | null>(null)

  const callVerifyEmail = useCallback(
    async (data: VerifyEmailRequest) =>
      await callApi(async () => {
        const result = await studentPlatformApi.get<VerifyEmailResponse>(
          `/user/emailCode`,
          {
            param: data,
          },
        )

        setData(result)
        return result
      }, setIsLoading),
    [],
  )
  return { callVerifyEmail, isLoading, data }
}

export type RegisterRequest = {
  email: string
  code: string
  password: string
  utm: {
    source: string
    medium: string
    campaign: string
  }
  schoolId: number | null
  schoolClassId: number | null
}

export type RegisterResponse = ApiResponse<string>

export const useCallRegister = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<RegisterResponse | null>(null)

  const callRegister = useCallback(
    async (data: RegisterRequest) =>
      await callApi(async () => {
        const result = await studentPlatformApi.post<RegisterResponse>(
          `/user/register`,
          {
            config: {
              headers: {
                authorization: false,
              },
            },
            body: data,
          },
        )

        setData(result)
        return result
      }, setIsLoading),
    [],
  )
  return { callRegister, isLoading, data }
}
