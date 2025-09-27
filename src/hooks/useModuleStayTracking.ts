import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useRouter } from 'next/router'
import { moduleTrackingDefn } from '~/constant/app'
import { differenceInSeconds } from 'date-fns'
import {
  ApiRequestUserBehaviorRecordDuration,
  useCallUserBehaviorRecordDuration,
} from '~/api/call/studentPlatform/callDashboardApi'

export const useModuleStayTracking = ({ isEnabled = true } = {}) => {
  const router = useRouter()
  const currentPathname = router.pathname
  const lastPathnameRef = useRef('')

  const currentModule = useMemo(() => {
    return Object.values(moduleTrackingDefn).find((v) => {
      // if ('routes' in v) {
      //   return v.routes?.includes(currentPathname)
      // }
      if ('routePrefixes' in v) {
        return v.routePrefixes?.some((routePrefix) => {
          return currentPathname.startsWith(routePrefix)
        })
      }
    })
  }, [currentPathname])
  const lastModuleRef = useRef<typeof currentModule | null>(null)

  const stayTrackingStartTimeRef = useRef<Date | null>(null)

  const { call: callUserBehaviorRecordDuration } =
    useCallUserBehaviorRecordDuration()

  const fetch = useCallback(
    async ({
      module,
      stayDuration,
    }: {
      module: typeof currentModule
      stayDuration: number
    }) => {
      try {
        if (!module) {
          return
        }
        const reqData: ApiRequestUserBehaviorRecordDuration = {
          menuName: module.key,
          menuUrl: router.asPath,
          stayDuration,
        }
        const result = await callUserBehaviorRecordDuration(reqData)
        console.log(`callUserBehaviorRecordDuration`, reqData, result)
        const { statusCode, error, data } = result ?? {}
        if (statusCode !== 200) {
          throw new Error(error?.message || `Request failed`)
        }
      } catch (err: any) {
        console.log(`callUserBehaviorRecordDuration err`, err)
      }
    },
    [callUserBehaviorRecordDuration, router],
  )

  useEffect(() => {
    if (!isEnabled) {
      return
    }
    const isTrackingModule = !!currentModule
    const isEnterSameModule =
      lastModuleRef.current?.key &&
      currentModule?.key == lastModuleRef.current?.key
    const isEnterSamePage =
      lastPathnameRef.current && lastPathnameRef.current === currentPathname
    if (!isTrackingModule) {
      return
    }
    if (isEnterSameModule && isEnterSamePage) {
      return
    }
    const stayTrackingStartTime = stayTrackingStartTimeRef.current
    if (stayTrackingStartTime) {
      const stayTrackingEndTime = new Date()
      const stayTrackingDurationSec = differenceInSeconds(
        stayTrackingEndTime,
        stayTrackingStartTime,
      )
      // console.log(
      //   `[Module@change: ${currentModule?.key}] send stay tracking duration: ${stayTrackingDurationSec}s`,
      // )
      if (stayTrackingDurationSec > 0) {
        fetch({
          module: currentModule,
          stayDuration: stayTrackingDurationSec,
        })
        stayTrackingStartTimeRef.current = null
      }
    }

    lastModuleRef.current = currentModule
    lastPathnameRef.current = currentPathname
    stayTrackingStartTimeRef.current = new Date()
    // console.log(
    //   `[Module@mount: ${currentModule?.key}] record stay tracking start at ${stayTrackingStartTimeRef.current}`,
    // )
  }, [isEnabled, lastPathnameRef, currentModule, currentPathname, fetch])

  useEffect(() => {
    return () => {
      const lastModule = lastModuleRef.current
      const currentModule = lastModule
      const isTrackingModule = !!currentModule
      const stayTrackingStartTime = stayTrackingStartTimeRef.current
      if (!isTrackingModule) {
        return
      }
      if (!stayTrackingStartTime) {
        return
      }
      const stayTrackingEndTime = new Date()
      const stayTrackingDurationSec = differenceInSeconds(
        stayTrackingEndTime,
        stayTrackingStartTime,
      )
      // console.log(
      //   `[Module@unmount: ${currentModule?.key}] send stay tracking duration: ${stayTrackingDurationSec}s`,
      // )
      if (stayTrackingDurationSec > 0) {
        fetch({
          module: currentModule,
          stayDuration: stayTrackingDurationSec,
        })
        stayTrackingStartTimeRef.current = null
      }
    }
  }, [lastModuleRef, fetch])

  useEffect(() => {
    const handleVisibilityChange = () => {
      const isTrackingModule = !!currentModule

      if (document.visibilityState === 'visible') {
        if (!isEnabled) {
          return
        }
        if (!isTrackingModule) {
          return
        }
        stayTrackingStartTimeRef.current = new Date()
        // console.log(
        //   `[Window@visible: ${currentModule?.key}] record stay tracking start at ${stayTrackingStartTimeRef.current}`,
        // )
        return
      }
      if (document.visibilityState === 'hidden') {
        const stayTrackingStartTime = stayTrackingStartTimeRef.current
        if (!isEnabled) {
          return
        }
        if (!isTrackingModule) {
          return
        }
        if (!stayTrackingStartTime) {
          return
        }
        const stayTrackingEndTime = new Date()
        const stayTrackingDurationSec = differenceInSeconds(
          stayTrackingEndTime,
          stayTrackingStartTime,
        )
        // console.log(
        //   `[Window@hidden: ${currentModule?.key}] send stay tracking duration: ${stayTrackingDurationSec}s`,
        // )
        if (stayTrackingDurationSec > 0) {
          fetch({
            module: currentModule,
            stayDuration: stayTrackingDurationSec,
          })
          stayTrackingStartTimeRef.current = null
        }
        return
      }
    }

    window.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [currentModule, isEnabled, fetch])
}
