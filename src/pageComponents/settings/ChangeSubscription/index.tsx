import React, { ReactNode, useMemo } from 'react'
import { Elements } from '@stripe/react-stripe-js'
import { getStripe } from '~/utils/payment'
import ChangeSubscriptionForm, {
  ChangeSubscriptionFormProps,
} from './ChangeSubscriptionForm'

export interface ChangeSubscriptionProps extends ChangeSubscriptionFormProps {}

export default function ChangeSubscription(props: ChangeSubscriptionProps) {
  const stripePromise = useMemo(async () => {
    return getStripe()
  }, [])

  return (
    <Elements stripe={stripePromise}>
      <ChangeSubscriptionForm {...props} />
    </Elements>
  )
}
