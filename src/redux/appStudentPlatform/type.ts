import { GetInfoSubscriptionResponse } from '~/api/call/studentPlatform/callSubscriptionApi'
import { SubscriptionPlan } from '../cmsOrder/type'
import { Role } from '~/constant/user'
import { ApiResponseGetQuestionnaire } from '~/api/call/studentPlatform/callUserApi'
import { ApiResponseGetUserInfo } from '~/api/call/studentPlatform/callUserApi'
import { ApiResponseGetListVoice } from '~/api/call/studentPlatform/callCommonApi'

export interface AppStudentPlatformState {
  isSiderCollapsed: boolean
  isPreviewing: boolean
  isBeforeLoadDataProcessDone: boolean
  isLoadingAppData: boolean
  isLoadAppDataDone: boolean
  userInfo: UserInfo | null
  userPreference: UserPreference | null
  userSetting: UserSetting | null
  userPoints: {
    [k: string]: any
    earnPoints?: number
    pointsLeft?: number
  } | null
  subscriptionStatus: boolean | null
  subscriptionPlanUsage: {
    [k: string]: any
    used: number | null
    total: number | null
  }
  subscriptionPlans: SubscriptionPlan[]
  subscriptionDetail: GetInfoSubscriptionResponse['data'] | null
  planUsageDialog: {
    [k: string]: any
    open: boolean
  }
  aioPermissions: AioPermission[] | null
  subscriptionDialog: {
    [k: string]: any
    show: boolean
  }
  questionnaire: ApiResponseGetQuestionnaire['data'] | null
  pathBeforeQuestionnaire: string | null
  userInfoFull: ApiResponseGetUserInfo['data'] | null
  userSettingsListVoice: ApiResponseGetListVoice['data'] | null
  [k: string]: any
}

export interface UserInfo {
  [k: string]: any
  avatarUrl: null
  email: string
  firstname: string
  id: number
  lastname: string
  locale: string
  speed: string
  userGuide: string | null
  role: Role
  roles: Role[]
}

export interface UserSetting {
  [k: string]: any
  locale?: string
  voiceSpeed?: number
}

export interface UserPreference {
  [k: string]: any
}

export interface AioPermission {
  action?: string
  authority?: string
  module?: string
  permissionId?: number
  [property: string]: any
}
