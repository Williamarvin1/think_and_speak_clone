import React from 'react'
import styles from './index.module.scss'
import classNames from 'classnames'
import { useRouter } from 'next/router'
import { GetListSeriesResponse } from '~/api/call/studentPlatform/callVocabBankApi'
import PointsTag from '../PointsTag'
import { random } from 'lodash'
import { message, Tooltip } from 'antd'
import { LockFilled } from '@ant-design/icons'
import { categoryType, RoutePatterns } from '../../constant'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { useDispatch, useSelector } from 'react-redux'
import { checkSubscriptionBeforeAction } from '~/pageComponents/subscription/utils'
import Image from 'next/image'
import { vocabBankActions } from '../../slice'
import { isCategoryAccessible, isCategoryUnlocked } from '../../utils'

export interface CategoryListItemProps {
  item: GetListSeriesResponse['data']['records'][number]
}

export default function CategoryListItem(props: CategoryListItemProps) {
  const { item } = props

  const router = useRouter()
  const dispatch = useDispatch()

  const { subscriptionStatus } = useSelector(selectAppStudentPlatform)
  const isFetchedSubscriptionStatus = 'boolean' === typeof subscriptionStatus
  const isSubscribed = !!subscriptionStatus

  // const isLocked = Boolean(random(0, 1, false))
  const isLocked = item.isLock
  const points = item.redeemPoints ?? 0
  const hasUnlocked = isCategoryUnlocked(item)

  // const isFree = categoryType.Free === item.type
  const isFree = item.isFree
  const isAccessible = isCategoryAccessible(item, isSubscribed)

  const handleListItemClick = () => {
    // dispatch(
    //   vocabBankActions.setUnlockCategoryProps({
    //     open: true,
    //     dataId: item.id,
    //     dataObj: item,
    //   }),
    // )
    // if (true === true) {
    //   return
    // }

    const enterCategoryDetail = () => {
      router.push({
        pathname: RoutePatterns.categoryDetail,
        query: {
          id: item.id,
        },
      })
    }

    if (!isAccessible) {
      checkSubscriptionBeforeAction(enterCategoryDetail)()
      return
    }

    if (!hasUnlocked) {
      // message.warning({ content: `Unlock it with points` })
      dispatch(
        vocabBankActions.setUnlockCategoryProps({
          open: true,
          dataId: item.id,
          dataObj: item,
        }),
      )
      return
    }

    enterCategoryDetail()
  }

  return (
    <Tooltip
      title={!hasUnlocked ? `${points} points to unlock` : ''}
      placement="top"
    >
      <div
        className={classNames(
          styles.listItem,
          !hasUnlocked || !isAccessible ? styles.locked : '',
        )}
        onClick={handleListItemClick}
      >
        <div className={styles.layout}>
          <div className={styles.listItemCard}>
            {item.imagePath && (
              <img
                className={`w-full h-full object-contain`}
                src={item.imagePath}
                alt=""
              />
            )}
            {item.lastPractice && (
              <div
                className={classNames(styles.tag, styles.latest)}
              >{`Latest Practice`}</div>
            )}
            {item.isCompleted && (
              <div className={classNames(styles.tag)}>{`Completed`}</div>
            )}
          </div>
          <div className={styles.listItemInfo}>
            <div className={styles.layout}>
              <div className={styles.primary}>{item.name}</div>
              {/* <div
              className={styles.secondary}
            >{`( ${item.levelCount} Level )`}</div> */}
              {!hasUnlocked && <PointsTag size="sm" content={points} />}
            </div>
          </div>
        </div>
        {(!hasUnlocked || !isAccessible) && (
          <div className={styles.lockedOverlay}>
            <div className={styles.lockInfo}>
              <div className={classNames(styles.lockIcon)}>
                <LockFilled />
              </div>
              {!isAccessible && (
                <div className={classNames(``)}>{`Premium`}</div>
              )}
            </div>
          </div>
        )}
      </div>
    </Tooltip>
  )
}
