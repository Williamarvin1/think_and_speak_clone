import React, { useEffect, useState } from 'react'
import stylesButton from '~/styles/components/button.module.scss'
import {
  CardElement,
  useStripe,
  useElements,
  CardElementProps,
  CardNumberElement,
  CardCvcElement,
  CardExpiryElement,
  PaymentElement,
  PaymentElementProps,
} from '@stripe/react-stripe-js'
import { SetupIntent, StripeError } from '@stripe/stripe-js'
import classNames from 'classnames'
import { Alert, message, Skeleton } from 'antd'
import { useCallCreateSetupIntent } from '~/api/call/studentPlatform/callSubscriptionApi'
import { useSelector } from 'react-redux'
import { selectAppCms } from '~/redux/appCms/slice'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import useBreakpoints from '~/hooks/useBreakpoints'

const CARD_FIELD_KEY_NUMBER = 'cardNumber'
const CARD_FIELD_KEY_CVC = 'cardCVC'
const CARD_FIELD_KEY_EXPIRY = 'cardExpiry'

type CardElementState = Object & {
  [k: string]: {
    [k: string]: any
    loadReady: boolean | null
    loadError: boolean | null
    complete: boolean
  }
}

export interface CreatePaymentMethodFormProps {
  onSubmitStatusChange: (submitting: boolean) => any
  onSuccess: (
    paymentMethodId: SetupIntent['payment_method'],
    setupIntent: SetupIntent,
  ) => any
}

export default function CreatePaymentMethodForm({
  onSubmitStatusChange,
  onSuccess,
}: CreatePaymentMethodFormProps) {
  const breakpoints = useBreakpoints()

  const stripe = useStripe()
  const elements = useElements()

  const callCreateSetUpIntent = useCallCreateSetupIntent()

  const { userInfo } = useSelector(selectAppStudentPlatform)

  const [isLoadingStripeScript, setIsLoadingStripeScript] = useState(true)
  const [isStripeLoaded, setIsStripeLoaded] = useState(false)
  const [stripeLoadError, setStripeLoadError] = useState<StripeError | null>(
    null,
  )
  const [isStripeValidated, setIsStripeValidated] = useState(false)
  const [isChanging, setIsChanging] = useState(false)

  const isSaveSubmittable = isStripeValidated

  // const [cardElementState, setCardElementState] = useState<CardElementState>(
  //   Object.fromEntries(
  //     [CARD_FIELD_KEY_NUMBER, CARD_FIELD_KEY_CVC, CARD_FIELD_KEY_EXPIRY].map(
  //       (k) => {
  //         return [k, { loadReady: null, loadError: null, complete: false }]
  //       },
  //     ),
  //   ),
  // )
  // const isCardElementLoaded = Object.entries(cardElementState).every(
  //   ([field, state]) =>
  //     ['loadReady', 'loadError'].some((k) => 'boolean' === typeof state[k]),
  // )
  // const isCardElementLoading = !isCardElementLoaded

  // const handleStripeCardLoadReady: (
  //   field: string,
  // ) => CardElementProps['onReady'] = (field) => (element) => {
  //   console.log('handleStripeCardReady', field, element)
  //   setCardElementState((prev) => {
  //     return {
  //       ...prev,
  //       [field]: {
  //         ...prev[field],
  //         loadReady: true,
  //       },
  //     }
  //   })
  // }
  // const handleStripeCardLoadError: (
  //   field: string,
  // ) => CardElementProps['onLoadError'] = (field) => (event) => {
  //   console.log('handleStripeCardLoadError', field, event)
  //   setCardElementState((prev) => {
  //     return {
  //       ...prev,
  //       [field]: {
  //         ...prev[field],
  //         loadError: true,
  //       },
  //     }
  //   })
  // }
  // const handleStripeCardChange: (
  //   field: string,
  // ) => CardElementProps['onChange'] = (field) => (event) => {
  //   console.log('handleStripeCardChange', field, event)
  // }

  const handleStripeLoadStart: PaymentElementProps['onLoaderStart'] = (
    event,
  ) => {
    // console.log('handleStripeLoadStart', event)
    setIsLoadingStripeScript(false)
  }
  const handleStripeLoadReady: PaymentElementProps['onReady'] = (element) => {
    // console.log('handleStripeLoadReady', element)
    setIsStripeLoaded(true)
  }
  const handleStripeLoadError: PaymentElementProps['onLoadError'] = (event) => {
    // console.log('handleStripeLoadError', event)
    setIsStripeLoaded(true)
    setStripeLoadError(event.error)
  }
  const handleStripeChange: PaymentElementProps['onChange'] = (element) => {
    // console.log('handleStripeChange', element)
    setIsStripeValidated(element.complete)
  }

  const handleSubmitEditing = async () => {
    const msgKey = Date.now().toString()
    if (!stripe || !elements) {
      return
    }
    try {
      const { error: stripeSubmitError } = await elements.submit()
      if (stripeSubmitError) {
        throw new Error(stripeSubmitError.message)
      }

      // get setup client secret from backend
      setIsChanging(true)
      const result = await callCreateSetUpIntent.call()
      console.log('callCreateSetUpIntent', result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode || !data) {
        throw new Error(error?.message)
      }
      const clientSecret = data?.clientSecret

      const { error: stripeError, setupIntent } = await stripe?.confirmSetup({
        elements,
        clientSecret,
        confirmParams: {
          return_url: window.location.origin,
          payment_method_data: {
            billing_details: {
              name: [userInfo?.firstName, userInfo?.lastName]
                .filter((v) => v)
                .join(' '),
              email: userInfo?.email || ' ',
              phone: ' ',
              address: {
                city: ' ',
                country: 'HK',
                line1: ' ',
                line2: ' ',
                postal_code: ' ',
                state: ' ',
              },
            },
          },
        },
        redirect: 'if_required',
      })
      if (stripeError) {
        throw new Error(stripeError.message)
      }
      onSuccess?.(setupIntent.payment_method, setupIntent)
    } catch (err: any) {
      console.log('handleSubmitEditing err', err)
      message.error({ key: msgKey, content: err?.message || `Payment failure` })
    } finally {
      setIsChanging(false)
    }
  }
  const handleClearEditing = () => {
    // TODO:
  }

  useEffect(() => {
    onSubmitStatusChange(isChanging)
  }, [isChanging, onSubmitStatusChange])

  return (
    <div className={`flex flex-col gap-6 `}>
      <div className={`flex flex-col gap-2`}>
        {stripeLoadError && (
          <Alert
            type="error"
            message="Payment initial failure"
            description={stripeLoadError.message}
          />
        )}
        <div className={`relative`}>
          <PaymentElement
            options={{
              layout: 'tabs',
              paymentMethodOrder: ['card'],
              fields: { billingDetails: 'never' },
            }}
            onLoaderStart={handleStripeLoadStart}
            onReady={handleStripeLoadReady}
            onLoadError={handleStripeLoadError}
            onChange={handleStripeChange}
          />
          {/* <CardNumberElement
                    onReady={handleStripeCardLoadReady(CARD_FIELD_KEY_NUMBER)}
                    onLoadError={handleStripeCardLoadError(
                      CARD_FIELD_KEY_NUMBER,
                    )}
                    onChange={handleStripeCardChange(CARD_FIELD_KEY_NUMBER)}
                  />
                  <CardExpiryElement
                    onReady={handleStripeCardLoadReady(CARD_FIELD_KEY_EXPIRY)}
                    onLoadError={handleStripeCardLoadError(
                      CARD_FIELD_KEY_EXPIRY,
                    )}
                    onChange={handleStripeCardChange(CARD_FIELD_KEY_EXPIRY)}
                  />
                  <CardCvcElement
                    onReady={handleStripeCardLoadReady(CARD_FIELD_KEY_CVC)}
                    onLoadError={handleStripeCardLoadError(CARD_FIELD_KEY_CVC)}
                    onChange={handleStripeCardChange(CARD_FIELD_KEY_CVC)}
                  /> */}
          {/* <LoadingOverlay isLoading={isCardElementLoading} /> */}
          {isLoadingStripeScript && <Skeleton active />}
        </div>
      </div>
      <div
        className={classNames(
          `flex items-center gap-4 *:min-w-[148px]`,
          breakpoints.isMobile ? `justify-center` : `pt-12`,
        )}
      >
        <button
          className={classNames([stylesButton['btn-primary-outlined']])}
          disabled={!isSaveSubmittable}
          onClick={handleSubmitEditing}
        >{`Save`}</button>
        {/* <button
          className={classNames([stylesButton['btn-discourage']])}
          disabled={false}
          onClick={handleClearEditing}
        >
          {`Clear all`}
        </button> */}
      </div>
    </div>
  )
}
