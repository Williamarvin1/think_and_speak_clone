import React, { useMemo } from 'react'
import styles from './index.module.scss'
import PageLayout from '../PageLayout'
import Image from 'next/image'
import imgBubble from '../../assets/images/welcome-bubble.png'
import imgBubbleMobile from '../../assets/images/welcome-bubble-mobile.png'
import imgMascot from '../../assets/images/mascot-super-work.png'
import imgMascotBottom from '../../assets/images/bg-bottom.png'
import Button from '../Button'
import useBreakpoints from '~/hooks/useBreakpoints'
import classNames from 'classnames'

export interface WelcomeProps {
  onStart?: () => void
}

const Welcome: React.FC<WelcomeProps> = (props) => {
  const { onStart } = props

  const breakpoints = useBreakpoints()

  const trailing = useMemo(() => {
    return (
      <div className={styles.welcomeTrailing}>
        <Button type="primary" onClick={onStart}>
          {`Let's Play`}
        </Button>
      </div>
    )
  }, [onStart])

  return (
    <PageLayout trailing={trailing}>
      <div className={styles.root}>
        <div className={styles.title}>{`Let's make it yours!`}</div>
        <div className={styles.mascot}>
          <div className={styles.mascotBottom}>
            <Image src={imgMascotBottom} alt="" />
          </div>
          <div className={styles.mascotContainer}>
            <div className={styles.mascotBubble}>
              <div className={styles.mascotBubbleBg}>
                {breakpoints.isMobile ? (
                  <Image src={imgBubbleMobile} alt="" />
                ) : (
                  <Image src={imgBubble} alt="" />
                )}
              </div>
              <div className={styles.mascotBubbleText}>
                <div>
                  {`Customize your learning style now — and don’t worry, you can always change these later in your settings`}
                </div>
              </div>
            </div>
            <div className={styles.mascotImage}>
              <Image src={imgMascot} alt="" />
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}

export default Welcome
