import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { selectUser, userAction } from '~/redux/user/userSlice'
import {
  appStudentPlatformActions,
  selectAppStudentPlatform,
} from '~/redux/appStudentPlatform/slice'
import { useRouter } from 'next/router'
import { useCallBackdoorLogin } from '~/api/call/studentPlatform/callCommonApi'
import { message } from 'antd'

export const useBeforeLoadDataProcess = () => {
  const dispatch = useDispatch()
  const router = useRouter()
  const { isPreviewingStudent: isPreviewingStudentPersisted } =
    useSelector(selectUser)
  const { isBeforeLoadDataProcessDone } = useSelector(selectAppStudentPlatform)
  const { call: callBackdoorLogin, isLoading: isLoadingBackdoorLogin } =
    useCallBackdoorLogin()

  // Before load data process
  useEffect(() => {
    const preprocess = async () => {
      try {
        const { mode } = router.query
        if ('preview' === mode) {
          const { ott } = router.query
          if ('string' === typeof ott) {
            const token = atob(ott as string)
            dispatch(userAction.setStudentPlatformToken(token))
            dispatch(userAction.setState({ isPreviewingStudent: true }))
            dispatch(appStudentPlatformActions.setState({ isPreviewing: true }))
          }
        } else {
          if (isPreviewingStudentPersisted) {
            dispatch(userAction.setStudentPlatformToken(null))
            dispatch(
              userAction.setState({
                isPreviewingStudent: false,
              }),
            )
          }
          const { email, secret, userId } = router.query
          if ((email || userId) && secret) {
            const reqData = Object.fromEntries(
              Object.entries({
                email,
                secret,
                userId,
              }).filter(([, v]) => !!v),
            )
            const result = await callBackdoorLogin(reqData)
            console.log('callBackdoorLogin', reqData, result)
            const { statusCode, data, error } = result ?? {}
            if (200 !== statusCode || !data) {
              message.error({ content: error?.message || `Login failed` })
              return
            }
            const { token } = data
            dispatch(userAction.setStudentPlatformToken(token))
            // dispatch(userAction.setState({ isPreviewingStudent: true }))
            if ('/validate-login' === router.pathname) {
              router.replace({
                pathname: '/dashboard',
                query: router.query,
              })
            }
          }
        }
      } catch (err: any) {
        console.log(`Before load data process err`, err)
      } finally {
        dispatch(
          appStudentPlatformActions.setState({
            isBeforeLoadDataProcessDone: true,
          }),
        )
        const newQuery = { ...router.query }
        delete newQuery.email
        delete newQuery.secret
        router.replace(
          {
            pathname: router.pathname,
            query: newQuery,
          },
          undefined,
          {
            shallow: true,
          },
        )
      }
    }
    if (!router.isReady || isBeforeLoadDataProcessDone) {
      return
    }
    preprocess()
  }, [
    // router.isReady,
    isBeforeLoadDataProcessDone,
    // router.query,
    dispatch,
    isPreviewingStudentPersisted,
    callBackdoorLogin,
    router,
  ])
}
