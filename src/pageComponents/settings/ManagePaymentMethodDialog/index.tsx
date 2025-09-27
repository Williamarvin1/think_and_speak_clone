import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Alert,
  Button,
  Checkbox,
  Divider,
  message,
  Modal,
  Popconfirm,
  Skeleton,
} from 'antd'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { useSelector } from 'react-redux'
import {
  ArrowLeftOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  CloseOutlined,
  DownOutlined,
  ExclamationCircleOutlined,
  SearchOutlined,
  TransactionOutlined,
} from '@ant-design/icons'
import MasterCardIcon from '~/assets/icons/MasterCardIcon'
import { formatMoney } from '~/utils/utils'
import useBreakpoints from '~/hooks/useBreakpoints'
import classNames from 'classnames'
import {
  GetInfoSubscriptionResponse,
  useCallChangeSubscriptionPaymentMethod,
  useCallGetInfoUserSubscription,
} from '~/api/call/studentPlatform/callSubscriptionApi'
import { format, parse } from 'date-fns'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { motion } from 'motion/react'
import imgBrandThinkAndSpeak from '~/assets/images/brand-think-and-speak.png'
import Image from 'next/image'
import { iosFadeIn } from '~/utils/animations'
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

export default function ManagePaymentMethodDialog({ open, onClose }: Props) {
  const breakpoints = useBreakpoints()

  const {
    call: callGetInfoUserSubscription,
    isLoading: isLoadingGetInfoUserSubscription,
    // data: dataUserSubscription,
  } = useCallGetInfoUserSubscription()
  const {
    call: callChangeSubscriptionPaymentMethod,
    isLoading: isLoadingChangeSubscriptionPaymentMethod,
  } = useCallChangeSubscriptionPaymentMethod()

  const refIsSubscriptionChanged = useRef(false)

  const [dataUserSubscription, setDataUserSubscription] = useState<
    GetInfoSubscriptionResponse['data'] | null
  >(null)

  const [isEditing, setIsEditing] = useState(false)
  const [isSubmittingCreatePaymentMethod, setIsSubmittingCreatePaymentMethod] =
    useState(false)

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

  const isCheckedAutoRenewal =
    !!dataUserSubscription?.currentSubscription?.autoCycle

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

  const handleAddPaymentMethod = () => {
    // TODO:
  }
  const handleEditPaymentMethod = () => {
    setIsEditing(true)
  }
  const handleDiscardEditing = () => {
    setIsEditing(false)
  }

  const handleCreatePaymentMethodSubmitStatusChange = useCallback<
    CreatePaymentMethodProps['onSubmitStatusChange']
  >((submitStatus) => {
    setIsSubmittingCreatePaymentMethod(submitStatus)
  }, [])

  const handleCreatePaymentMethodSuccess = useCallback<
    CreatePaymentMethodProps['onSuccess']
  >(
    (paymentMethodId, setupIntent) => {
      // send setup intent payment method to backend
      const fetchChangeSubscriptionPaymentMethod = async () => {
        try {
          const reqData = {
            id: dataUserSubscription?.currentSubscription?.id,
            paymentMethodId: paymentMethodId,
          }
          const result = await callChangeSubscriptionPaymentMethod(reqData)
          console.log('callChangeSubscriptionPaymentMethod', reqData, result)
          const { statusCode, data, error } = result ?? {}
          if (200 !== statusCode) {
            throw new Error(error?.message)
          }
          message.success(`Change credit card successfully`)

          refIsSubscriptionChanged.current = true
          setIsEditing(false)
          fetchGetInfoSubscription()
        } catch (err: any) {
          console.log('fetchChangeSubscriptionPaymentMethod err', err)
          message.error(err?.message || `Request failed`)
        }
      }

      fetchChangeSubscriptionPaymentMethod()
    },
    [
      fetchGetInfoSubscription,
      dataUserSubscription?.currentSubscription?.id,
      callChangeSubscriptionPaymentMethod,
    ],
  )

  useEffect(() => {
    if (open) {
      setDataUserSubscription(null)
      refIsSubscriptionChanged.current = false
      setIsEditing(false)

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
              >{`Change Card`}</div>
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
                                {currentSubscriptionName || placeholder}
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
                          {dataUserSubscription?.currentSubscription
                            ?.autoCycle && (
                            <>
                              <Divider className={`m-0`} type="horizontal" />
                              <div>
                                <ul
                                  className={`m-0 pl-5 text-[14px] leading-[22px]`}
                                >
                                  <li>{`Automatic Renewal`}</li>
                                </ul>
                              </div>
                            </>
                          )}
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
                  className={classNames([
                    `flex flex-col`,
                    breakpoints.isMobile ? `gap-3` : `gap-4 px-12`,
                  ])}
                >
                  <div className={`flex items-center gap-3`}>
                    {isEditing && (
                      <Button
                        type="text"
                        size="small"
                        onClick={handleDiscardEditing}
                      >
                        <ArrowLeftOutlined
                          className={`text-[16px] text-[#999]`}
                        />
                      </Button>
                    )}
                    <div className={`font-medium`}>{`Your Payment Method`}</div>
                  </div>
                  <div>
                    <div
                      className={classNames(`flex flex-col gap-2`, {
                        [`hidden`]: isEditing,
                      })}
                    >
                      <div
                        className={classNames(
                          `px-8 py-4 flex items-center gap-6 border border-solid border-[#3695E5] rounded-lg`,
                          {
                            [`hidden`]: !dataUserSubscription,
                          },
                        )}
                      >
                        <MasterCardIcon className={`w-[40px] h-[24px]`} />
                        <div className={`flex-auto`}>
                          <div
                            className={`font-medium text-[#262626]`}
                          >{`****${dataUserSubscription?.paymentMethod?.last4}`}</div>
                          <div>{`Expired ${paymentMethodExpiredTime}`}</div>
                        </div>
                        {/* <DownOutlined className={`text-[18px]`} /> */}
                        <button
                          className={classNames([
                            stylesButton['btn-link'],
                            `p-0`,
                          ])}
                          onClick={() => handleEditPaymentMethod()}
                        >{`Edit`}</button>
                      </div>
                      {!dataUserSubscription &&
                        isLoadingGetInfoUserSubscription && <Skeleton active />}
                      {/* <div className={`flex items-center gap-4`}>
                    <button
                      className={classNames([stylesButton['btn-link'], `p-0`])}
                      onClick={handleAddPaymentMethod}
                    >{`Add new`}</button>
                    <Divider className={`m-0`} type="vertical" />
                    <button
                      className={classNames([stylesButton['btn-link'], `p-0`])}
                      onClick={() => handleEditPaymentMethod()}
                    >{`Edit`}</button>
                  </div> */}
                    </div>
                    {isEditing && (
                      <div className={`relative`}>
                        <CreatePaymentMethod
                          onSuccess={handleCreatePaymentMethodSuccess}
                          onSubmitStatusChange={
                            handleCreatePaymentMethodSubmitStatusChange
                          }
                        />
                        <LoadingOverlay
                          isLoading={
                            isSubmittingCreatePaymentMethod ||
                            isLoadingChangeSubscriptionPaymentMethod
                          }
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <LoadingOverlay isLoading={isLoadingGetInfoUserSubscription} />
      </div>
    </Modal>
  )
}
