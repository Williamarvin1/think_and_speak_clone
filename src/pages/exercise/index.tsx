import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import styles from './index.module.scss'
import useBreakpoints from '~/hooks/useBreakpoints'
import ChatBox from '~/pageComponents/chat/ChatBox'
import { useTheme } from 'antd-style'
import { useRouter } from 'next/router'
import { useDispatch } from 'react-redux'
import { useCallAuthenticateUser } from '~/api/call/speakExercise/callUserAuthenticateApi'
import {
  useCallGetUser,
  SeeChangeUserType,
} from '~/api/call/speakExercise/callGetUserApi'
import { useCallGetUserCourseEnrollment } from '~/api/call/speakExercise/callGetUserCourseEnrollmentApi'
import { useCallGetRefreshToken } from '~/api/call/speakExercise/callGetRefreshTokenApi'
import { useCallGetLessonContent } from '~/api/call/speakExercise/callSpeakExerciseApi'
import { useCallLoginThinkific } from '~/api/call/speakExercise/callLoginThinkific'
import { message } from 'antd'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { useRollbar } from '@rollbar/react'
import { useModuleEnterTracking } from '~/hooks/useModuleEnterTrackingThinkific'
import { useModuleStayTracking } from '~/hooks/useModuleStayTrackingThinkific'

const Chat = () => {
  const router = useRouter()
  const dispatch = useDispatch()
  const rollbar = useRollbar()

  // const theme = useTheme()

  const breakpoints = useBreakpoints()
  const styleViewport = breakpoints.isMobile
    ? 'mobile'
    : breakpoints.isTablet
      ? 'tablet'
      : ''

  const { callAuthenticateUser } = useCallAuthenticateUser()
  const { callGetUser } = useCallGetUser()
  const { callGetUserCourseEnrollment } = useCallGetUserCourseEnrollment()
  const { callGetRefreshToken } = useCallGetRefreshToken()
  const { callGetLessonContent, isLoading: isLoadingGetLessonContent } =
    useCallGetLessonContent()
  const { callLoginThinkific, isLoading: isLoadingLoginThinkific } =
    useCallLoginThinkific()

  const [statusCode, setStatusCode] = useState<number>(-1)
  const [hasAuth, setHasAuth] = useState(false)
  const { email, date_created, courseId, createdAt, firstName, lastName } =
    router.query

  useModuleEnterTracking({ isEnabled: 200 === statusCode })
  useModuleStayTracking({ isEnabled: 200 === statusCode })

  // useEffect(() => {
  //   if (pathname === '/lesson') {
  //     setStatusCode(-2)
  //   }
  //   if (email != null && date_created != null && courseId != null) {
  //     ;(async function OnDemoPageLoad() {
  //       const result = await callAuthenticateUser(
  //         email as string,
  //         date_created as string,
  //       )
  //       if (result) {
  //         const [_, code] = result ?? [null, null]
  //         if (code && code !== 200) {
  //           if (code === 401) {
  //             //Unauthenticate
  //             setStatusCode(401)
  //           }
  //           if (code === 403) {
  //             //No this user
  //             setStatusCode(403)
  //           }
  //         } else {
  //           //Authenticate success then call user Api.
  //           const [data, code] = (await callGetUser()) ?? [null, null]
  //           if (code !== 200) {
  //             if (code === 401) {
  //               await callGetRefreshToken() //no test
  //             }
  //           } else {
  //             //If accessToken right, keep the userDetails
  //             dispatch(userAction.setUserDetails(data as SeeChangeUserType))
  //             const [_, code] = (await callGetUserCourseEnrollment(
  //               courseId as string,
  //             )) ?? [null, null]
  //             if (code !== 200) {
  //               setStatusCode(403)
  //             } else {
  //               setStatusCode(200)
  //             }
  //           }
  //         }
  //       }
  //     })()
  //   }
  // }, [
  //   pathname,
  //   email,
  //   date_created,
  //   courseId,
  //   callAuthenticateUser,
  //   callGetRefreshToken,
  //   callGetUser,
  //   callGetUserCourseEnrollment,
  //   dispatch,
  // ])

  useEffect(() => {
    const fetchData = async ({
      email,
      createdAt,
      firstName,
      lastName,
    }: {
      email: string
      createdAt: string
      firstName: string
      lastName: string
    }) => {
      const reqId = Date.now().toString()
      const reqData = {
        email,
        createdAt,
        firstName,
        lastName,
      }
      const loginResult = await callLoginThinkific(reqData)
      console.log('callLoginThinkific', reqData, loginResult)
      setHasAuth(true)
      const { statusCode, data, error } = loginResult ?? {}
      if (200 !== statusCode) {
        setStatusCode(401)
        return
      }
      setStatusCode(200)

      rollbar.configure({
        payload: {
          person: {
            id: '',
            email: email,
            username: [firstName, lastName].filter((v) => v).join(' '),
          },
        },
      })
    }

    if (hasAuth) {
      return
    }
    if (!courseId) {
      setStatusCode(404)
      return
    }
    if (!email || !createdAt || !firstName || !lastName) {
      setStatusCode(401)
      return
    }
    fetchData({
      email: Array.isArray(email) ? email[0] : email,
      createdAt: Array.isArray(createdAt) ? createdAt[0] : createdAt,
      firstName: Array.isArray(firstName) ? firstName[0] : firstName,
      lastName: Array.isArray(lastName) ? lastName[0] : lastName,
    })
  }, [
    callLoginThinkific,
    courseId,
    createdAt,
    email,
    firstName,
    hasAuth,
    lastName,
    rollbar,
  ])

  useEffect(() => {
    const fetchData = async () => {
      const reqId = Date.now().toString()
      const reqData = {
        contentId: Array.isArray(courseId) ? courseId[0] : courseId,
      }
      const result = await callGetLessonContent(reqData)
      console.log('callGetLessonContent', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (403 === statusCode) {
        setStatusCode(statusCode)
        return
      }
      if (!data) {
        // message.error( error?.error?.message || `Request failed`,)
        setStatusCode(404)
        return
      }
    }

    if (200 !== statusCode) {
      return
    }
    fetchData()
  }, [callGetLessonContent, courseId, statusCode])

  return (
    <>
      {isLoadingLoginThinkific ||
        (isLoadingGetLessonContent && <LoadingOverlay isLoading={true} />)}
      {hasAuth && (
        <>
          {statusCode === 403 && (
            <span>You have no authority to access course material</span>
          )}
          {statusCode === 401 && <span>Unauthorized access</span>}
          {statusCode === 404 && <span>Course material not existed</span>}
          {statusCode === 200 && (
            <div className={`${styles.chatViewport} ${styleViewport}`}>
              <ChatBox></ChatBox>
            </div>
          )}
        </>
      )}
    </>
  )
}

export default Chat
