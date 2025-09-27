import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Button,
  Checkbox,
  Divider,
  message,
  Modal,
  Popconfirm,
  Popover,
  Skeleton,
} from 'antd'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { useSelector } from 'react-redux'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import {
  ArrowLeftOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  CloseOutlined,
  ExclamationCircleOutlined,
  RightOutlined,
  SearchOutlined,
  TransactionOutlined,
} from '@ant-design/icons'
import MasterCardIcon from '~/assets/icons/MasterCardIcon'
import { formatMoney } from '~/utils/utils'
import useBreakpoints from '~/hooks/useBreakpoints'
import classNames from 'classnames'
import {
  GetInfoSubscriptionResponse,
  useCallCancelSubscription,
  useCallGetInfoUserSubscription,
  GetListSubscriptionPlanResponse,
  useCallGetListSubscriptionPlan,
  useCallChangeSubscription,
  ChangeSubscriptionRequest,
} from '~/api/call/studentPlatform/callSubscriptionApi'
import { format, parse } from 'date-fns'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { motion } from 'motion/react'
import ChangeSubscription, {
  ChangeSubscriptionProps,
} from '../ChangeSubscription'
import { ChangeSubscriptionFormProps } from '../ChangeSubscription/ChangeSubscriptionForm'

const placeholder = '-'

const SUBSCRIPTION_PLAN_KEY_MONTH = 'Month'
const SUBSCRIPTION_PLAN_KEY_QUARTER = 'Quarter'
const SUBSCRIPTION_PLAN_KEY_YEAR = 'Year'
const SubscriptionsPlans = {
  [SUBSCRIPTION_PLAN_KEY_MONTH]: { id: 1 },
  [SUBSCRIPTION_PLAN_KEY_QUARTER]: { id: 3 },
  [SUBSCRIPTION_PLAN_KEY_YEAR]: { id: 2 },
}

interface Props {
  open: boolean
  onClose: (
    subscriptionStatusChanged: boolean,
    turnToManageCreditCards?: boolean,
  ) => any
}

export default function ChangeSubscriptionDialog({ open, onClose }: Props) {
  const breakpoints = useBreakpoints()

  const { userInfo } = useSelector(selectAppStudentPlatform)

  const {
    call: callGetInfoUserSubscription,
    isLoading: isLoadingGetInfoUserSubscription,
    // data: dataUserSubscription,
  } = useCallGetInfoUserSubscription()
  const {
    call: callGetListSubscriptionPlan,
    isLoading: isLoadingGetListSubscriptionPlan,
    // data: dataListSubscriptionPlan,
  } = useCallGetListSubscriptionPlan()
  const {
    call: callCancelSubscription,
    // isLoading: isLoadingCancelSubscription,
  } = useCallCancelSubscription()
  const {
    call: callChangeSubscription,
    isLoading: isLoadingChangeSubscription,
  } = useCallChangeSubscription()

  const refIsSubscriptionChanged = useRef(false)

  const [isChange, setIsChange] = useState(false)
  const [toChangeItemId, setToChangeItemId] = useState<number | null>(null)
  const [isCheckedAutoRenewal, setIsCheckedAutoRenewal] = useState(false)
  const [dataUserSubscription, setDataUserSubscription] = useState<
    GetInfoSubscriptionResponse['data'] | null
  >(null)
  const [dataListSubscriptionPlan, setDataListSubscriptionPlan] = useState<
    GetListSubscriptionPlanResponse['data'] | null
  >(null)

  const [isLoadingCancelSubscription, setIsLoadingCancelSubscription] =
    useState(false)
  const [isSubmittingChangeSubscription, setIsSubmittingChangeSubscription] =
    useState(false)

  const hasSelectToChangeItem = 'number' === typeof toChangeItemId

  const toChangeItem = useMemo(() => {
    return dataListSubscriptionPlan?.find((item) => toChangeItemId === item.id)
  }, [dataListSubscriptionPlan, toChangeItemId])

  const currentSubscriptionName = dataUserSubscription?.subscribePlan?.name
  const currentSubscriptionFee = dataUserSubscription?.subscribePlan?.price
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
  const currentSubscriptionIsAutoRenewal =
    !!dataUserSubscription?.currentSubscription?.autoCycle
  const currentSubscriptionAutoRenewalCycle =
    dataUserSubscription?.currentSubscription?.type?.toLowerCase()
  const currentSubscriptionType =
    dataUserSubscription?.currentSubscription?.type?.toLowerCase()

  const planMonth = dataListSubscriptionPlan?.find(
    ({ id }) => SubscriptionsPlans[SUBSCRIPTION_PLAN_KEY_MONTH].id === id,
  )
  const planQuarter = dataListSubscriptionPlan?.find(
    ({ id }) => SubscriptionsPlans[SUBSCRIPTION_PLAN_KEY_QUARTER].id === id,
  )
  const planYear = dataListSubscriptionPlan?.find(
    ({ id }) => SubscriptionsPlans[SUBSCRIPTION_PLAN_KEY_YEAR].id === id,
  )

  const currentPlanId = dataUserSubscription?.currentSubscription?.productId
  const isPlanMonthActive =
    SubscriptionsPlans[SUBSCRIPTION_PLAN_KEY_MONTH].id === currentPlanId
  const isPlanQuarterActive =
    SubscriptionsPlans[SUBSCRIPTION_PLAN_KEY_QUARTER].id === currentPlanId
  const isPlanYearActive =
    SubscriptionsPlans[SUBSCRIPTION_PLAN_KEY_YEAR].id === currentPlanId

  const isPlanMonthSelectable =
    !isPlanMonthActive &&
    (currentSubscriptionFee as number) < (planMonth?.price as number)
  const isPlanQuarterSelectable =
    !isPlanMonthActive &&
    (currentSubscriptionFee as number) < (planQuarter?.price as number)
  const isPlanYearSelectable =
    !isPlanYearActive &&
    (currentSubscriptionFee as number) < (planYear?.price as number)

  const paymentMethodExpiredTime =
    dataUserSubscription?.paymentMethod?.exp_month?.toLocaleString('en-US', {
      minimumIntegerDigits: 2,
    }) +
    '/' +
    dataUserSubscription?.paymentMethod?.exp_year?.toString()?.slice(-2)

  const toChangeSubscriptionFeeFormatted = toChangeItem
    ? formatMoney(toChangeItem.price)
    : ''
  const toChangeSubscriptionType = toChangeItem?.type?.toLowerCase()

  const currentSubscription: ChangeSubscriptionProps['currentSubscription'] =
    useMemo(() => {
      return {
        id: dataUserSubscription?.currentSubscription?.id,
        subscriptionPlan: {
          id: dataUserSubscription?.subscribePlan?.id,
          name: dataUserSubscription?.subscribePlan?.name,
          price: dataUserSubscription?.subscribePlan?.price,
          type: dataUserSubscription?.subscribePlan?.type,
        },
        paymentMethod: dataUserSubscription?.paymentMethod,
      }
    }, [dataUserSubscription])
  const toChangePlan: ChangeSubscriptionProps['toChangePlan'] = useMemo(() => {
    return {
      id: toChangeItem?.id,
      name: toChangeItem?.name,
      price: toChangeItem?.price,
      type: toChangeItem?.type,
    }
  }, [toChangeItem])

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

  const fetchGetListSubscriptionPlan = useCallback(async () => {
    try {
      const reqData = null
      const result = await callGetListSubscriptionPlan(reqData)
      console.log(`callGetListSubscriptionPlan`, reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      setDataListSubscriptionPlan(data || null)
    } catch (err: any) {
      console.log(`fetchGetListSubscriptionPlan err`, err)
      message.error(err?.message || `Request failed`)
    }
  }, [callGetListSubscriptionPlan])

  const fetchCancelSubscription = useCallback(async () => {
    const msgKey = Date.now().toString()
    try {
      const id = dataUserSubscription?.currentSubscription?.id
      const reqData = {
        id,
      }
      setIsLoadingCancelSubscription(true)
      message.loading({
        key: msgKey,
        content: `Cancelling subscription, please wait patiently`,
        duration: 0,
      })
      const result = await callCancelSubscription(reqData)
      console.log(`callCancelSubscription`, reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      setTimeout(() => {
        setIsLoadingCancelSubscription(false)
        message.success({
          key: msgKey,
          content: `Cancel subscription successfully`,
        })
        onClose(true)
      }, 2000)
    } catch (err: any) {
      console.log(`handleCancel err`, err)
      setIsLoadingCancelSubscription(false)
      message.error({ key: msgKey, content: err?.message || `Request failed` })
    }
  }, [
    dataUserSubscription?.currentSubscription?.id,
    callCancelSubscription,
    onClose,
  ])

  const handleDialogCancel = useCallback(() => {
    onClose(refIsSubscriptionChanged.current)
  }, [onClose])

  const handleChange = () => {
    setIsChange(true)
  }

  const handleCancel = () => {
    fetchCancelSubscription()
  }

  const handleDiscardChange = () => {
    setIsChange(false)
  }

  const handleSelectSubscriptionItem = (id: number) => {
    setToChangeItemId(id)
    setIsCheckedAutoRenewal(true)
  }

  const handleDiscardSelected = () => {
    setToChangeItemId(null)
  }

  const handleManageCreditCards = useCallback(() => {
    onClose(false, true)
  }, [onClose])

  const handleChangeSubscriptionSuccess = () => {
    refIsSubscriptionChanged.current = true
    handleDialogCancel()
  }

  const handleChangeSubscriptionSubmitStatusChange: ChangeSubscriptionProps['onSubmitStatusChange'] =
    useCallback((submitting) => {
      setIsSubmittingChangeSubscription(submitting)
    }, [])

  useEffect(() => {
    if (open) {
      refIsSubscriptionChanged.current = false
      setIsChange(false)
      setToChangeItemId(null)
      setDataUserSubscription(null)
      setDataListSubscriptionPlan(null)

      fetchGetInfoSubscription()
      fetchGetListSubscriptionPlan()
    }
  }, [open, fetchGetInfoSubscription, fetchGetListSubscriptionPlan])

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
        {!isChange && (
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
                  <ArrowLeftOutlined style={{ fontSize: 16, color: '#999' }} />
                </Button>
                <div
                  className={`font-medium text-[18px] leading-[26px] text-black`}
                >{`Manage plan`}</div>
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
                  breakpoints.isDesktop
                    ? `shrink-0 min-w-[400px] h-full overflow-auto`
                    : ``,
                ])}
              >
                <div
                  className={classNames([
                    ``,
                    breakpoints.isMobile ? `px-2 py-3` : `p-6`,
                  ])}
                >
                  <div
                    className={classNames([
                      `flex flex-col`,
                      breakpoints.isMobile ? `gap-3` : `gap-6 px-6`,
                    ])}
                  >
                    <div className={`font-medium`}>{`Your Plan`}</div>
                    <div
                      className={classNames(`flex gap-8`, {
                        [`hidden`]: !dataUserSubscription,
                      })}
                    >
                      <div className={`w-[48px] h-[60px] bg-[#A4DFFF]`}></div>
                      <div className={`flex flex-col gap-4`}>
                        <div
                          className={`font-medium text-[18px] leading-[26px] text-[#262626]`}
                        >
                          {currentSubscriptionName}
                        </div>
                        <ul className={`m-0 pl-5 italic`}>
                          <li>{`${currentSubscriptionFee ? formatMoney(currentSubscriptionFee) : placeholder}/${currentSubscriptionAutoRenewalCycle}`}</li>
                          <li>{`Subscribed since ${currentSubscriptionStartTimeFormatted}`}</li>
                          <li>{`Includes ${placeholder} services`}</li>
                          {currentSubscriptionIsAutoRenewal && (
                            <li>
                              <div className={`flex items-center gap-2`}>
                                <div>{`Automatic Renewal`}</div>
                                <Popover
                                  trigger={['hover', 'click']}
                                  placement="bottom"
                                  title={`Automatic Renewal Info`}
                                  content={
                                    <div>
                                      <div
                                        className={`flex items-center gap-2 cursor-pointer`}
                                        onClick={() => null}
                                      >
                                        <div>{`1. Detailed regulations for automatic renewal >`}</div>
                                      </div>
                                    </div>
                                  }
                                >
                                  <ExclamationCircleOutlined
                                    className={`text-[16px] text-[#999] cursor-pointer`}
                                  />
                                </Popover>
                              </div>
                            </li>
                          )}
                        </ul>
                      </div>
                    </div>
                    {!dataUserSubscription &&
                      isLoadingGetInfoUserSubscription && <Skeleton active />}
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
                  breakpoints.isDesktop ? `flex-auto h-full overflow-auto` : ``,
                ])}
              >
                <div
                  className={classNames([
                    ``,
                    breakpoints.isMobile ? `px-2 py-3` : `p-6`,
                  ])}
                >
                  <div
                    className={classNames([
                      `flex flex-col`,
                      breakpoints.isMobile ? `gap-3` : `gap-6 px-6`,
                    ])}
                  >
                    <div className={`font-medium`}>{`Available actions`}</div>
                    <div className={`flex flex-col gap-4`}>
                      <div
                        className={`p-6 border border-solid border-[#e9e9e9]`}
                      >
                        <div
                          className={classNames([
                            `flex items-center`,
                            breakpoints.isDesktop ? `` : `flex-wrap`,
                            breakpoints.isMobile ? `flex-col gap-6` : `gap-12`,
                          ])}
                        >
                          <div className={`flex-auto flex flex-col gap-3`}>
                            <div className={`flex items-center gap-2`}>
                              <div
                                className={`w-5 h-5 bg-[#EBF4FC] text-[#1296DB] rounded-full flex justify-center items-center`}
                              >
                                <SearchOutlined className={`text-[10px]`} />
                              </div>
                              <div
                                className={`font-medium text-[#333]`}
                              >{`Find a better plan`}</div>
                            </div>
                            <div className={``}>
                              {`Not enough apps in your plan? Monthly payment too high? Let us help you find the right plan for your needs, and make the switch quick and easy.`}
                            </div>
                          </div>
                          <button
                            className={classNames(
                              stylesButton['btn-primary-outlined'],
                              `min-w-[172px]`,
                            )}
                            onClick={handleChange}
                          >{`Change your plan`}</button>
                        </div>
                      </div>
                      {/* <div
                        className={`p-6  border border-solid border-[#e9e9e9]`}
                      >
                        <div className={`flex items-center gap-12`}>
                          <div className={`flex-auto flex flex-col gap-3`}>
                            <div className={`flex items-center gap-2`}>
                              <div
                                className={`w-5 h-5 bg-[#EBF4FC] text-[#1296DB] rounded-full flex justify-center items-center`}
                              >
                                <CloseOutlined className={`text-[8px]`} />
                              </div>
                              <div
                                className={`font-medium text-[#333]`}
                              >{`End your service`}</div>
                            </div>
                            <div className={``}>
                              {`Sometimes you just need to call it quits. We get it.`}
                            </div>
                          </div>
                          <Popconfirm
                            title={`Cancel current subscription?`}
                            okText={`Confirm`}
                            okType="default"
                            cancelButtonProps={{
                              type: 'primary',
                              disabled: isLoadingCancelSubscription,
                            }}
                            onConfirm={handleCancel}
                          >
                            <button
                              className={classNames(
                                stylesButton['btn-discourage'],
                                `min-w-[172px]`,
                              )}
                            >{`Cancel your plan`}</button>
                          </Popconfirm>
                        </div>
                      </div> */}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {isChange && !hasSelectToChangeItem && (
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
                <Button type="text" size="small" onClick={handleDiscardChange}>
                  <ArrowLeftOutlined style={{ fontSize: 16, color: '#999' }} />
                </Button>
                <div
                  className={`font-medium text-[18px] leading-[26px] text-black`}
                >{`Change your plan`}</div>
              </div>
              <Divider className={`m-0`} type="horizontal" />
            </div>
            <div
              className={classNames([
                `flex-auto min-h-0 flex flex-col`,
                // breakpoints.isDesktop ? `px-12` : `overflow-auto`,
                breakpoints.isMobile ? `px-4 overflow-auto` : `px-6`,
              ])}
            >
              <div
                className={`pt-6 font-medium text-[28px] leading-[36px] text-center text-[#262626]`}
              >
                {`Here are some recommended plans for you, `}
                <span>{userInfo?.firstname}</span>
              </div>
              <div
                className={classNames([
                  breakpoints.isMobile ? `` : `flex-auto h-full overflow-auto`,
                ])}
              >
                <div
                  className={classNames([
                    `pt-16 pb-12 flex justify-center items-center gap-10`,
                    breakpoints.isMobile ? `flex-col` : ``,
                  ])}
                >
                  <div
                    className={`px-6 py-10 min-w-[300px] flex flex-col gap-6 text-[14px] leading-[22px] text-[#262626] border border-solid border-[#39B9FF] rounded-[22px]`}
                  >
                    <div className={`flex gap-2.5`}>
                      <div
                        className={`font-semibold text-[36px] leading-[44px] text-[#222]`}
                      >
                        {planMonth
                          ? formatMoney(planMonth?.price, {
                              style: 'currency',
                              currency: 'HKD',
                              minimumFractionDigits: 0,
                            })
                          : placeholder}
                      </div>
                      <div>
                        <div>{`per user`}</div>
                        <div>{`per month`}</div>
                      </div>
                    </div>
                    {isPlanMonthActive ? (
                      <button
                        className={`w-full px-4 py-3 font-semibold text-[18px] leading-[26px] text-[#666] bg-[#EBF4FC] border border-solid border-[#EBF4FC] rounded-[3px]`}
                        disabled
                      >
                        {`Current Plan`}
                      </button>
                    ) : isPlanMonthSelectable ? (
                      <button
                        className={`w-full px-4 py-3 font-semibold text-[18px] leading-[26px] text-white bg-[#39B9FF] border border-solid border-[#39B9FF] rounded-[3px] cursor-pointer`}
                        onClick={() =>
                          handleSelectSubscriptionItem(
                            SubscriptionsPlans[SUBSCRIPTION_PLAN_KEY_MONTH].id,
                          )
                        }
                      >
                        {`Select Plan`}
                      </button>
                    ) : null}
                    <div>
                      <div className={`flex flex-col gap-3`}>
                        <div className={``}>
                          <div className={`font-semibold`}>
                            {`Features`.toUpperCase()}
                          </div>
                          <div
                            className={``}
                          >{`Everything in our plan plus......`}</div>
                        </div>
                        <div className={`flex flex-col gap-2`}>
                          <div className={`flex items-center gap-2`}>
                            <div
                              className={`w-4 h-4 bg-[#39B9FF] text-white rounded-full flex justify-center items-center`}
                            >
                              <CheckOutlined className={`text-[8px]`} />
                            </div>
                            <div>{`Everything in our plan plus`}</div>
                          </div>
                          <div className={`flex items-center gap-2`}>
                            <div
                              className={`w-4 h-4 bg-[#39B9FF] text-white rounded-full flex justify-center items-center`}
                            >
                              <CheckOutlined className={`text-[8px]`} />
                            </div>
                            <div>{`Everything in our plan plus`}</div>
                          </div>
                          <div className={`flex items-center gap-2`}>
                            <div
                              className={`w-4 h-4 bg-[#39B9FF] text-white rounded-full flex justify-center items-center`}
                            >
                              <CheckOutlined className={`text-[8px]`} />
                            </div>
                            <div>{`Everything in our plan plus`}</div>
                          </div>
                          <div className={`flex items-center gap-2`}>
                            <div
                              className={`w-4 h-4 bg-[#39B9FF] text-white rounded-full flex justify-center items-center`}
                            >
                              <CheckOutlined className={`text-[8px]`} />
                            </div>
                            <div>{`Everything in our plan plus`}</div>
                          </div>
                          <div className={`flex items-center gap-2`}>
                            <div
                              className={`w-4 h-4 bg-[#39B9FF] text-white rounded-full flex justify-center items-center`}
                            >
                              <CheckOutlined className={`text-[8px]`} />
                            </div>
                            <div>{`Everything in our plan plus`}</div>
                          </div>
                          <div className={`flex items-center gap-2`}>
                            <div
                              className={`w-4 h-4 bg-[#39B9FF] text-white rounded-full flex justify-center items-center`}
                            >
                              <CheckOutlined className={`text-[8px]`} />
                            </div>
                            <div>{`Everything in our plan plus`}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    className={classNames([
                      `px-6 pt-6 pb-10 min-w-[300px] flex flex-col gap-4 items-start text-[14px] leading-[22px] text-white bg-[#39B9FF] border border-solid border-[#39B9FF] rounded-[22px]`,
                      breakpoints.isMobile ? `-order-last` : ``,
                    ])}
                    style={{ transform: `scale(1.05)` }}
                  >
                    <div
                      className={`px-3 py-1 font-semibold bg-[#1CA8F5] rounded-2xl`}
                    >
                      {`Most Popular`}
                    </div>
                    <div className={`w-full flex flex-col gap-6 items-stretch`}>
                      <div className={`flex gap-2.5`}>
                        <div
                          className={`font-semibold text-[36px] leading-[44px] text-white`}
                        >
                          {planYear
                            ? formatMoney(planYear?.price, {
                                style: 'currency',
                                currency: 'HKD',
                                minimumFractionDigits: 0,
                              })
                            : placeholder}
                        </div>
                        <div>
                          <div>{`per user`}</div>
                          <div>{`per year`}</div>
                        </div>
                      </div>
                      {isPlanYearActive ? (
                        <button
                          className={`w-full px-4 py-3 font-semibold text-[18px] leading-[26px] text-white bg-[#2CADF4] border border-solid border-[#39B9FF] rounded-[3px]`}
                          disabled
                        >
                          {`Current Plan`}
                        </button>
                      ) : isPlanYearSelectable ? (
                        <button
                          className={`w-full px-4 py-3 font-semibold text-[18px] leading-[26px] text-black bg-[#FCD124] border border-solid border-[#FFFFFFD9] rounded-[3px] cursor-pointer`}
                          onClick={() =>
                            handleSelectSubscriptionItem(
                              SubscriptionsPlans[SUBSCRIPTION_PLAN_KEY_YEAR].id,
                            )
                          }
                        >
                          {`Select Plan`}
                        </button>
                      ) : null}
                      <div>
                        <div className={`flex flex-col gap-3`}>
                          <div className={``}>
                            <div className={`font-semibold`}>
                              {`Features`.toUpperCase()}
                            </div>
                            <div
                              className={``}
                            >{`Everything in our plan plus......`}</div>
                          </div>
                          <div className={`flex flex-col gap-2`}>
                            <div className={`flex items-center gap-2`}>
                              <div
                                className={`w-4 h-4 bg-[#FCD124] text-white rounded-full flex justify-center items-center`}
                              >
                                <CheckOutlined className={`text-[8px]`} />
                              </div>
                              <div>{`Everything in our plan plus`}</div>
                            </div>
                            <div className={`flex items-center gap-2`}>
                              <div
                                className={`w-4 h-4 bg-[#FCD124] text-white rounded-full flex justify-center items-center`}
                              >
                                <CheckOutlined className={`text-[8px]`} />
                              </div>
                              <div>{`Everything in our plan plus`}</div>
                            </div>
                            <div className={`flex items-center gap-2`}>
                              <div
                                className={`w-4 h-4 bg-[#FCD124] text-white rounded-full flex justify-center items-center`}
                              >
                                <CheckOutlined className={`text-[8px]`} />
                              </div>
                              <div>{`Everything in our plan plus`}</div>
                            </div>
                            <div className={`flex items-center gap-2`}>
                              <div
                                className={`w-4 h-4 bg-[#FCD124] text-white rounded-full flex justify-center items-center`}
                              >
                                <CheckOutlined className={`text-[8px]`} />
                              </div>
                              <div>{`Everything in our plan plus`}</div>
                            </div>
                            <div className={`flex items-center gap-2`}>
                              <div
                                className={`w-4 h-4 bg-[#FCD124] text-white rounded-full flex justify-center items-center`}
                              >
                                <CheckOutlined className={`text-[8px]`} />
                              </div>
                              <div>{`Everything in our plan plus`}</div>
                            </div>
                            <div className={`flex items-center gap-2`}>
                              <div
                                className={`w-4 h-4 bg-[#FCD124] text-white rounded-full flex justify-center items-center`}
                              >
                                <CheckOutlined className={`text-[8px]`} />
                              </div>
                              <div>{`Everything in our plan plus`}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    className={`px-6 py-10 min-w-[300px] flex flex-col gap-6 text-[14px] leading-[22px] text-[#262626] border border-solid border-[#39B9FF] rounded-[22px]`}
                  >
                    <div className={`flex gap-2.5`}>
                      <div
                        className={`font-semibold text-[36px] leading-[44px] text-[#222]`}
                      >
                        {planQuarter
                          ? formatMoney(planQuarter?.price, {
                              style: 'currency',
                              currency: 'HKD',
                              minimumFractionDigits: 0,
                            })
                          : placeholder}
                      </div>
                      <div>
                        <div>{`per user`}</div>
                        <div>{`per season`}</div>
                      </div>
                    </div>
                    {isPlanQuarterActive ? (
                      <button
                        className={`w-full px-4 py-3 font-semibold text-[18px] leading-[26px] text-[#666] bg-[#EBF4FC] border border-solid border-[#EBF4FC] rounded-[3px]`}
                        disabled
                      >
                        {`Current Plan`}
                      </button>
                    ) : isPlanQuarterSelectable ? (
                      <button
                        className={`w-full px-4 py-3 font-semibold text-[18px] leading-[26px] text-white bg-[#39B9FF] border border-solid border-[#39B9FF] rounded-[3px] cursor-pointer`}
                        onClick={() =>
                          handleSelectSubscriptionItem(
                            SubscriptionsPlans[SUBSCRIPTION_PLAN_KEY_QUARTER]
                              .id,
                          )
                        }
                      >
                        {`Select Plan`}
                      </button>
                    ) : null}
                    <div>
                      <div className={`flex flex-col gap-3`}>
                        <div className={``}>
                          <div className={`font-semibold`}>
                            {`Features`.toUpperCase()}
                          </div>
                          <div
                            className={``}
                          >{`Everything in our plan plus......`}</div>
                        </div>
                        <div className={`flex flex-col gap-2`}>
                          <div className={`flex items-center gap-2`}>
                            <div
                              className={`w-4 h-4 bg-[#39B9FF] text-white rounded-full flex justify-center items-center`}
                            >
                              <CheckOutlined className={`text-[8px]`} />
                            </div>
                            <div>{`Everything in our plan plus`}</div>
                          </div>
                          <div className={`flex items-center gap-2`}>
                            <div
                              className={`w-4 h-4 bg-[#39B9FF] text-white rounded-full flex justify-center items-center`}
                            >
                              <CheckOutlined className={`text-[8px]`} />
                            </div>
                            <div>{`Everything in our plan plus`}</div>
                          </div>
                          <div className={`flex items-center gap-2`}>
                            <div
                              className={`w-4 h-4 bg-[#39B9FF] text-white rounded-full flex justify-center items-center`}
                            >
                              <CheckOutlined className={`text-[8px]`} />
                            </div>
                            <div>{`Everything in our plan plus`}</div>
                          </div>
                          <div className={`flex items-center gap-2`}>
                            <div
                              className={`w-4 h-4 bg-[#39B9FF] text-white rounded-full flex justify-center items-center`}
                            >
                              <CheckOutlined className={`text-[8px]`} />
                            </div>
                            <div>{`Everything in our plan plus`}</div>
                          </div>
                          <div className={`flex items-center gap-2`}>
                            <div
                              className={`w-4 h-4 bg-[#39B9FF] text-white rounded-full flex justify-center items-center`}
                            >
                              <CheckOutlined className={`text-[8px]`} />
                            </div>
                            <div>{`Everything in our plan plus`}</div>
                          </div>
                          <div className={`flex items-center gap-2`}>
                            <div
                              className={`w-4 h-4 bg-[#39B9FF] text-white rounded-full flex justify-center items-center`}
                            >
                              <CheckOutlined className={`text-[8px]`} />
                            </div>
                            <div>{`Everything in our plan plus`}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {isChange && hasSelectToChangeItem && (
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
                <Button
                  type="text"
                  size="small"
                  onClick={handleDiscardSelected}
                >
                  <ArrowLeftOutlined style={{ fontSize: 16, color: '#999' }} />
                </Button>
                <div
                  className={`font-medium text-[18px] leading-[26px] text-black`}
                >{`Change your plan`}</div>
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
                  breakpoints.isDesktop
                    ? `shrink-0 min-w-[540px] h-full overflow-auto`
                    : ``,
                ])}
              >
                <div
                  className={classNames([
                    ``,
                    breakpoints.isMobile ? `px-2 py-3` : `p-6`,
                  ])}
                >
                  <div
                    className={classNames([
                      `flex flex-col`,
                      breakpoints.isMobile ? `gap-3` : `gap-6 pl-6 pr-12`,
                    ])}
                  >
                    <div className={`font-medium`}>{`Summary`}</div>
                    <div
                      className={classNames(
                        `flex`,
                        breakpoints.isMobile ? `gap-4` : `gap-8`,
                      )}
                    >
                      <div className={`w-[48px] h-[60px] bg-[#A4DFFF]`}></div>
                      <div
                        className={classNames(
                          `flex-auto flex flex-col`,
                          breakpoints.isMobile ? `gap-3` : `gap-6`,
                        )}
                      >
                        <div className={`flex flex-col gap-1`}>
                          <div
                            className={`flex items-center gap-1 font-medium text-[18px] leading-[26px] text-[#262626]`}
                          >
                            <div className={`flex-auto`}>
                              {toChangeItem?.name}
                            </div>
                            <div>{`${toChangeSubscriptionFeeFormatted}/${toChangeSubscriptionType}`}</div>
                          </div>
                          <div>{`${toChangeSubscriptionType} plan，Pay every ${toChangeSubscriptionType}`}</div>
                        </div>
                        <Divider className={`m-0`} type="horizontal" />
                        <div className={`flex flex-col gap-1`}>
                          <div
                            className={`flex items-center gap-1 font-medium text-[18px] leading-[26px] text-[#262626]`}
                          >
                            <div className={`flex-auto`}>{`Subtotal`}</div>
                            <div>{`${toChangeSubscriptionFeeFormatted}/${toChangeSubscriptionType}`}</div>
                          </div>
                          {/* <div>
                            <button
                              className={classNames(
                                stylesButton['btn-link'],
                                `p-0`,
                              )}
                              onClick={() => null}
                            >{`Coupon`}</button>
                          </div> */}
                        </div>
                        <Divider className={`m-0`} type="horizontal" />
                        <div
                          className={`flex items-center gap-1 font-medium text-[18px] leading-[26px] text-[#262626]`}
                        >
                          <div className={`flex-auto`}>{`Amount Due`}</div>
                          <div>{`${toChangeSubscriptionFeeFormatted}/${toChangeSubscriptionType}`}</div>
                        </div>
                        {currentSubscriptionIsAutoRenewal && (
                          <>
                            <Divider className={`m-0`} type="horizontal" />
                            <div>
                              <ul
                                className={`m-0 pl-5 text-[14px] leading-[22px]`}
                              >
                                <li>{`Automatic Renewal`}</li>
                              </ul>
                            </div>
                            {/* <div>
                          <Checkbox
                            checked={isCheckedAutoRenewal}
                            onChange={(e) =>
                              setIsCheckedAutoRenewal(e.target.checked)
                            }
                          >{`Automatic Renewal`}</Checkbox>
                        </div> */}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {breakpoints.isMobile ? (
                <Divider className={`m-0`} type="horizontal" />
              ) : (
                <Divider className={`m-0 h-full`} type="vertical" />
              )}
              <div
                className={classNames([
                  `flex-auto`,
                  breakpoints.isDesktop ? `h-full overflow-auto` : ``,
                ])}
              >
                <div
                  className={classNames([
                    ``,
                    breakpoints.isMobile ? `px-2 py-3` : `p-6`,
                  ])}
                >
                  <div
                    className={classNames([
                      `max-w-[480px] mx-auto`,
                      // breakpoints.isMobile ? `` : `px-12`,
                    ])}
                  >
                    <ChangeSubscription
                      currentSubscription={currentSubscription}
                      toChangePlan={toChangePlan}
                      onSuccess={handleChangeSubscriptionSuccess}
                      onSubmitStatusChange={
                        handleChangeSubscriptionSubmitStatusChange
                      }
                      onManageCreditCards={handleManageCreditCards}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        <LoadingOverlay
          isLoading={
            isLoadingGetInfoUserSubscription ||
            isLoadingGetListSubscriptionPlan ||
            isLoadingCancelSubscription ||
            isSubmittingChangeSubscription
            // isLoadingChangeSubscription
          }
        />
      </div>
    </Modal>
  )
}
