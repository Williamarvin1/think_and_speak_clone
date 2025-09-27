import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import styles from './index.module.scss'
import CategoryListItem from '../CategoryListItem'
import { useCallGetListSeries } from '~/api/call/studentPlatform/callVocabBankApi'
import { useSelector } from 'react-redux'
import { selectVocabBank, vocabBankActions } from '../../slice'
import { Empty, message } from 'antd'
import {
  appStudentPlatformActions,
  selectAppStudentPlatform,
} from '~/redux/appStudentPlatform/slice'
import { useDispatch } from 'react-redux'
import useBreakpoints from '~/hooks/useBreakpoints'
import { categoryType } from '../../constant'
import UnlockCategoryDialog from '../UnlockCategoryDialog'
import { useCallGetUserInfo } from '~/api/call/studentPlatform/callUserApi'
import { isCategoryAccessible, isCategoryUnlocked } from '../../utils'

export interface CategoryListProps {}

export default function CategoryList(props: CategoryListProps) {
  const dispatch = useDispatch()

  const breakpoints = useBreakpoints()

  const { call, isLoading } = useCallGetListSeries()
  const { call: callGetUserInfo } = useCallGetUserInfo()

  const { isBeforeLoadDataProcessDone } = useSelector(selectAppStudentPlatform)
  const { listData, refreshList } = useSelector(selectVocabBank)

  const { subscriptionStatus } = useSelector(selectAppStudentPlatform)
  const isFetchedSubscriptionStatus = 'boolean' === typeof subscriptionStatus
  const isSubscribed = !!subscriptionStatus

  const containerRef = useRef<HTMLDivElement>(null)
  const [isMultiLine, setIsMultiLine] = useState(false)

  const listDataDisplay = useMemo(() => {
    return listData.filter((item) => !(false === item.display))
  }, [listData])
  // const listDataDisplay = Array.from({ length: 999 }).fill(listData[0])

  const listDataFinal = useMemo(() => {
    const listDataLocked = listDataDisplay.filter(
      (item) =>
        !isCategoryAccessible(item, isSubscribed) || !isCategoryUnlocked(item),
    )
    const listDataUnlocked = listDataDisplay.filter(
      (item) =>
        isCategoryAccessible(item, isSubscribed) && isCategoryUnlocked(item),
    )
    return listDataUnlocked.concat(listDataLocked)
  }, [listDataDisplay, isSubscribed])

  const handleAfterUnlockCategory = useCallback(() => {
    dispatch(
      vocabBankActions.setState({
        refreshList: true,
      }),
    )
    callGetUserInfo().then((result) => {
      console.log('callGetUserInfo', result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode || !data) {
        return
      }
      dispatch(
        appStudentPlatformActions.setState({
          userPoints: {
            earnPoints: data.earnPoints,
            pointsLeft: data.pointsLeft,
          },
        }),
      )
    })
  }, [callGetUserInfo, dispatch])

  useEffect(() => {
    const fetchList = async () => {
      try {
        dispatch(
          vocabBankActions.setState({
            refreshList: false,
          }),
        )
        const reqData = {
          isActive: true,
          pageNum: 1,
          pageSize: 10000,
        }
        const result = await call(reqData)
        console.log('fetchList', reqData, result)
        const { data, statusCode, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        dispatch(
          vocabBankActions.setState({
            listData: Array.isArray(data.records) ? data.records : [],
          }),
        )
      } catch (err: any) {
        console.log(`fetchList err`, err)
        message.error({ content: err?.message || `Request failed` })
      }
    }

    if (refreshList) {
      if (!isBeforeLoadDataProcessDone) {
        return
      }
      if (isLoading) {
        return
      }
      fetchList()
    }
  }, [call, dispatch, isBeforeLoadDataProcessDone, isLoading, refreshList])

  // useEffect(() => {
  //   const observer = new ResizeObserver((entries) => {
  //     entries.forEach((value) => {
  //       console.log(value)
  //     })
  //   })
  //   if (containerRef.current) {
  //     observer.observe(containerRef.current)

  //     return () => {
  //       observer.disconnect()
  //     }
  //   }
  // }, [])

  return (
    <>
      <div className={styles.list} ref={containerRef}>
        {/* {breakpoints.isMobile ? (
        isMultiLine ? (
          <div className={styles.row}>
            {listDataDisplay.map((item, index) => {
              return <CategoryListItem key={index} item={item} />
            })}
          </div>
        ) : (
          <div className={styles.row}>
            {listDataDisplay.map((item, index) => {
              return <CategoryListItem key={index} item={item} />
            })}
          </div>
        )
      ) : ( */}
        {listDataFinal.length > 0 ? (
          <div className={styles.row}>
            {listDataFinal.map((item, index) => {
              return <CategoryListItem key={index} item={item} />
            })}
          </div>
        ) : (
          <Empty description="No data" />
        )}
        {/* )} */}
      </div>
      <UnlockCategoryDialog onAfterOK={handleAfterUnlockCategory} />
    </>
  )
}
