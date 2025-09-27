import React, { useEffect, useState } from 'react'
import { message, Modal, Progress } from 'antd'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import Image from 'next/image'
import { selectVocabBank, vocabBankActions } from '../../slice'
import { useDispatch, useSelector } from 'react-redux'
import { useCallGetUserDashboard } from '~/api/call/studentPlatform/callDashboardApi'
import { useCallUnlockCategory } from '~/api/call/studentPlatform/callVocabBankApi'
import imgMascot from '~/assets/images/vocabulary-trainer/mascot_keepitup.png'
import PointIcon from '~/pageComponents/progress-report/assets/icon/PointIcon'
import { useCallGetUserInfo } from '~/api/call/studentPlatform/callUserApi'

export interface UnlockCategoryDialogProps {
  onAfterOK?: () => any
}

const UnlockCategoryDialog = (props: UnlockCategoryDialogProps) => {
  const { onAfterOK } = props

  const dispatch = useDispatch()

  const {
    call: callGetUserInfo,
    isLoading: isLoadingGetUserInfo,
    data: dataGetUserInfo,
  } = useCallGetUserInfo()
  const { call: callUnlock, isLoading: isLoadingUnlock } =
    useCallUnlockCategory()

  const { open, dataId, dataObj } =
    useSelector(selectVocabBank).unlockCategoryProps

  const [pointsLeft, setPointsLeft] = useState<number | null>(null)

  const userPoints = pointsLeft ?? 0
  const unlockRequirePoints = dataObj?.redeemPoints ?? 0
  const isPointsEnough = userPoints >= unlockRequirePoints

  const progressPercent =
    unlockRequirePoints > 0
      ? Math.round((userPoints / unlockRequirePoints) * 100)
      : 100

  const handleCancel = () => {
    dispatch(vocabBankActions.setUnlockCategoryProps({ open: false }))
  }

  const handleOK = async () => {
    const msgKey = Date.now().toString()
    try {
      const reqData = {
        vocabBankId: dataId,
      }
      message.loading({ content: `Unlocking...`, key: msgKey, duration: 0 })
      const result = await callUnlock(reqData)
      console.log('callUnlock', reqData, result)
      const { data, statusCode, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      message.success({ content: `Unlock category successfully`, key: msgKey })
      handleCancel()
      onAfterOK?.()
    } catch (err: any) {
      console.log(err)
      message.error({ content: err?.message || `Request failed`, key: msgKey })
    }
  }

  useEffect(() => {
    if (!open) {
      return
    }
    setPointsLeft(null)
    callGetUserInfo().then((result) => {
      console.log('callGetUserInfo', result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode || !data) {
        return
      }
      setPointsLeft(data.pointsLeft ?? null)
    })
  }, [callGetUserInfo, open])

  const isClosable = !isLoadingUnlock

  return (
    <Modal
      className={styles.dialog}
      open={open}
      centered={true}
      closable={isClosable}
      keyboard={isClosable}
      mask={true}
      footer={null}
      title={null}
      onCancel={handleCancel}
    >
      <div className={styles.dialogBody}>
        <div className={styles.dialogContentMain}>
          <div className={styles.title}>{`Unlock New Category`}</div>
          <div className={`text-center`}>
            {`Earn more points to unlock this exciting category.`}
          </div>
          <div className={styles.pointsCard}>
            <div className={styles.mascot}>
              <Image src={imgMascot} alt="" />
            </div>
            <div className={styles.content}>
              <div className={``}>
                {`You need `}
                <span
                  className={`text-[#FD7A24]`}
                >{`${unlockRequirePoints} points`}</span>
                {` to unlock this category.`}
              </div>
              <div className={styles.progress}>
                <div className={styles.progressBar}>
                  <Progress
                    percent={progressPercent}
                    percentPosition={{ type: 'inner', align: 'end' }}
                    format={(percent) => userPoints}
                    type="line"
                    showInfo={true}
                    // strokeColor="#31D05B"
                    trailColor="#D9D9D9"
                  />
                </div>
                <div className={styles.progressText}>
                  <PointIcon className={`w-[24px] h-[24px]`} />
                  {unlockRequirePoints}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.dialogContentFooter}>
          <button
            className={stylesButton['btn-secondary']}
            onClick={handleCancel}
            style={{ width: '160px' }}
            disabled={!isClosable}
          >
            {`Close`}
          </button>
          <button
            className={stylesButton['btn-primary']}
            onClick={handleOK}
            style={{ width: '160px' }}
            disabled={!isClosable || !isPointsEnough}
          >
            {`Unlock`}
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default UnlockCategoryDialog
