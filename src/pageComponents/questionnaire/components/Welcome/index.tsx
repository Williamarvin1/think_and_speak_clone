import React, { useMemo } from 'react'
import styles from './index.module.scss'
import PageLayout from '../PageLayout'
import Image from 'next/image'
import imgBubble from '../../assets/images/welcome-bubble.png'
import imgBubbleMobile from '../../assets/images/welcome-bubble-mobile.png'
import imgMascot from '../../assets/images/mascot-on-train.png'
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
        <div className={styles.title}>
          {breakpoints.isMobile ? (
            <>
              <div>{`Welcome to`}</div>
              <div>{`Your English Adventure!`}</div>
            </>
          ) : (
            `Welcome to Your English Adventure!`
          )}
        </div>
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
                  {`Hi there! 👋 Before we start, let’s play a `}
                  <span
                    className={classNames([styles.highlight, 'italic'])}
                  >{`“Get to Know You”`}</span>{' '}
                  {`game!`}
                </div>
                <div>
                  {`Answer these fun questions so we can `}
                  <span
                    className={classNames([styles.highlight])}
                  >{`make your English journey super exciting`}</span>
                  {` and `}
                  <span
                    className={classNames([styles.highlight])}
                  >{`just for YOU! 🌟`}</span>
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
