import { message } from 'antd'
import React, { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useCallGetInfoUserSubscription } from '~/api/call/studentPlatform/callSubscriptionApi'
import CreateSubscriptionDialog from '~/pageComponents/settings/CreateSubcriptionDialog'
import {
  appStudentPlatformActions,
  selectAppStudentPlatform,
} from '~/redux/appStudentPlatform/slice'

export interface SubscriptionDialogProps {}

const SubscriptionDialog: React.FC<SubscriptionDialogProps> = (props) => {
  const {} = props

  const dispatch = useDispatch()

  const { subscriptionDialog } = useSelector(selectAppStudentPlatform)
  const { show } = subscriptionDialog

  const {
    call: callGetInfoUserSubscription,
    isLoading: isLoadingGetInfoUserSubscription,
    data: dataUserSubscription,
  } = useCallGetInfoUserSubscription()

  const fetchGetInfoSubscription = useCallback(async () => {
    try {
      const reqData = null
      const result = await callGetInfoUserSubscription(reqData)
      console.log(`callGetInfoUserSubscription`, reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      // TODO:
    } catch (err: any) {
      console.log(`fetchGetInfoSubscription err`, err)
      message.error(err?.message || `Request failed`)
    }
  }, [callGetInfoUserSubscription])

  const handleDialogClose = useCallback(
    (paymentSuccess: boolean) => {
      dispatch(
        appStudentPlatformActions.setSubscriptionDialogProps({
          show: false,
        }),
      )

      if (paymentSuccess) {
        fetchGetInfoSubscription()
        return
      }
    },
    [dispatch, fetchGetInfoSubscription],
  )

  return <CreateSubscriptionDialog open={show} onClose={handleDialogClose} />
}

export default SubscriptionDialog
