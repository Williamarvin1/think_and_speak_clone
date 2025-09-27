import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Button, Checkbox, Divider, message, Modal, Skeleton } from 'antd'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { useSelector } from 'react-redux'
import { ArrowLeftOutlined, ClockCircleOutlined } from '@ant-design/icons'
import MasterCardIcon from '~/assets/icons/MasterCardIcon'
import { formatMoney } from '~/utils/utils'
import useBreakpoints from '~/hooks/useBreakpoints'
import classNames from 'classnames'
import {
  GetInfoSubscriptionResponse,
  useCallGetInfoUserSubscription,
  useCallSwitchAutoRenewal,
} from '~/api/call/studentPlatform/callSubscriptionApi'
import { format, parse } from 'date-fns'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import CreatePaymentMethod, {
  CreatePaymentMethodProps,
} from '../CreatePaymentMethod'
import { capitalize } from 'lodash'

const placeholder = '-'

interface Props {
  open: boolean
  onClose: (
    subscriptionStatusChanged: boolean,
    turnToManageCreditCards?: boolean,
  ) => any
}

export default function TurnOnAutoRenewalDialog({ open, onClose }: Props) {
  const breakpoints = useBreakpoints()

  const {
    call: callGetInfoUserSubscription,
    isLoading: isLoadingGetInfoUserSubscription,
    // data: dataUserSubscription,
  } = useCallGetInfoUserSubscription()
  const { call: callSwitchAutoRenewal, isLoading: isLoadingSwitchAutoRenewal } =
    useCallSwitchAutoRenewal()

  const refIsSubscriptionChanged = useRef(false)

  const [dataUserSubscription, setDataUserSubscription] = useState<
    GetInfoSubscriptionResponse['data'] | null
  >(null)
  const [isCheckedAutoRenewal, setIsCheckedAutoRenewal] = useState(false)

  const currentSubscriptionName = dataUserSubscription?.subscribePlan?.name
  const currentSubscriptionFee = dataUserSubscription?.subscribePlan?.price
  const currentSubscriptionFeeFormatted = currentSubscriptionFee
    ? formatMoney(currentSubscriptionFee)
    : null
  const currentSubscriptionStartTimeFormatted = dataUserSubscription
    ?.currentSubscription?.startDate
    ? format(
        parse(
          dataUserSubscription?.currentSubscription?.startDate,
          `yyyy-MM-dd'T'HH:mm:ss`,
          new Date(),
        ),
        'LLL d, yyyy',
      )
    : null
  const currentSubscriptionEndTimeFormatted = dataUserSubscription
    ?.currentSubscription?.endDate
    ? format(
        parse(
          dataUserSubscription?.currentSubscription?.endDate,
          `yyyy-MM-dd'T'HH:mm:ss`,
          new Date(),
        ),
        'LLL d, yyyy',
      )
    : null
  const currentSubscriptionType =
    dataUserSubscription?.currentSubscription?.type?.toLowerCase()
  const nextPaymentTimeFormatted = currentSubscriptionEndTimeFormatted

  const paymentMethodExpiredTime =
    dataUserSubscription?.paymentMethod?.exp_month?.toLocaleString('en-US', {
      minimumIntegerDigits: 2,
    }) +
    '/' +
    dataUserSubscription?.paymentMethod?.exp_year?.toString()?.slice(-2)

  const fetchGetInfoSubscription = useCallback(async () => {
    try {
      const reqData = null
      const result = await callGetInfoUserSubscription(reqData)
      console.log(`callGetInfoUserSubscription`, reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      setDataUserSubscription(data || null)
    } catch (err: any) {
      console.log(`fetchGetInfoSubscription err`, err)
      message.error(err?.message || `Request failed`)
    }
  }, [callGetInfoUserSubscription])

  const handleDialogCancel = useCallback(() => {
    onClose(refIsSubscriptionChanged.current)
  }, [onClose])

  const handleManagePaymentMethod = () => {
    onClose(false, true)
  }

  const handleSubmit = () => {
    const fetchTurnOnAutoRenewal = async () => {
      try {
        const reqData = {
          id: dataUserSubscription?.currentSubscription?.id,
          autoCycle: true,
        }
        const result = await callSwitchAutoRenewal(reqData)
        console.log('callSwitchAutoRenewal', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          throw new Error(error?.message)
        }
        message.success(`Turn on automatic renewal successfully`)

        refIsSubscriptionChanged.current = true
        handleDialogCancel()
      } catch (err: any) {
        console.log('handleSubmit err', err)
        message.error(err?.message || `Request failed`)
      }
    }

    fetchTurnOnAutoRenewal()
  }

  useEffect(() => {
    if (open) {
      setDataUserSubscription(null)
      refIsSubscriptionChanged.current = false
      setIsCheckedAutoRenewal(true)

      fetchGetInfoSubscription()
    }
  }, [open, fetchGetInfoSubscription, onClose])

  return (
    <Modal
      className={styles.dialog}
      open={open}
      centered={true}
      closable={true}
      keyboard={false}
      mask={true}
      title={null}
      footer={null}
      onCancel={handleDialogCancel}
    >
      <div
        className={classNames(
          `relative h-full text-[#666]`,
          breakpoints.isMobile
            ? `text-[14px] leading-[22px]`
            : `text-[16px] leading-[24px]`,
        )}
      >
        <div
          className={classNames([
            `h-full flex flex-col`,
            // breakpoints.isMobile ? `pt-4 px-4` : `pt-6 px-6`,
          ])}
        >
          <div
            className={classNames(
              breakpoints.isMobile ? `pt-4 px-4` : `pt-6 px-6`,
            )}
          >
            <div
              className={classNames([
                `flex items-center gap-3`,
                breakpoints.isMobile ? `p-2` : `p-6`,
              ])}
            >
              <Button type="text" size="small" onClick={handleDialogCancel}>
                <ArrowLeftOutlined className={`text-[16px] text-[#999]`} />
              </Button>
              <div
                className={`font-medium text-[18px] leading-[26px] text-black`}
              >{`Turn on automatic renewal`}</div>
              {/* <Image
              className={`w-[200px] h-[80px]`}
              src={imgBrandThinkAndSpeak}
              alt=""
            /> */}
            </div>
            <Divider className={`m-0`} type="horizontal" />
          </div>
          <div
            className={classNames([
              `flex-auto min-h-0 flex overflow-auto`,
              breakpoints.isMobile ? `px-4 pb-4 flex-col` : `px-6`,
            ])}
          >
            <div
              className={classNames([
                breakpoints.isDesktop ? `flex-1 h-full overflow-auto` : ``,
              ])}
            >
              <div
                className={classNames([
                  ``,
                  breakpoints.isMobile ? `px-2 py-3` : `p-4`,
                ])}
              >
                <div
                  className={classNames([
                    `flex flex-col`,
                    breakpoints.isMobile ? `gap-3` : `gap-6 px-12`,
                  ])}
                >
                  <div className={`font-medium`}>{`Your Plan`}</div>
                  <div
                    className={classNames(
                      `flex items-start`,
                      breakpoints.isMobile ? `gap-4` : `gap-6`,
                    )}
                  >
                    <div className={`pt-2 pr-2`}>
                      <div className={`w-[48px] h-[60px] bg-[#A4DFFF]`}></div>
                    </div>
                    <div
                      className={classNames(
                        `flex-auto flex flex-col`,
                        breakpoints.isMobile ? `gap-3` : `gap-6`,
                      )}
                    >
                      {dataUserSubscription && (
                        <>
                          <div
                            className={classNames(
                              `flex flex-col`,
                              breakpoints.isMobile ? `gap-2` : `gap-4`,
                            )}
                          >
                            <div
                              className={`flex items-center gap-1 font-medium text-[18px] leading-[26px] text-[#262626]`}
                            >
                              <div className={`flex-auto`}>
                                {currentSubscriptionName}
                              </div>
                              <div>{`${currentSubscriptionFeeFormatted}/${currentSubscriptionType}`}</div>
                            </div>
                            <div>
                              <div>{`Subscription`}</div>
                              <div>{`${capitalize(currentSubscriptionType) + 'ly'}, billed upfront`}</div>
                            </div>
                          </div>
                          <Divider className={`m-0`} type="horizontal" />
                          <div
                            className={classNames(
                              `flex flex-col font-medium`,
                              breakpoints.isMobile ? `gap-3` : `gap-6`,
                            )}
                          >
                            <div className={`flex gap-1 text-[#333]`}>
                              <div className={`flex-auto`}>
                                <div>{`Next payment due on`}</div>
                                <div>{nextPaymentTimeFormatted}</div>
                              </div>
                            </div>
                            <div
                              className={`text-[#262626]`}
                            >{`Other plans using this payment method`}</div>
                          </div>
                          <Divider className={`m-0`} type="horizontal" />
                          <div>
                            <Checkbox
                              checked={isCheckedAutoRenewal}
                              onChange={(e) =>
                                setIsCheckedAutoRenewal(e.target.checked)
                              }
                            >{`Automatic Renewal`}</Checkbox>
                          </div>
                        </>
                      )}
                      {!dataUserSubscription &&
                        isLoadingGetInfoUserSubscription && <Skeleton active />}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {breakpoints.isMobile ? (
              <Divider className={`m-0`} type="horizontal" />
            ) : (
              <Divider className={`h-full m-0`} type="vertical" />
            )}
            <div
              className={classNames([
                breakpoints.isDesktop ? `flex-1 h-full overflow-auto` : ``,
              ])}
            >
              <div
                className={classNames([
                  ``,
                  breakpoints.isMobile ? `px-2 py-3` : `p-4`,
                ])}
              >
                <div
                  className={classNames(
                    `max-w-[480px] mx-auto flex flex-col`,
                    breakpoints.isMobile ? `gap-3` : `gap-6`,
                  )}
                >
                  <div className={`flex flex-col gap-2`}>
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
                    >{`You are about to enable automatic subscription.`}</div>
                  </div>
                  <div
                    className={classNames(
                      `flex flex-col`,
                      breakpoints.isMobile ? `gap-3` : `gap-6`,
                      {
                        [`hidden`]: !dataUserSubscription,
                      },
                    )}
                  >
                    <div
                      className={classNames(
                        `flex`,
                        breakpoints.isMobile ? `gap-3` : `gap-4`,
                      )}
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
                        >{`Billing cycle`}</div>
                        <div>{`Automatic renewal billing cycle (Daily/Monthly/Annual)`}</div>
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
                          onClick={handleManagePaymentMethod}
                        >{`Manage`}</Button>
                      </div>
                      <div
                        className={`px-8 py-4 flex items-center gap-6 border border-solid border-[#BFBFBF] rounded-lg`}
                      >
                        <MasterCardIcon className={`w-[40px] h-[24px]`} />
                        <div className={``}>
                          <div
                            className={`text-[16px] leading-[24px] text-[#262626]`}
                          >{`****${dataUserSubscription?.paymentMethod?.last4}`}</div>
                          <div>{`Expired ${paymentMethodExpiredTime}`}</div>
                        </div>
                      </div>
                    </div>
                    <div className={`flex flex-col gap-8`}>
                      <div>
                        By clicking &quot;Agree and Subscribe,&quot; you agree:
                        You will be charged {currentSubscriptionFeeFormatted}{' '}
                        (plus tax) {`${currentSubscriptionType}ly`}. Your
                        subscription will automatically renew every{' '}
                        {currentSubscriptionType} until you cancel (price
                        subject to change). Cancel anytime via{' '}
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
                      <div
                        className={classNames(
                          `flex justify-center`,
                          breakpoints.isMobile ? `` : `pt-12`,
                        )}
                      >
                        <button
                          className={classNames(
                            stylesButton['btn-primary'],
                            `text-[18px] leading-[26px] min-h-[44px] py-2 px-6 min-w-[240px]`,
                          )}
                          disabled={!isCheckedAutoRenewal}
                          onClick={handleSubmit}
                        >{`Agree and Subscribe`}</button>
                      </div>
                    </div>
                  </div>
                  {!dataUserSubscription &&
                    isLoadingGetInfoUserSubscription && <Skeleton active />}
                </div>
              </div>
            </div>
          </div>
        </div>
        <LoadingOverlay
          isLoading={
            isLoadingGetInfoUserSubscription || isLoadingSwitchAutoRenewal
          }
        />
      </div>
    </Modal>
  )
}
