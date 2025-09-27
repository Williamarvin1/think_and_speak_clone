import { FC } from 'react'
import { Button, Flex, Modal } from 'antd'
import styles from './PracticeAgainDialog.module.scss'
// import imgConfirmCover from '~/assets/images/confirm-cover.png'
import imgConfirmCover from '~/assets/images/confirm-cover-mascot.png'
import imgConfirmSign from '~/assets/icons/Warning.svg'
import Image from 'next/image'
import stylesButton from '~/styles/components/button.module.scss'
import useBreakpoints from '~/hooks/useBreakpoints'

interface PracticeAgainDialogProps {
  open: boolean
  onCancel: () => any
  onConfirm: () => any
}

const PracticeAgainDialog: FC<PracticeAgainDialogProps> = ({
  open,
  onCancel,
  onConfirm,
}) => {
  const breakpoints = useBreakpoints()
  const styleViewport = breakpoints.isMobile
    ? 'mobile'
    : breakpoints.isTablet
      ? 'tablet'
      : ''

  return (
    <Modal
      className={`${styles.practiceAgainDialog} ${styleViewport}`}
      open={open}
      centered={true}
      closable={false}
      keyboard={false}
      mask={true}
      footer={null}
      title={null}
      width={breakpoints.isMobile ? '100%' : '791px'}
    >
      <div className={styles.practiceAgainDialogBody}>
        <div className={styles.coverImageWrapper}>
          <Image
            width={315}
            height={415}
            src={imgConfirmCover}
            alt=""
            priority={false}
          />
          {/* <div className={styles.warningImageWrapper}>
            <Image
              width={100}
              height={100}
              src={imgConfirmSign}
              alt=""
              priority={false}
            />
          </div> */}
        </div>
        <Flex className={styles.dialogContentMain} vertical={true} gap={20}>
          <div className={styles.practiceAgainTitle}>
            {'Are You Sure to Practice Again?'}
          </div>
          <div className={`text-center`}>
            <div>{`If you practice again, the previous records will be erased, including word list history.`}</div>
          </div>
        </Flex>
        <Flex
          className={styles.dialogContentFooter}
          align="center"
          justify="center"
          gap={20}
        >
          <button
            className={stylesButton['btn-secondary']}
            onClick={onCancel}
            style={{ width: '160px' }}
          >
            <span>{'Cancel'}</span>
          </button>
          <button
            className={stylesButton['btn-primary']}
            onClick={onConfirm}
            style={{ width: '160px' }}
          >
            <span>{'Confirm'}</span>
          </button>
        </Flex>
      </div>
    </Modal>
  )
}
export default PracticeAgainDialog
