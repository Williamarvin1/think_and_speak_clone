import store, { AppState } from '~/redux/store'
import { SpeakExerciseApi } from './api-speak-exercise'
import { userAction } from '~/redux/user/userSlice'

export async function speakExerciseUnauthorizationHandler() {
  // console.log('speakExerciseUnauthorizationHandler')
  const data = (store.getState() as AppState).user.loginParamsSpeakExercise
  try {
    const result = await SpeakExerciseApi.post(`/user/loginThinkific`, {
      config: {
        headers: {
          authorization: false,
        },
        // isRetry: true,
      },
      type: 'application/json',
      body: data,
    })
    if (result?.data !== null) {
      store.dispatch(userAction.setSpeakExerciseToken(result?.data!))
    }
    const refreshedAuthorizationHeader = `Bearer ${result.data}`
    return refreshedAuthorizationHeader
  } catch (error) {
    // console.log('speakExerciseUnauthorizationHandler error', error)
    return null
  }
}
