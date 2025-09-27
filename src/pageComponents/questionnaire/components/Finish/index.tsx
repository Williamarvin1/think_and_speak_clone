import React, { useMemo } from 'react'
import styles from './index.module.scss'
import Image from 'next/image'
import imgCover from '../../assets/images/finish-cover.png'
import imgMascot from '../../assets/images/mascot-way-to-go.png'
// import imgBubble from '../../assets/images/finish-bubble.png'
import imgBubble from '../../assets/images/welcome-bubble.png'
import imgBubbleMobile from '../../assets/images/welcome-bubble-mobile.png'
import imgMascotBottom from '../../assets/images/bg-bottom.png'
import Button from '~/pageComponents/questionnaire/components/Button'
import PageLayout from '../PageLayout'
import classNames from 'classnames'
import useBreakpoints from '~/hooks/useBreakpoints'

export interface FinishProps {
  onFinish?: () => void
}

const Finish: React.FC<FinishProps> = (props) => {
  const { onFinish } = props

  const breakpoints = useBreakpoints()

  const trailing = useMemo(() => {
    return (
      <div className={styles.finishTrailing}>
        <Button type="primary" onClick={onFinish}>
          <span>{`LET'S PLAY`}</span>
        </Button>
      </div>
    )
  }, [onFinish])

  return (
    <PageLayout trailing={trailing}>
      <div className={styles.root}>
        <div className={styles.cover}>
          <Image src={imgCover} width={800} alt="" />
        </div>
        <div className={styles.content}>
          <div className={styles.title}>{`🎉 All Set`}</div>
          <div className={styles.mascot}>
            <div className={styles.mascotBottom}>
              <Image src={imgMascotBottom} alt="" />
            </div>
            <div className={styles.mascotContainer}>
              <div className={styles.mascotBubble}>
                <div className={styles.mascotBubbleBg}>
                  <Image
                    src={breakpoints.isMobile ? imgBubbleMobile : imgBubble}
                    alt=""
                  />
                </div>
                <div className={styles.mascotBubbleText}>
                  <div>{`Thanks for sharing about yourself!`}</div>
                  <div>
                    {`We now know what you love and how you learn best, so get ready — your English adventure is about to start! 🚀✨`}
                  </div>
                </div>
              </div>
              <div className={styles.mascotImage}>
                <Image src={imgMascot} alt="" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}

export default Finish
