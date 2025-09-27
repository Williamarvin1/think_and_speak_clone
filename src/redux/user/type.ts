import { AccountInfo, AuthenticationResult } from '@azure/msal-browser'
import { tokenExchangeResponse } from '~/api/call/aaiGraph/callTokenExchangeApi'
import { Role } from '~/constant/user'

export interface TokenExchange extends tokenExchangeResponse {
  expiryDate: Date
}

export interface UserState {
  [k: string]: any
  /// user object from the server
  userDetails: any | null
  microsoftUser: AccountInfo | null
  token: AuthenticationResult | null
  tokenExchange: TokenExchange | null
  userType: number | null
  tokenSpeakExercise: string | null | undefined
  loginParamsSpeakExercise: {
    email?: string | null | undefined
    createdAt?: string | null | undefined
    firstName?: string | null | undefined
    lastName?: string | null | undefined
  } | null
  tokenStudentPlatform: string | null | undefined
  isPreviewingStudent: boolean
  userInfo: UserInfo | null
  tokenAdminPlatform: string | null | undefined
}

export interface userDetailsType {
  email: string
  firstName: string
  lastName: string
  fullName: string
  company: string
}

export interface UserInfo {
  email?: string
  firstName?: string
  lastName?: string
  role?: Role
  roles?: Role[]
}
