import { useCallback, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  useCallGetInfoUserSubscription,
  useCallGetSubscriptionMember,
  useCallGetSubscriptionStatus,
} from '~/api/call/studentPlatform/callSubscriptionApi'
import { useCallGetListSubscriptionPlan } from '~/api/call/adminPlatform/callOrderApi'
import { useCallGetAioPermissions } from '~/api/call/studentPlatform/callAioApi'
import {
  useCallGetUserInfoGuide,
  useCallGetUserSetting,
} from '~/api/call/studentPlatform/callSettingsApi'
import {
  useCallGetUserInfo,
  useCallGetQuestionnaire,
} from '~/api/call/studentPlatform/callUserApi'
import {
  appStudentPlatformActions,
  selectAppStudentPlatform,
} from '~/redux/appStudentPlatform/slice'
import { tourAction } from '~/redux/tour/slice'
import { RoutePatterns, TourKeys } from '~/constant/app'
import { useRollbar } from '@rollbar/react'
import { useRouter } from 'next/router'
import { useLatest } from 'react-use'
import { questions, settings } from '~/pageComponents/questionnaire/constants'

export const useLoadAppData = () => {
  const dispatch = useDispatch()
  const rollbar = useRollbar()
  const router = useRouter()
  const latestRouter = useLatest(router)

  const { call: callGetUserSetting } = useCallGetUserSetting()
  const { call: callGetUserInfoGuide } = useCallGetUserInfoGuide()
  const { call: callGetSubscriptionStatus } = useCallGetSubscriptionStatus()
  const { call: callGetListSubscriptionPlan } = useCallGetListSubscriptionPlan()
  const { call: callGetInfoUserSubscription } = useCallGetInfoUserSubscription()
  const { call: callGetSubscriptionMember } = useCallGetSubscriptionMember()
  const { call: callGetAioPermissions } = useCallGetAioPermissions()
  const { call: callGetUserInfo } = useCallGetUserInfo()
  const { call: callGetQuestionnaire } = useCallGetQuestionnaire()

  const { isBeforeLoadDataProcessDone, isLoadAppDataDone } = useSelector(
    selectAppStudentPlatform,
  )

  const fetchAppData = useCallback(() => {
    dispatch(
      appStudentPlatformActions.setState({
        isLoadingAppData: true,
      }),
    )

    let questionnaireData: any = null
    let settingsData: any = null

    const calls = [
      callGetUserSetting().then((result) => {
        console.log('callGetUserSetting', result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          return
        }
        dispatch(appStudentPlatformActions.updateUserSetting(data))
        settingsData = data
      }),
      callGetUserInfoGuide().then((result) => {
        console.log('callGetUserInfoGuide', result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          return
        }
        const { userGuide } = data
        let userGuideData: any = null
        try {
          userGuideData = JSON.parse(userGuide!)
        } catch (err: any) {
          console.log(`parse userGuide err`, err)
        }
        dispatch(
          appStudentPlatformActions.setState({
            userInfo: {
              ...data,
              userGuide: userGuideData,
            },
          }),
        )
        dispatch(
          tourAction.setState({
            tourProgress: Object.fromEntries(
              Object.values(TourKeys).map((k) => [
                k,
                userGuideData?.[k] ? true : false,
              ]),
            ),
          }),
        )

        rollbar.configure({
          payload: {
            person: {
              id: data.id,
              email: data.email,
              username: [data.firstname, data.lastname]
                .filter((v) => v)
                .join(' '),
            },
          },
        })
      }),
      callGetSubscriptionStatus(null).then((result) => {
        console.log('callGetSubscriptionStatus', result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          return
        }
        dispatch(
          appStudentPlatformActions.setState({ subscriptionStatus: !!data }),
        )
      }),
      callGetListSubscriptionPlan(null).then((result) => {
        console.log('callGetListSubscriptionPlan', result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          return
        }
        dispatch(
          appStudentPlatformActions.setState({ subscriptionPlans: data }),
        )
      }),
      callGetInfoUserSubscription(null).then((result) => {
        console.log('callGetInfoUserSubscription', result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          return
        }
        dispatch(
          appStudentPlatformActions.setState({ subscriptionDetail: data }),
        )
      }),
      // get subscription plan usage
      callGetSubscriptionMember(null).then((result) => {
        console.log('callGetSubscriptionMember', result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          return
        }
        dispatch(
          appStudentPlatformActions.setState({
            subscriptionPlanUsage: {
              used: data.usedTime,
              total: data.totalTime,
            },
          }),
        )
      }),
      callGetAioPermissions(null).then((result) => {
        console.log('callGetAioPermissions', result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          return
        }
        dispatch(appStudentPlatformActions.setState({ aioPermissions: data }))
      }),
      callGetUserInfo().then((result) => {
        console.log('callGetUserInfo', result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          return
        }
        dispatch(
          appStudentPlatformActions.setState({
            userPoints: {
              earnPoints: data.earnPoints,
              pointsLeft: data.pointsLeft,
            },
            userInfoFull: data,
          }),
        )
      }),
      callGetQuestionnaire().then((result) => {
        console.log('callGetQuestionnaire', result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          return
        }
        questionnaireData = data
        dispatch(appStudentPlatformActions.updateQuestionnaire(data))
      }),
      // fetch any other app data
    ]

    Promise.allSettled(calls).finally(() => {
      const isQuestionnaireDone = questions.every(
        (question) => !!questionnaireData?.[question.dataKey],
      )
      const isSettingsDone = settings.every(
        (setting) => !!settingsData?.[setting.dataKey],
      )
      if (!isQuestionnaireDone || !isSettingsDone) {
        const router = latestRouter.current
        if (!router.pathname.startsWith(RoutePatterns.Questionnaire)) {
          dispatch(
            appStudentPlatformActions.setState({
              pathBeforeQuestionnaire: router.asPath,
            }),
          )
          router.replace(RoutePatterns.Questionnaire).then(() => {
            dispatch(
              appStudentPlatformActions.setState({
                isLoadingAppData: false,
                isLoadAppDataDone: true,
              }),
            )
          })
          return
        }
      }

      dispatch(
        appStudentPlatformActions.setState({
          isLoadingAppData: false,
          isLoadAppDataDone: true,
        }),
      )
    })
  }, [
    callGetUserSetting,
    callGetUserInfoGuide,
    callGetSubscriptionStatus,
    callGetListSubscriptionPlan,
    callGetInfoUserSubscription,
    callGetSubscriptionMember,
    callGetAioPermissions,
    callGetUserInfo,
    callGetQuestionnaire,
    rollbar,
    dispatch,
    latestRouter,
  ])

  useEffect(() => {
    if (isBeforeLoadDataProcessDone && !isLoadAppDataDone) {
      fetchAppData()
    }
  }, [fetchAppData, isBeforeLoadDataProcessDone, isLoadAppDataDone])
}
