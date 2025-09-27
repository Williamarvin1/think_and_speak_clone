import React, {
  ReactElement,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import Head from 'next/head'
import { NextPageWithLayout } from '~/pages/_app'
import { Button, Divider, message, Skeleton, Table } from 'antd'
import { useSelector } from 'react-redux'
import { capitalize } from 'lodash'
import { format, parse } from 'date-fns'
import { CalendarOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import MasterCardIcon from '~/assets/icons/MasterCardIcon'
import {
  GetInfoSubscriptionResponse,
  GetListSubscriptionOrderResponse,
  useCallGenerateOrderReceipt,
  useCallGetInfoUserSubscription,
  useCallGetListSubscriptionOrder,
} from '~/api/call/studentPlatform/callSubscriptionApi'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import CreateSubscriptionDialog from '~/pageComponents/settings/CreateSubcriptionDialog'
import ChangeSubscriptionDialog from '~/pageComponents/settings/ChangeSubscriptionDialog'
import ManagePaymentMethodDialog from '~/pageComponents/settings/ManagePaymentMethodDialog'
import { formatMoney } from '~/utils/utils'
import classNames from 'classnames'
import TurnOffAutoRenewalDialog from '~/pageComponents/settings/TurnOffAutoRenewalDialog'
import TurnOnAutoRenewalDialog from '~/pageComponents/settings/TurnOnAutoRenewalDialog'
import useBreakpoints from '~/hooks/useBreakpoints'
import PreviewControlVisible from '~/components/StudentLayout/PreviewControlVisible'
import { APP_TITLE } from '~/constant/app'
import PageLayout from '~/components/StudentLayout/PageLayout'

const pageTitle = 'Billing'
const placeholder = '-'

type ListItem = GetInfoSubscriptionResponse['data']['payments'][number]

interface Props {}

const SubscriptionSettingPage: NextPageWithLayout<Props> = () => {
  const breakpoints = useBreakpoints()

  const { userInfo, isPreviewing, isBeforeLoadDataProcessDone } = useSelector(
    selectAppStudentPlatform,
  )

  const [isCreateSubscriptionDialogOpen, setIsCreateSubscriptionDialogOpen] =
    useState(false)
  const [isChangeSubscriptionDialogOpen, setIsChangeSubscriptionDialogOpen] =
    useState(false)
  const [isManagePaymentMethodDialogOpen, setIsManagePaymentMethodDialogOpen] =
    useState(false)
  const [isTurnOffAutoRenewalDialogOpen, setIsTurnOffAutoRenewalDialogOpen] =
    useState(false)
  const [isTurnOnAutoRenewalDialogOpen, setIsTurnOnAutoRenewalDialogOpen] =
    useState(false)

  const {
    call: callGetInfoUserSubscription,
    isLoading: isLoadingGetInfoUserSubscription,
    data: dataUserSubscription,
  } = useCallGetInfoUserSubscription()
  // const {
  //   call: callGetListOrder,
  //   isLoading: isLoadingGetListOrder,
  //   data: dataListOrder,
  // } = useCallGetListSubscriptionOrder()
  const {
    call: callGenerateOrderReceipt,
    isLoading: isLoadingGenerateOrderReceipt,
  } = useCallGenerateOrderReceipt()

  const userName = [
    capitalize(userInfo?.firstname || ''),
    capitalize(userInfo?.lastname || ''),
  ]
    .filter((v) => v)
    .join(' ')
  const userNameCap = [userInfo?.lastname, userInfo?.firstname]
    .filter((v) => !!v?.trim())[0]
    ?.slice(0, 1)
    ?.toUpperCase()
  // const userAvatarText = capitalize(
  //   userInfo?.lastname?.[0] || userInfo?.firstname?.[0] || '',
  // )
  const userAvatarText = userNameCap || ''
  const userEmail = userInfo?.email

  const isUserSubscribed = !!dataUserSubscription?.currentSubscription?.id
  const isUserAutoRenewal =
    !!dataUserSubscription?.currentSubscription?.autoCycle
  const subscriptionPlanName = dataUserSubscription?.subscribePlan?.name
  const subscriptionStartTime =
    dataUserSubscription?.currentSubscription?.startDate
  const subscriptionEndTime = dataUserSubscription?.currentSubscription?.endDate
  const subscriptionStartTimeFormatted = subscriptionStartTime
    ? format(
        parse(subscriptionStartTime, `yyyy-MM-dd'T'HH:mm:ss`, new Date()),
        'LLL d, yyyy',
      )
    : null
  const subscriptionEndTimeFormatted = subscriptionEndTime
    ? format(
        parse(subscriptionEndTime, `yyyy-MM-dd'T'HH:mm:ss`, new Date()),
        'LLL d, yyyy',
      )
    : null
  const paymentCurrency = dataUserSubscription?.subscribePlan?.currency
  const nextPaymentFee = dataUserSubscription?.subscribePlan?.price
  const nextPaymentTimeFormatted = subscriptionEndTimeFormatted
  const paymentCardLast4 = dataUserSubscription?.paymentMethod?.last4

  const listBilling = useMemo(() => {
    return dataUserSubscription?.payments?.toReversed()
  }, [dataUserSubscription?.payments])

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

  // const fetchGetListOrder = useCallback(async () => {
  //   try {
  //     const reqData = null
  //     const result = await callGetListOrder(reqData)
  //     console.log(`callGetListOrder`, reqData, result)
  //     const { statusCode, data, error } = result ?? {}
  //     if (200 !== statusCode) {
  //       throw new Error(error?.message)
  //     }
  //   } catch (err: any) {
  //     console.log(`fetchGetListOrder err`, err)
  //     message.error(err?.message || `Request failed`)
  //   }
  // }, [callGetListOrder])

  const handleBillingDownloadReceipt = async (item: ListItem) => {
    try {
      const reqData = {
        userId: userInfo?.id,
        subscriptionId: dataUserSubscription?.currentSubscription?.id,
        paymentId: item?.id,
      }
      const result = await callGenerateOrderReceipt(reqData)
      console.log('callGenerateOrderReceipt', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode || !data) {
        throw new Error(error?.message)
      }
      window.open(data, '_blank')
    } catch (err: any) {
      message.error(err?.message || `Request failed`)
    }
  }

  const handleAddSubscription = () => {
    setIsCreateSubscriptionDialogOpen(true)
  }

  const handleChangeSubscription = () => {
    setIsChangeSubscriptionDialogOpen(true)
  }

  const handleChangePaymentCard = () => {
    setIsManagePaymentMethodDialogOpen(true)
  }

  const handleTurnOnAutoRenewal = () => {
    setIsTurnOnAutoRenewalDialogOpen(true)
  }

  const handleTurnOffAutoRenewal = () => {
    setIsTurnOffAutoRenewalDialogOpen(true)
  }

  const handleCreateSubscriptionClose = useCallback(
    (paymentSuccess: boolean) => {
      setIsCreateSubscriptionDialogOpen(false)
      if (paymentSuccess) {
        fetchGetInfoSubscription()
        return
      }
    },
    [fetchGetInfoSubscription],
  )

  const handleChangeSubscriptionClose = useCallback(
    (subscriptionStatusChanged: boolean, turnToManageCreditCards?: boolean) => {
      setIsChangeSubscriptionDialogOpen(false)
      if (subscriptionStatusChanged) {
        fetchGetInfoSubscription()
        return
      }
      if (turnToManageCreditCards) {
        setIsManagePaymentMethodDialogOpen(true)
      }
    },
    [fetchGetInfoSubscription],
  )

  const handleManagePaymentMethodClose = useCallback(
    (subscriptionStatusChanged: boolean) => {
      setIsManagePaymentMethodDialogOpen(false)
      if (subscriptionStatusChanged) {
        fetchGetInfoSubscription()
        return
      }
    },
    [fetchGetInfoSubscription],
  )

  const handleTurnOffAutoRenewalDialogClose = useCallback(
    (subscriptionStatusChanged: boolean) => {
      setIsTurnOffAutoRenewalDialogOpen(false)
      if (subscriptionStatusChanged) {
        fetchGetInfoSubscription()
        return
      }
    },
    [fetchGetInfoSubscription],
  )

  const handleTurnOnAutoRenewalDialogClose = useCallback(
    (subscriptionStatusChanged: boolean, turnToManageCreditCards?: boolean) => {
      setIsTurnOnAutoRenewalDialogOpen(false)
      if (subscriptionStatusChanged) {
        fetchGetInfoSubscription()
        return
      }
      if (turnToManageCreditCards) {
        setIsManagePaymentMethodDialogOpen(true)
      }
    },
    [fetchGetInfoSubscription],
  )

  useEffect(() => {
    if (!isBeforeLoadDataProcessDone) {
      return
    }

    fetchGetInfoSubscription()
  }, [fetchGetInfoSubscription, isBeforeLoadDataProcessDone])

  // useEffect(() => {
  //   if (isUserSubscribed) {
  //     fetchGetListOrder()
  //   }
  // }, [isUserSubscribed, fetchGetListOrder])

  return (
    <PageLayout>
      <div className={styles.page}>
        <div className={styles.pageTitle}>{pageTitle}</div>
        <div className={styles.pageMainLayout}>
          <div
            className={classNames(
              `flex gap-4 min-h-[330px]`,
              breakpoints.isMobile ? `flex-col *:w-auto` : ``,
            )}
          >
            <div className={styles.userProfile}>
              <div className={styles.layout}>
                <div className={styles.userAvatar}>
                  {userAvatarText || placeholder}
                </div>
                <div className={styles.userInfoLayout}>
                  <div className={styles.userName}>
                    {userName || placeholder}
                  </div>
                  <div className={styles.userEmail}>
                    {userEmail || placeholder}
                  </div>
                </div>
              </div>
            </div>
            <div className={`flex-auto`}>
              <div className={`${styles.panel} h-full`}>
                {isLoadingGetInfoUserSubscription ? (
                  <Skeleton active={true} paragraph={{ rows: 3 }} />
                ) : isUserSubscribed ? (
                  <div className={`flex flex-col h-full`}>
                    <div
                      className={classNames(
                        `flex items-center gap-2`,
                        breakpoints.isDesktop ? `` : `flex-wrap`,
                      )}
                    >
                      <div
                        className={`flex-auto ${styles.desc} flex flex-col gap-4`}
                      >
                        <div className={`flex flex-col gap-2`}>
                          <div
                            className={styles.descTitle}
                          >{`Current Plan`}</div>
                          <div className={`flex items-center gap-2`}>
                            <div className={styles.primary}>
                              {subscriptionPlanName || placeholder}
                            </div>
                            {/* <div
                            className={styles.secondary}
                          >{`(1 year seat)`}</div> */}
                          </div>
                        </div>
                        <div className={`flex items-center gap-2`}>
                          <CalendarOutlined
                            style={{ fontSize: 16, color: '#444' }}
                          />
                          <div>
                            {subscriptionStartTimeFormatted} -{' '}
                            {subscriptionEndTimeFormatted}
                          </div>
                        </div>
                        {isUserAutoRenewal ? (
                          <div
                            className={classNames(
                              `flex items-center gap-2`,
                              breakpoints.isDesktop ? `` : `flex-wrap`,
                            )}
                          >
                            <div
                              className={styles.secondary}
                            >{`Next Payment: ${'number' === typeof nextPaymentFee ? formatMoney(nextPaymentFee) : placeholder} on ${nextPaymentTimeFormatted}`}</div>
                            <PreviewControlVisible>
                              <button
                                className={classNames(
                                  stylesButton['btn-link-discourage'],
                                  `p-0 text-[13px] leading-[24px] min-h-[24px]`,
                                )}
                                onClick={handleTurnOffAutoRenewal}
                              >{`Cancel Automatic Renewal`}</button>
                            </PreviewControlVisible>
                          </div>
                        ) : (
                          <div className={``}>
                            <PreviewControlVisible>
                              <button
                                className={classNames(
                                  stylesButton['btn-link-success'],
                                  `p-0 font-medium text-[15px] leading-24px min-h-[24px]`,
                                )}
                                onClick={handleTurnOnAutoRenewal}
                              >{`Turn on automatic renewal`}</button>{' '}
                              <span>{`and enjoy the best benefits freely.`}</span>
                            </PreviewControlVisible>
                          </div>
                        )}
                      </div>
                      {/* <PreviewControlVisible>
                      <div>
                        <button
                          className={`${stylesButton['btn-primary-gradient']}`}
                          style={{ minWidth: 240 }}
                          onClick={handleChangeSubscription}
                        >{`Manage Subscription`}</button>
                      </div>
                    </PreviewControlVisible> */}
                    </div>
                    <div className={`flex-auto flex items-center`}>
                      <Divider type="horizontal" />
                    </div>
                    <div
                      className={classNames(
                        `flex items-center gap-2`,
                        breakpoints.isDesktop ? `` : `flex-wrap`,
                      )}
                    >
                      <div
                        className={`flex-auto ${styles.desc} flex flex-col gap-4`}
                      >
                        <div
                          className={styles.descTitle}
                        >{`Payment Method`}</div>
                        <div className={`flex items-center gap-2`}>
                          <MasterCardIcon />
                          <div className={styles.bold}>
                            {paymentCardLast4
                              ? `****${paymentCardLast4}`
                              : placeholder}
                          </div>
                        </div>
                      </div>
                      <PreviewControlVisible>
                        <div>
                          <button
                            className={classNames(
                              stylesButton['btn-plain'],
                              `min-w-[${breakpoints.isMobile ? `180px` : `240px`}]`,
                            )}
                            onClick={handleChangePaymentCard}
                          >{`Change Card`}</button>
                        </div>
                      </PreviewControlVisible>
                    </div>
                  </div>
                ) : (
                  <div className={`${styles.desc} flex flex-col gap-4`}>
                    <div
                      className={styles.descTitleSecondary}
                    >{`Subscription`}</div>
                    <div className={`flex items-center gap-2`}>
                      <ExclamationCircleOutlined
                        style={{ fontSize: 16, color: '#444' }}
                      />
                      <div>{`You're not currently subscribed to any plan.`}</div>
                      <PreviewControlVisible>
                        <button
                          className={`${stylesButton['btn-link']} p-0`}
                          onClick={handleAddSubscription}
                        >{`Choose a plan to get started.`}</button>
                      </PreviewControlVisible>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          {isUserSubscribed && (
            <div className={styles.panel}>
              <div className={styles.listLayout}>
                <div className={styles.listTitle}>{`Billing History`}</div>
                <div className={styles.list}>
                  <Table<ListItem>
                    scroll={{ x: true }}
                    bordered={false}
                    tableLayout="fixed"
                    rowKey={'paymentIntentId'}
                    dataSource={listBilling}
                    pagination={false}
                    columns={[
                      {
                        dataIndex: 'DATE',
                        title: 'DATE',
                        align: 'left',
                        width: '25%',
                        render(value, record, index) {
                          try {
                            return format(
                              parse(
                                record['paymentDate'] || '',
                                `yyyy-MM-dd'T'HH:mm:ss`,
                                new Date(),
                              ),
                              'yyyy.MM.dd hh:mm',
                            )
                          } catch (err) {
                            return placeholder
                          }
                        },
                      },
                      {
                        dataIndex: 'TYPE',
                        title: 'TYPE',
                        align: 'left',
                        width: '20%',
                        render(value, record, index) {
                          return record['type'] || placeholder
                        },
                      },
                      {
                        dataIndex: 'TRANSACTION ID',
                        title: 'TRANSACTION ID',
                        align: 'left',
                        width: '30%',
                        render(value, record, index) {
                          return record['paymentIntentId']
                        },
                      },
                      {
                        dataIndex: 'PRICE',
                        title: 'PRICE',
                        align: 'left',
                        width: '15%',
                        render(value, record, index) {
                          // return [
                          //   record['currency']?.toUpperCase(),
                          //   record['paymentAmount']?.toLocaleString(),
                          // ].join(' ')
                          return 'number' === typeof record['paymentAmount']
                            ? formatMoney(record['paymentAmount'])
                            : placeholder
                        },
                      },
                      {
                        dataIndex: 'RECEIPT',
                        title: 'RECEIPT',
                        align: 'left',
                        width: '10%',
                        hidden: isPreviewing,
                        render(value, record, index) {
                          return (
                            <button
                              className={`${stylesButton['btn-link']} p-0`}
                              onClick={() =>
                                handleBillingDownloadReceipt(record)
                              }
                            >{`Download`}</button>
                          )
                        },
                      },
                    ]}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
        {isCreateSubscriptionDialogOpen && (
          <CreateSubscriptionDialog
            open={isCreateSubscriptionDialogOpen}
            onClose={handleCreateSubscriptionClose}
          />
        )}
        <ChangeSubscriptionDialog
          open={isChangeSubscriptionDialogOpen}
          onClose={handleChangeSubscriptionClose}
        />
        <ManagePaymentMethodDialog
          open={isManagePaymentMethodDialogOpen}
          onClose={handleManagePaymentMethodClose}
        />
        <TurnOffAutoRenewalDialog
          open={isTurnOffAutoRenewalDialogOpen}
          onClose={handleTurnOffAutoRenewalDialogClose}
        />
        <TurnOnAutoRenewalDialog
          open={isTurnOnAutoRenewalDialogOpen}
          onClose={handleTurnOnAutoRenewalDialogClose}
        />
      </div>
    </PageLayout>
  )
}

SubscriptionSettingPage.getLayout = (children) => {
  return (
    <StudentLayout>
      <Head>
        <title>
          {APP_TITLE} - {pageTitle}
        </title>
      </Head>
      {children}
    </StudentLayout>
  )
}

export default SubscriptionSettingPage
