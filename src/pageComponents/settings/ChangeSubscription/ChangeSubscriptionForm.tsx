import React, { useEffect, useState } from 'react'
import stylesButton from '~/styles/components/button.module.scss'
import { ClockCircleOutlined } from '@ant-design/icons'
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { Button, message } from 'antd'
import classNames from 'classnames'
import MasterCardIcon from '~/assets/icons/MasterCardIcon'
import {
  ChangeSubscriptionRequest,
  PaymentMethod,
  useCallChangeSubscription,
} from '~/api/call/studentPlatform/callSubscriptionApi'
import { formatMoney } from '~/utils/utils'
import useBreakpoints from '~/hooks/useBreakpoints'

interface SubscriptionPlan {
  id?: number
  name?: string
  price?: number
  type?: string
}

interface SubscriptionInfo {
  id?: number
  subscriptionPlan?: SubscriptionPlan
  paymentMethod?: PaymentMethod
}

export interface ChangeSubscriptionFormProps {
  [k: string]: any
  currentSubscription?: SubscriptionInfo
  toChangePlan?: SubscriptionPlan
  onSubmitStatusChange: (submitting: boolean) => any
  onSuccess: () => any
  onManageCreditCards: () => any
}

export default function ChangeSubscriptionForm(
  props: ChangeSubscriptionFormProps,
) {
  const {
    currentSubscription,
    toChangePlan,
    onSuccess,
    onSubmitStatusChange,
    onManageCreditCards,
  } = props

  const breakpoints = useBreakpoints()

  const stripe = useStripe()
  const elements = useElements()

  const {
    call: callChangeSubscription,
    isLoading: isLoadingChangeSubscription,
  } = useCallChangeSubscription()

  const [isSubmitting, setIsSubmitting] = useState(false)

  const currentSubscriptionType =
    currentSubscription?.subscriptionPlan?.type?.toLowerCase()

  const paymentMethodExpiredTime =
    currentSubscription?.paymentMethod?.exp_month?.toLocaleString('en-US', {
      minimumIntegerDigits: 2,
    }) +
    '/' +
    currentSubscription?.paymentMethod?.exp_year?.toString()?.slice(-2)

  const toChangeSubscriptionFeeFormatted = toChangePlan?.price
    ? formatMoney(toChangePlan.price)
    : ''
  const toChangeSubscriptionType = toChangePlan?.type?.toLowerCase()

  const handleSubmitChange = () => {
    const fetchChangeSubscription = async () => {
      if (!stripe || !elements) {
        return
      }
      try {
        const reqData: ChangeSubscriptionRequest = {
          id: currentSubscription?.id,
          productId: toChangePlan?.id,
        }
        setIsSubmitting(true)
        const result = await callChangeSubscription(reqData)
        console.log('callChangeSubscription', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          throw new Error(error?.message)
        }
        if (!data) {
          throw new Error()
        }

        const { clientSecret, customerSessionClientSecret, id } = data ?? {}
        const { error: stripeError, paymentIntent } =
          await stripe.confirmPayment({
            clientSecret: clientSecret,
            confirmParams: { return_url: window.location.origin },
            redirect: 'if_required',
          })
        console.log('confirmPayment', stripeError, paymentIntent)
        if (stripeError) {
          throw new Error(stripeError.message)
        }

        message.success(`Change subscription successfully`)
        onSuccess()
      } catch (err: any) {
        console.log('handleSubmitChange err', err)
        message.error(err?.message || `Request failed`)
      } finally {
        setIsSubmitting(false)
      }
    }

    fetchChangeSubscription()
  }

  const handleManageCreditCards = () => {
    onManageCreditCards()
  }

  useEffect(() => {
    onSubmitStatusChange(isSubmitting)
  }, [isSubmitting, onSubmitStatusChange])

  return (
    <div
      className={classNames([
        `flex flex-col`,
        breakpoints.isMobile ? `gap-3` : `gap-6`,
      ])}
    >
      <div className={`flex flex-col gap-2 `}>
        <div
          className={classNames(
            `font-medium text-[#262626]`,
            breakpoints.isMobile
              ? `text-[20px] leading-[28px] text-center`
              : `text-[28px] leading-[36px]`,
          )}
        >{`Review and confirm your change`}</div>
        <div
          className={classNames(
            breakpoints.isMobile
              ? `text-[16px] leading-[24px] text-center`
              : `text-[18px] leading-[26px]`,
          )}
        >{`You're changing from ${currentSubscription?.subscriptionPlan?.name} to ${toChangePlan?.name}`}</div>
      </div>
      <div
        className={classNames(`flex`, breakpoints.isMobile ? `gap-3` : `gap-4`)}
      >
        <div className={`text-[20px] text-[#262626]`}>
          <ClockCircleOutlined />
        </div>
        <div
          className={classNames(
            `flex flex-col`,
            breakpoints.isMobile ? `gap-1` : `gap-3`,
          )}
        >
          <div
            className={`font-medium text-[#333]`}
          >{`Your current plan will end today`}</div>
          <div>{`Your subscription to Think & Speak ${currentSubscription?.subscriptionPlan?.name} will end today and your new plan will start effective immediately.`}</div>
        </div>
      </div>
      <div
        className={classNames(
          `flex flex-col gap-4`,
          breakpoints.isMobile ? `pl-8` : `px-9 `,
        )}
      >
        <div className={`flex items-center gap-2`}>
          <div
            className={`flex-auto font-medium text-[#333]`}
          >{`Your Payment Method`}</div>
          <Button
            className={`p-0 h-auto`}
            type="link"
            onClick={handleManageCreditCards}
          >{`Manage`}</Button>
        </div>
        <div
          className={`px-8 py-4 flex items-center gap-6 border border-solid border-[#BFBFBF] rounded-lg`}
        >
          <MasterCardIcon className={`w-[40px] h-[24px]`} />
          <div className={``}>
            <div
              className={`text-[16px] leading-[24px] text-[#262626]`}
            >{`****${currentSubscription?.paymentMethod?.last4}`}</div>
            <div>{`Expired ${paymentMethodExpiredTime}`}</div>
          </div>
        </div>
      </div>

      <div className={`flex flex-col gap-8`}>
        <div>
          By clicking &quot;Agree and Subscribe,&quot; you agree: You will be
          charged {toChangeSubscriptionFeeFormatted} (plus tax){' '}
          {`${currentSubscriptionType}ly`}. Your subscription will automatically
          renew every {currentSubscriptionType} until you cancel (price subject
          to change). Cancel anytime via{' '}
          <Button
            className={`p-0 underline h-auto`}
            type="link"
          >{`T&S Account`}</Button>{' '}
          or{' '}
          <Button
            className={`p-0 underline h-auto`}
            type="link"
          >{`Customer Support`}</Button>
          . You also agree to the{' '}
          <Button
            className={`p-0 underline h-auto`}
            type="link"
          >{`Terms of Use`}</Button>{' '}
          and the{' '}
          <Button
            className={`p-0 underline h-auto`}
            type="link"
          >{`Subscription and Cancellation Terms`}</Button>
          .
        </div>
        <div className={`flex justify-center`}>
          <button
            className={classNames(
              stylesButton['btn-primary'],
              `text-[18px] leading-[26px] min-h-[44px] py-2 px-6 min-w-[240px]`,
            )}
            onClick={handleSubmitChange}
          >{`Agree and Subscribe`}</button>
        </div>
      </div>
    </div>
  )
}
