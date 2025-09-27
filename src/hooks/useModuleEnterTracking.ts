import { useEffect, useRef } from 'react'
import { useRouter } from 'next/router'
import { moduleTrackingDefn } from '~/constant/app'
import {
  ApiRequestUserBehaviorRecordClick,
  useCallUserBehaviorRecordClick,
} from '~/api/call/studentPlatform/callDashboardApi'

export const useModuleEnterTracking = ({ isEnabled = true } = {}) => {
  const router = useRouter()
  const latestPathname = useRef('')

  const { call: callUserBehaviorRecordClick } = useCallUserBehaviorRecordClick()

  useEffect(() => {
    if (!isEnabled) {
      return
    }
    if (!router.isReady) {
      return
    }
    const { pathname } = router
    const moduleTrackingItem = Object.values(moduleTrackingDefn).find((v) => {
      // if ('routes' in v) {
      //   return v.routes?.includes(pathname)
      // }
      if ('routePrefixes' in v) {
        return v.routePrefixes?.some((routePrefix) => {
          return pathname.startsWith(routePrefix)
        })
      }
    })
    const isTrackingModule = !!moduleTrackingItem
    const isEnterSamePage =
      latestPathname.current && latestPathname.current === pathname
    if (!isTrackingModule) {
      return
    }
    if (isEnterSamePage) {
      return
    }
    latestPathname.current = pathname
    // console.log(`[Module@${moduleTrackingItem.key}] send enter tracking`)

    const fetch = async () => {
      try {
        const reqData: ApiRequestUserBehaviorRecordClick = {
          menuName: moduleTrackingItem.key,
          menuUrl: router.asPath,
        }
        const result = await callUserBehaviorRecordClick(reqData)
        console.log(`callUserBehaviorRecordClick`, reqData, result)
        const { statusCode, error, data } = result ?? {}
        if (statusCode !== 200) {
          throw new Error(error?.message || `Request failed`)
        }
      } catch (err: any) {
        console.log(`callUserBehaviorRecordClick err`, err)
      }
    }

    fetch()
  }, [router, latestPathname, isEnabled, callUserBehaviorRecordClick])
}
