import { ReactNode } from 'react'
import { School } from '../cmsUser/type'
import { SubscriptionPlan } from '../cmsOrder/type'
import { RouteType } from '~/constant/app'
import { RouteKeys } from '~/constant/appCms'
import { UserInfo } from '../appStudentPlatform/type'

export interface AppCmsState {
  [k: string]: any
  routeBaseUrl: string
  routes: Route[]
  isSiderCollapsed: boolean
  isBeforeLoadDataProcessDone: boolean
  userInfo: UserInfo | null
  schoolList: School[] | null
  subscriptionPlanList: SubscriptionPlan[] | null
}

export type Route = {
  index?: boolean
  hidden?: boolean
  key: RouteKeys
  label: string
  icon?: ReactNode | null
  pathname: string
  children?: Route[] | null
  type?: RouteType
}
