import React, { ReactNode, useMemo } from 'react'
import { Elements } from '@stripe/react-stripe-js'
import { getStripe } from '~/utils/payment'
import CreatePaymentMethodForm, {
  CreatePaymentMethodFormProps,
} from './CreatePaymentMethodForm'

export interface CreatePaymentMethodProps
  extends CreatePaymentMethodFormProps {}

export default function CreatePaymentMethod(props: CreatePaymentMethodProps) {
  const stripePromise = useMemo(async () => {
    return getStripe()
  }, [])

  return (
    <Elements
      stripe={stripePromise}
      options={{ currency: 'hkd', mode: 'setup' }}
    >
      <CreatePaymentMethodForm {...props} />
    </Elements>
  )
}
