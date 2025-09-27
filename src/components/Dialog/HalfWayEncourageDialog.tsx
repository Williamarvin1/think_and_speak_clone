import { FC } from 'react'
import { Button, Flex, Modal } from 'antd'
import styles from './HalfWayEncourageDialog.module.scss'
// import imgHalfwayCover from '~/assets/images/halfway-cover.svg'
import imgHalfwayCover from '~/assets/images/halfway-cover-mascot.png'
import Image from 'next/image'
import stylesButton from '~/styles/components/button.module.scss'
import useBreakpoints from '~/hooks/useBreakpoints'

interface HalfWayEncourageDialogProps {
  open: boolean
  onContinue: () => any
}

const HalfWayEncourageDialog: FC<HalfWayEncourageDialogProps> = ({
  open,
  onContinue,
}) => {
  const breakpoints = useBreakpoints()
  const styleViewport = breakpoints.isMobile
    ? 'mobile'
    : breakpoints.isTablet
      ? 'tablet'
      : ''

  return (
    <Modal
      className={`${styles.halfWayEncourageDialog} ${styleViewport}`}
      open={open}
      centered={true}
      closable={false}
      keyboard={false}
      mask={true}
      footer={null}
      title={null}
      width={breakpoints.isMobile ? '100%' : '791px'}
    >
      <div className={styles.halfWayEncourageDialogBody}>
        <div className={styles.coverImageWrapper}>
          <Image
            width={534}
            height={482}
            src={imgHalfwayCover}
            alt=""
            priority={false}
          />
        </div>
        <Flex className={styles.dialogContentMain} vertical={true} gap={20}>
          <div className={styles.halfWayEncourageDialogTitle}>
            <div>{`You're going to make it!`}</div>
            <div>{`You're halfway to completing this exercise! 💪`}</div>
          </div>
        </Flex>
        <Flex
          className={styles.dialogContentFooter}
          align="center"
          justify="center"
          gap={20}
        >
          <button
            className={`${stylesButton['btn-primary']} ${styles.continueButton}`}
            onClick={onContinue}
          >
            <span>{'Continue'}</span>
          </button>
        </Flex>
      </div>
    </Modal>
  )
}
export default HalfWayEncourageDialog
