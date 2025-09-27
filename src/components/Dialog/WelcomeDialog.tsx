import { FC } from 'react'
import { Button, Flex, Modal } from 'antd'
import styles from './WelcomeDialog.module.scss'
import { GameCoinIcon } from '~/assets/icons/GameCoinIcon'
// import imgWelcomeCover from '~/assets/images/welcome-cover.png'
import imgWelcomeCover from '~/assets/images/welcome-cover-mascot.png'
import imgWelcomeStar from '~/assets/icons/WelcomeStar.svg'
import Image from 'next/image'
import { LessonContent } from '~/redux/exercise/types'
import stylesButton from '~/styles/components/button.module.scss'
import useBreakpoints from '~/hooks/useBreakpoints'
import { localeZhHK } from '~/constant/speakExercise'

interface WelcomeDialogProps {
  open: boolean
  onStartLesson: () => any
  lessonContent: LessonContent | undefined
}

const WelcomeDialog: FC<WelcomeDialogProps> = ({
  open,
  onStartLesson,
  lessonContent,
}) => {
  const breakpoints = useBreakpoints()
  const styleViewport = breakpoints.isMobile
    ? 'mobile'
    : breakpoints.isTablet
      ? 'tablet'
      : ''

  return (
    <Modal
      className={`${styles.welcomeDialog} ${styleViewport}`}
      open={open}
      centered={true}
      closable={false}
      keyboard={false}
      mask={true}
      footer={null}
      title={null}
      width={breakpoints.isMobile ? '100%' : '791px'}
    >
      <div className={styles.welcomeDialogBody}>
        <div className={styles.coverBackgroundWrapper}>
          <Image
            width={348}
            height={348}
            src={imgWelcomeStar}
            alt=""
            priority={false}
          />
          <div className={styles.coverImageWrapper}>
            <Image
              width={452}
              height={564}
              src={imgWelcomeCover}
              alt=""
              priority={false}
            />
          </div>
        </div>
        <Flex
          vertical
          gap={breakpoints.isMobile ? 10 : 20}
          className={styles.welcomeContentMain}
        >
          <div className={styles.welcomeDialogTitle}>
            {`Welcome to ${lessonContent?.name || '-'}!`}
          </div>
          <div className={`text-center`}>
            {/* <div>{`Let's explore Adjectives in this lesson!`}</div>
            <div>{`Practice ${5} exercises. Have fun and good luck!`}</div> */}
            <div>{lessonContent?.welcome}</div>
            <div>
              {
                lessonContent?.welcomeI18n?.[
                  lessonContent?.userDTO?.locale || localeZhHK
                ]
              }
            </div>
          </div>
          {/* <Flex
            className={styles.gamePointContainer}
            justify="space-between"
            align="center"
          >
            <div>{'Earn Game Points'}</div>
            <Flex justify="center" align="center" gap="8px">
              <GameCoinIcon />
              <div>{`${20} Points`}</div>
            </Flex>
          </Flex> */}
        </Flex>
        <div className={styles.welcomeContentFooter}>
          <button
            className={`${stylesButton['btn-primary']} ${styles.startLessonButton}`}
            onClick={onStartLesson}
          >
            <span>{'Start Lesson'}</span>
          </button>
        </div>
      </div>
    </Modal>
  )
}
export default WelcomeDialog
