import React from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import Image from 'next/image'
import imgCover from '~/assets/images/plan-usage-cover.png'
import classNames from 'classnames'
import { Progress } from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import {
  appStudentPlatformActions,
  selectAppStudentPlatform,
} from '~/redux/appStudentPlatform/slice'
import { intervalToDuration } from 'date-fns'
import { SubscriptionUsage } from '~/constant/app'
import PreviewControlVisible from '../PreviewControlVisible'

const placeholder = '-'

const PlanUsageMeter = () => {
  const dispatch = useDispatch()

  const { subscriptionPlanUsage, subscriptionPlans, subscriptionDetail } =
    useSelector(selectAppStudentPlatform)
  const { used, total } = subscriptionPlanUsage

  const percentUsed = [used, total].every((v) => 'number' === typeof v)
    ? (used as number) / (total as number)
    : 0
  const percent = Number.parseInt(
    (percentUsed * 100 < 1
      ? Math.ceil(percentUsed * 100)
      : percentUsed * 100 > 99
        ? Math.floor(percentUsed * 100)
        : percentUsed * 100
    ).toFixed(0),
  )
  const percentFormatted = `${percent}%`

  const usedTimeDuration =
    'number' === typeof used
      ? intervalToDuration({
          start: new Date(0),
          end: new Date(used * 1000),
        })
      : null
  const usedTimeFormatted = usedTimeDuration
    ? `${usedTimeDuration.hours} : ${usedTimeDuration.minutes} : ${usedTimeDuration.seconds}`
    : placeholder
  const totalTimeDuration =
    'number' === typeof total
      ? intervalToDuration({ start: new Date(0), end: new Date(total * 1000) })
      : null
  const totalTimeMaxUnit = totalTimeDuration
    ? (['days', 'hours', 'minutes', 'seconds'] as (keyof Duration)[]).find(
        (k) => totalTimeDuration[k],
      )
    : null
  const totalTimeFormatted =
    totalTimeDuration && totalTimeMaxUnit
      ? `${totalTimeDuration[totalTimeMaxUnit]} ${totalTimeMaxUnit}`
      : placeholder

  const scoreColor = Object.values(SubscriptionUsage).find(
    ({ min, max }) =>
      percentUsed < (max as number) || percentUsed >= (min as number),
  )?.color

  // const isShowUpgrade =
  //   subscriptionPlans
  //     ?.toSorted((a, b) => b.price - a.price)
  //     ?.findIndex(
  //       ({ id }) => subscriptionDetail?.currentSubscription?.productId === id,
  //     ) !== 0
  const isShowUpgrade = false

  const handleUpgrade = () => {
    dispatch(appStudentPlatformActions.setPlanUsageDialogProps({ open: true }))
  }

  return (
    <div
      className={classNames(
        `flex items-center gap-2 h-[84px] bg-[#fff] rounded-[16px] overflow-hidden`,
        styles.container,
      )}
    >
      <div className={classNames(styles.imageWrapper)}>
        <Image
          className={`absolute bottom-0 left-0 w-full`}
          width={180}
          src={imgCover}
          alt=""
        />
      </div>
      <div className={`flex-auto`}>
        <div
          className={`pt-3 pr-3 flex flex-col justify-center items-center gap-1`}
        >
          <div className={`w-5/6 flex items-center gap-3`}>
            <div className={`flex-auto`}>
              <div className={`flex items-center gap-3`}>
                <div className={classNames(`flex-auto`, styles.progress)}>
                  <Progress percent={percent} type="line" />
                </div>
                <div
                  className={`text-[16px] font-bold leading-none`}
                  style={{ color: scoreColor }}
                >
                  {percentFormatted}
                </div>
              </div>
            </div>
          </div>
          <div className={`flex justify-center items-center gap-2`}>
            <div
              className={styles.label}
            >{`Used ${usedTimeFormatted} / Total ${totalTimeFormatted}`}</div>
            {/* <ExclamationCircleOutlined /> */}
          </div>
        </div>
      </div>
      {isShowUpgrade && (
        <PreviewControlVisible>
          <div className={`pr-[16px] *:min-w-[164px]`}>
            <button
              className={stylesButton['btn-upgrade']}
              onClick={handleUpgrade}
            >{`Upgrade`}</button>
          </div>
        </PreviewControlVisible>
      )}
    </div>
  )
}

export default PlanUsageMeter
