import { useCallback, useEffect, useRef, useState } from 'react'
import { Modal } from 'antd'
import styles from './index.module.scss'
import { useSelector } from 'react-redux'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { MessageType } from '~/constant/app'

const PaymentStatus = {
  Success: 'success',
  Failed: 'failed',
}

interface Props {
  open: boolean
  onClose: (paymentSuccess: boolean) => any
}

export default function CreateSubscriptionDialog({ open, onClose }: Props) {
  const { userInfo } = useSelector(selectAppStudentPlatform)

  const refIsPaymentSuccess = useRef(false)

  const frameUrl = process.env.NEXT_PUBLIC_SITE_OFFICIAL_URL
  const frameSrc = `${frameUrl}/pricing?from=speaking&email=${userInfo?.email}`

  const handleDialogCancel = useCallback(() => {
    onClose(refIsPaymentSuccess.current)
  }, [onClose])

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.origin !== frameUrl) {
        return
      }
      const { type: messageType, content: messageContent } = e.data ?? {}
      if (MessageType.PaymentStatusUpdate === messageType) {
        // content: { paymentStatus: status },
        if (PaymentStatus.Success === messageContent?.paymentStatus) {
          refIsPaymentSuccess.current = true
        }
        return
      }
      if (MessageType.UserInteraction === messageType) {
        // content: { target: 'paymentOkButton' }
        if ('paymentOkButton' === messageContent?.target) {
          handleDialogCancel()
        }
        return
      }
    }
    window.addEventListener('message', handleMessage)

    return () => window.removeEventListener('message', handleMessage)
  }, [frameUrl, handleDialogCancel])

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
      <iframe className={styles.iframe} allow="payment" src={frameSrc} />
    </Modal>
  )
}
