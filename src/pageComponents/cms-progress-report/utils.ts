import { useCallback, useEffect, useRef } from 'react'
import router, { useRouter } from 'next/router'
import { differenceInSeconds } from 'date-fns'
import {
  ApiRequestUserBehaviorRecordClick,
  ApiRequestUserBehaviorRecordDuration,
  useCallUserBehaviorRecordClick,
  useCallUserBehaviorRecordDuration,
} from '~/api/call/studentPlatform/callDashboardApi'
import { moduleTrackingDefnForAdmin } from '~/constant/app'
import { useLatest } from 'react-use'

export const useProgressReportClassReviewTracking = ({
  isEnabled = true,
  schoolId = null,
  classId = null,
  startTime = null,
  endTime = null,
  isFetchingData = false,
} = {}) => {
  const latestSchoolIdRef = useLatest(schoolId)
  const latestClassIdRef = useLatest(classId)
  const latestStartTimeRef = useLatest(startTime)
  const latestEndTimeRef = useLatest(endTime)

  const { call: callUserBehaviorRecordClick } = useCallUserBehaviorRecordClick()

  useEffect(() => {
    if (!isEnabled) {
      return
    }
    if (!isFetchingData) {
      return
    }

    const schoolId = latestSchoolIdRef.current
    const classId = latestClassIdRef.current
    const startTime = latestStartTimeRef.current
    const endTime = latestEndTimeRef.current
    // console.log(
    //   `[School/ClassProgress@${JSON.stringify({ schoolId, classId })}] send review tracking`,
    // )

    const fetch = async () => {
      try {
        const reqData: ApiRequestUserBehaviorRecordClick = {
          menuName: moduleTrackingDefnForAdmin.AdminProgressReport.key,
          menuUrl: router.asPath,
          schoolId: schoolId,
          classId: classId,
          startTime: startTime,
          endTime: endTime,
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
  }, [
    isFetchingData,
    isEnabled,
    callUserBehaviorRecordClick,
    latestSchoolIdRef,
    latestClassIdRef,
    latestStartTimeRef,
    latestEndTimeRef,
  ])
}

export const useProgressReportClassStayTracking = ({
  isEnabled = true,
  schoolId = null,
  classId = null,
  startTime = null,
  endTime = null,
  isFetchingData = false,
} = {}) => {
  const router = useRouter()

  const lastSchoolIdRef = useRef<number | null>(null)
  const lastClassIdRef = useRef<number | null>(null)
  const lastStartTimeRef = useRef<string | null>(null)
  const lastEndTimeRef = useRef<string | null>(null)
  const stayTrackingStartTimeRef = useRef<Date | null>(null)

  const { call: callUserBehaviorRecordDuration } =
    useCallUserBehaviorRecordDuration()

  const fetch = useCallback(
    async ({
      schoolId,
      classId,
      startTime,
      endTime,
      stayDuration,
    }: {
      schoolId: number | null
      classId: number | null
      startTime: string | null
      endTime: string | null
      stayDuration: number
    }) => {
      try {
        const reqData: ApiRequestUserBehaviorRecordDuration = {
          menuName: moduleTrackingDefnForAdmin.AdminProgressReport.key,
          menuUrl: router.asPath,
          stayDuration,
          schoolId,
          classId,
          startTime,
          endTime,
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
    [callUserBehaviorRecordDuration],
  )

  useEffect(() => {
    if (!isEnabled) {
      return
    }
    if ((!startTime && !endTime) || !isFetchingData) {
      return
    }

    const lastSchoolId = lastSchoolIdRef.current
    const lastClassId = lastClassIdRef.current
    const lastStartTime = lastStartTimeRef.current
    const lastEndTime = lastEndTimeRef.current
    if (lastStartTime || lastEndTime) {
      const stayTrackingStartTime = stayTrackingStartTimeRef.current
      if (stayTrackingStartTime) {
        const stayTrackingEndTime = new Date()
        const stayTrackingDurationSec = differenceInSeconds(
          stayTrackingEndTime,
          stayTrackingStartTime,
        )
        // console.log(
        //   `[School/ClassProgress@Change: ${JSON.stringify({
        //     lastSchoolId,
        //     lastClassId,
        //     lastStartTime,
        //     lastEndTime,
        //   })}] send stay tracking duration: ${stayTrackingDurationSec}s`,
        // )
        if (stayTrackingDurationSec > 0) {
          fetch({
            schoolId: lastSchoolId,
            classId: lastClassId,
            startTime: lastStartTime,
            endTime: lastEndTime,
            stayDuration: stayTrackingDurationSec,
          })
          stayTrackingStartTimeRef.current = null
        }
      }
    }

    lastSchoolIdRef.current = schoolId
    lastClassIdRef.current = classId
    lastStartTimeRef.current = startTime
    lastEndTimeRef.current = endTime
    stayTrackingStartTimeRef.current = new Date()
    // console.log(
    //   `[School/ClassProgress@Query: ${JSON.stringify({
    //     schoolId,
    //     classId,
    //     startTime,
    //     endTime,
    //   })}] record stay tracking start at ${stayTrackingStartTimeRef.current}`,
    // )
  }, [isEnabled, schoolId, classId, isFetchingData, startTime, endTime, fetch])

  useEffect(() => {
    return () => {
      if (!isEnabled) {
        return
      }
      const lastSchoolId = lastSchoolIdRef.current
      const lastClassId = lastClassIdRef.current
      const lastStartTime = lastStartTimeRef.current
      const lastEndTime = lastEndTimeRef.current
      if (!lastStartTime && !lastEndTime) {
        return
      }
      const stayTrackingStartTime = stayTrackingStartTimeRef.current
      if (!stayTrackingStartTime) {
        return
      }
      const stayTrackingEndTime = new Date()
      const stayTrackingDurationSec = differenceInSeconds(
        stayTrackingEndTime,
        stayTrackingStartTime,
      )
      // console.log(
      //   `[School/ClassProgress@Exit: ${JSON.stringify({
      //     lastSchoolId,
      //     lastClassId,
      //     lastStartTime,
      //     lastEndTime,
      //   })}] send stay tracking duration: ${stayTrackingDurationSec}s`,
      // )
      if (stayTrackingDurationSec > 0) {
        fetch({
          schoolId: lastSchoolId,
          classId: lastClassId,
          startTime: lastStartTime,
          endTime: lastEndTime,
          stayDuration: stayTrackingDurationSec,
        })
        stayTrackingStartTimeRef.current = null
      }
    }
  }, [isEnabled, fetch])

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!isEnabled) {
        return
      }
      const schoolId = lastSchoolIdRef.current
      const classId = lastClassIdRef.current
      const startTime = lastStartTimeRef.current
      const endTime = lastEndTimeRef.current
      if (!startTime && !endTime) {
        return
      }

      if (document.visibilityState === 'visible') {
        stayTrackingStartTimeRef.current = new Date()
        // console.log(
        //   `[School/ClassProgress@Visible: ${JSON.stringify({
        //     schoolId,
        //     classId,
        //     startTime,
        //     endTime,
        //   })}] record stay tracking start at ${stayTrackingStartTimeRef.current}`,
        // )
        return
      }
      if (document.visibilityState === 'hidden') {
        const stayTrackingStartTime = stayTrackingStartTimeRef.current
        if (!stayTrackingStartTime) {
          return
        }
        const stayTrackingEndTime = new Date()
        const stayTrackingDurationSec = differenceInSeconds(
          stayTrackingEndTime,
          stayTrackingStartTime,
        )
        // console.log(
        //   `[School/ClassProgress@Hidden: ${JSON.stringify({
        //     schoolId,
        //     classId,
        //     startTime,
        //     endTime,
        //   })}] send stay tracking duration: ${stayTrackingDurationSec}s`,
        // )
        if (stayTrackingDurationSec > 0) {
          fetch({
            schoolId,
            classId,
            startTime,
            endTime,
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
  }, [
    isEnabled,
    lastSchoolIdRef,
    lastClassIdRef,
    lastStartTimeRef,
    lastEndTimeRef,
    fetch,
  ])
}

export const useProgressReportStudentReviewTracking = ({
  isEnabled = true,
  studentId = null,
  startTime = null,
  endTime = null,
  isFetchingData = false,
} = {}) => {
  const latestStudentId = useLatest(studentId)
  const latestStartTimeRef = useLatest(startTime)
  const latestEndTimeRef = useLatest(endTime)

  const { call: callUserBehaviorRecordClick } = useCallUserBehaviorRecordClick()

  useEffect(() => {
    if (!isEnabled) {
      return
    }
    if (!isFetchingData) {
      return
    }

    const studentId = latestStudentId.current
    const startTime = latestStartTimeRef.current
    const endTime = latestEndTimeRef.current
    // console.log(`[Student@${studentId}] send progress review tracking:`)

    const fetch = async () => {
      try {
        const reqData: ApiRequestUserBehaviorRecordClick = {
          menuName: moduleTrackingDefnForAdmin.AdminProgressReport.key,
          menuUrl: router.asPath,
          studentId,
          startTime: startTime,
          endTime: endTime,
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
  }, [
    isFetchingData,
    isEnabled,
    callUserBehaviorRecordClick,
    latestStudentId,
    latestStartTimeRef,
    latestEndTimeRef,
  ])
}

export const useProgressReportStudentStayTracking = ({
  isEnabled = true,
  studentId = null,
  startTime = null,
  endTime = null,
  isFetchingData = false,
} = {}) => {
  const router = useRouter()

  const lastStudentIdRef = useRef<number | null>(null)
  const lastStartTimeRef = useRef<string | null>(null)
  const lastEndTimeRef = useRef<string | null>(null)
  const stayTrackingStartTimeRef = useRef<Date | null>(null)

  const { call: callUserBehaviorRecordDuration } =
    useCallUserBehaviorRecordDuration()

  const fetch = useCallback(
    async ({
      studentId,
      startTime,
      endTime,
      stayDuration,
    }: {
      studentId: number | null
      startTime: string | null
      endTime: string | null
      stayDuration: number
    }) => {
      try {
        const reqData: ApiRequestUserBehaviorRecordDuration = {
          menuName: moduleTrackingDefnForAdmin.AdminProgressReport.key,
          menuUrl: router.asPath,
          stayDuration,
          studentId,
          startTime,
          endTime,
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
    [callUserBehaviorRecordDuration],
  )

  useEffect(() => {
    if (!isEnabled) {
      return
    }
    if ((!startTime && !endTime) || !isFetchingData) {
      return
    }

    const lastStudentId = lastStudentIdRef.current
    const lastStartTime = lastStartTimeRef.current
    const lastEndTime = lastEndTimeRef.current
    if (lastStartTime || lastEndTime) {
      const stayTrackingStartTime = stayTrackingStartTimeRef.current
      if (stayTrackingStartTime) {
        const stayTrackingEndTime = new Date()
        const stayTrackingDurationSec = differenceInSeconds(
          stayTrackingEndTime,
          stayTrackingStartTime,
        )
        // console.log(
        //   `[StudentProgress@Change: ${JSON.stringify({
        //     lastStudentId,
        //     lastStartTime,
        //     lastEndTime,
        //   })}] send stay tracking duration: ${stayTrackingDurationSec}s`,
        // )
        if (stayTrackingDurationSec > 0) {
          fetch({
            studentId: lastStudentId,
            startTime: lastStartTime,
            endTime: lastEndTime,
            stayDuration: stayTrackingDurationSec,
          })
          stayTrackingStartTimeRef.current = null
        }
      }
    }

    lastStudentIdRef.current = studentId
    lastStartTimeRef.current = startTime
    lastEndTimeRef.current = endTime
    stayTrackingStartTimeRef.current = new Date()
    // console.log(
    //   `[Student@Query: ${JSON.stringify({
    //     studentId,
    //     startTime,
    //     endTime,
    //   })}] record stay tracking start at ${stayTrackingStartTimeRef.current}`,
    // )
  }, [isEnabled, studentId, isFetchingData, startTime, endTime, fetch])

  useEffect(() => {
    return () => {
      if (!isEnabled) {
        return
      }
      const lastStudentId = lastStudentIdRef.current
      const lastStartTime = lastStartTimeRef.current
      const lastEndTime = lastEndTimeRef.current
      if (!lastStudentId && !lastStartTime && !lastEndTime) {
        return
      }
      const stayTrackingStartTime = stayTrackingStartTimeRef.current
      if (!stayTrackingStartTime) {
        return
      }
      const stayTrackingEndTime = new Date()
      const stayTrackingDurationSec = differenceInSeconds(
        stayTrackingEndTime,
        stayTrackingStartTime,
      )
      // console.log(
      //   `[StudentProgress@Exit: ${JSON.stringify({
      //     lastStudentId,
      //     lastStartTime,
      //     lastEndTime,
      //   })}] send stay tracking duration: ${stayTrackingDurationSec}s`,
      // )
      if (stayTrackingDurationSec > 0) {
        fetch({
          studentId: lastStudentId,
          startTime: lastStartTime,
          endTime: lastEndTime,
          stayDuration: stayTrackingDurationSec,
        })
        stayTrackingStartTimeRef.current = null
      }
    }
  }, [isEnabled, fetch])

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!isEnabled) {
        return
      }
      const studentId = lastStudentIdRef.current
      const startTime = lastStartTimeRef.current
      const endTime = lastEndTimeRef.current
      if (!startTime && !endTime) {
        return
      }

      if (document.visibilityState === 'visible') {
        stayTrackingStartTimeRef.current = new Date()
        // console.log(
        //   `[StudentProgress@Visible: ${JSON.stringify({
        //     studentId,
        //     startTime,
        //     endTime,
        //   })}] record stay tracking start at ${stayTrackingStartTimeRef.current}`,
        // )
        return
      }
      if (document.visibilityState === 'hidden') {
        const stayTrackingStartTime = stayTrackingStartTimeRef.current
        if (!stayTrackingStartTime) {
          return
        }
        const stayTrackingEndTime = new Date()
        const stayTrackingDurationSec = differenceInSeconds(
          stayTrackingEndTime,
          stayTrackingStartTime,
        )
        // console.log(
        //   `[StudentProgress@Hidden: ${JSON.stringify({
        //     studentId,
        //     startTime,
        //     endTime,
        //   })}] send stay tracking duration: ${stayTrackingDurationSec}s`,
        // )
        if (stayTrackingDurationSec > 0) {
          fetch({
            studentId,
            startTime,
            endTime,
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
  }, [isEnabled, lastStudentIdRef, lastStartTimeRef, lastEndTimeRef, fetch])
}
