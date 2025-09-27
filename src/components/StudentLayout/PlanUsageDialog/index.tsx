import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Flex, message, Modal } from 'antd'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { useSelector } from 'react-redux'
import { useDispatch } from 'react-redux'
import { selectWords, wordsAction } from '~/redux/words/slice'
import { formatRecordingDuration } from '~/utils/utils'
import { CaretRightFilled, PauseOutlined } from '@ant-design/icons'
import colors from '~/styles/theme/theme.module.scss'
import Slider from 'react-slider'
import ScoreIcon from '~/assets/icons/ScoreIcon'
import { motion } from 'motion/react'
import { easeQuadInOut } from 'd3-ease'
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'
import { intervalToDuration, parse } from 'date-fns'
import classNames from 'classnames'
import {
  appStudentPlatformActions,
  selectAppStudentPlatform,
} from '~/redux/appStudentPlatform/slice'
import GradientSVG from '~/components/GradientSVG'
import { useRouter } from 'next/router'
import { SubscriptionUsage } from '~/constant/app'
import PreviewControlVisible from '../PreviewControlVisible'
import AnimatedProgressProvider from '~/components/AnimatedProgressProvider'

const placeholder = '-'

export interface PlanUsageDialogProps {}

const PlanUsageDialog = ({}: PlanUsageDialogProps) => {
  const router = useRouter()
  const dispatch = useDispatch()

  const {
    planUsageDialog,
    subscriptionPlanUsage,
    subscriptionPlans,
    subscriptionDetail,
  } = useSelector(selectAppStudentPlatform)
  const { open } = planUsageDialog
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
      ? intervalToDuration({
          start: new Date(0),
          end: new Date(total * 1000),
        })
      : null
  const totalTimeFormatted = totalTimeDuration
    ? `${totalTimeDuration.hours} : ${totalTimeDuration.minutes} : ${totalTimeDuration.seconds}`
    : placeholder

  const isShowUpgrade =
    subscriptionPlans
      ?.toSorted((a, b) => b.price - a.price)
      ?.findIndex(
        ({ id }) => subscriptionDetail?.currentSubscription?.productId === id,
      ) !== 0

  const scoreColor = Object.values(SubscriptionUsage).find(
    ({ min, max }) =>
      percentUsed < (max as number) || percentUsed >= (min as number),
  )?.color

  const motionPropsProgressBarContainer = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay: 0 },
  }
  const motionPropsScoreValue = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay: 0.6 },
  }
  const motionPropsScoreText = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay: 0.6 },
  }

  const handleCancel = () => {
    dispatch(appStudentPlatformActions.setPlanUsageDialogProps({ open: false }))
  }

  const handleUpgrade = () => {
    dispatch(appStudentPlatformActions.setPlanUsageDialogProps({ open: false }))
    router.push({
      pathname: '/billing',
      query: {
        changePlan: true,
      },
    })
  }

  return (
    <Modal
      className={styles.dialog}
      open={open}
      centered={true}
      closable={true}
      keyboard={false}
      mask={true}
      footer={null}
      title={null}
      destroyOnClose
      onCancel={handleCancel}
    >
      <div className={styles.dialogBody}>
        <div className={styles.dialogBodyLayout}>
          <div className={`${styles.scoreLayout}`}>
            <motion.div
              className={`flex justify-center`}
              {...motionPropsProgressBarContainer}
            >
              <div className={styles.progressWrapper}>
                <AnimatedProgressProvider
                  valueStart={0}
                  valueEnd={percent ?? 0}
                  duration={1.4}
                  easingFunction={easeQuadInOut}
                  repeat={false}
                >
                  {(value) => {
                    const roundedValue = Math.round(value)
                    const idCSS = `svg_${Date.now()}`
                    return (
                      <>
                        <CircularProgressbar
                          value={value}
                          strokeWidth={12}
                          /* This is important to include, because if you're fully managing the
            animation yourself, you'll want to disable the CSS animation. */
                          styles={{
                            ...buildStyles({
                              pathTransition: 'none',
                              strokeLinecap: 'round',
                              // pathColor: scoreColor,
                              trailColor: '#f0f0f0',
                            }),
                            path: {
                              stroke: `url(#${idCSS})`,
                              height: '100%',
                            },
                          }}
                        />
                        <GradientSVG
                          idCSS={idCSS}
                          startColor="rgba(120, 238, 151, 1)"
                          endColor="rgba(18, 150, 219, 1)"
                          rotation={334.39}
                        />
                      </>
                    )
                  }}
                </AnimatedProgressProvider>
                <div
                  className={classNames(
                    `flex flex-col items-center gap-1`,
                    styles.overallScoreWrapper,
                  )}
                >
                  <motion.div
                    className={styles.overallScoreValue}
                    style={{ color: scoreColor }}
                    {...motionPropsScoreValue}
                  >
                    {percentFormatted}
                  </motion.div>
                  <motion.div
                    className={styles.overallScoreText}
                    {...motionPropsScoreText}
                  >
                    {`Practice Time`}
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
          <div className={`flex gap-2`}>
            <div className={`flex-1`}>
              <div className={`flex justify-start`}>
                <div
                  className={`flex flex-col items-center gap-1 min-w-[150px]`}
                >
                  <div>{`Total Practice Time`}</div>
                  <div className={`text-[24px] leading-[32px] text-[#1296DB]`}>
                    {totalTimeFormatted}
                  </div>
                </div>
              </div>
            </div>
            <div className={`flex-1`}>
              <div className={`flex justify-end`}>
                <div
                  className={`flex flex-col items-center gap-1 min-w-[150px]`}
                >
                  <div>{`Practice Time`}</div>
                  <div
                    className={`text-[24px] leading-[32px]`}
                    style={{ color: scoreColor }}
                  >
                    {usedTimeFormatted}
                  </div>
                </div>
              </div>
            </div>
          </div>
          {isShowUpgrade && (
            <PreviewControlVisible>
              <div
                className={classNames(
                  `py-12 px-9 flex items-center gap-2 text-[16px] font-bold leading-[24px] text-[#703600]`,
                  styles.upgradeCard,
                )}
              >
                <div className={`flex-auto flex flex-col gap-2`}>
                  <div
                    className={`text-[24px] leading-[32px] text-[#5A3D08]`}
                  >{`Upgrade to Premium`}</div>
                  <div>{`Unlock unlimited practice time →`}</div>
                </div>
                <button
                  className={classNames(
                    stylesButton['btn-upgrade'],
                    `min-w-[164px]`,
                  )}
                  onClick={handleUpgrade}
                >{`Upgrade Plan`}</button>
              </div>
            </PreviewControlVisible>
          )}
        </div>
      </div>
    </Modal>
  )
}

export default PlanUsageDialog
