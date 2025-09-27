import { appStudentPlatformActions } from '~/redux/appStudentPlatform/slice'
import store from '~/redux/store'

export function checkSubscriptionBeforeAction(action: Function) {
  return (...args: any[]) => {
    const { subscriptionStatus } = store.getState().appStudentPlatform
    const isFetchedSubscriptionStatus = 'boolean' === typeof subscriptionStatus
    const isSubscribed = !!subscriptionStatus

    if (!isSubscribed) {
      store.dispatch(
        appStudentPlatformActions.setSubscriptionDialogProps({
          show: true,
        }),
      )
      return
    }

    action?.(...args)
  }
}
