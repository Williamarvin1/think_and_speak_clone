import React from 'react'
import styles from './index.module.scss'
import { CloseOutlined } from '@ant-design/icons'
import { Progress } from 'antd'
import { useRouter } from 'next/router'
import { RoutePatterns } from '../../constant'

export interface PracticeProgressProps {
  isPracticeWordDone: boolean
  isPracticeUsageDone: boolean
  isPracticeSpellingInSentence1Done: boolean
  isPracticeSpellingInSentence2Done: boolean
  isPracticeSpellingWordDone: boolean
  onClose: Function
}

export default function PracticeProgress(props: PracticeProgressProps) {
  const {
    isPracticeWordDone,
    isPracticeUsageDone,
    isPracticeSpellingInSentence1Done,
    isPracticeSpellingInSentence2Done,
    isPracticeSpellingWordDone,
    onClose,
  } = props

  const router = useRouter()

  // const isPracticeWordDone = true
  // const isPracticeUsageDone = false
  // const isPracticeSpellingInSentence1Done = false
  // const isPracticeSpellingInSentence2Done = false
  // const isPracticeSpellingWordDone = false

  const steps = [
    isPracticeWordDone,
    isPracticeUsageDone,
    isPracticeSpellingInSentence1Done,
    isPracticeSpellingInSentence2Done,
    isPracticeSpellingWordDone,
  ]

  const passedSteps = steps.filter((v) => v)
  const percentInt = (passedSteps.length / steps.length) * 100

  const handleClose = () => {
    // router.back()
    onClose?.()
  }

  return (
    <div className={styles.layout}>
      <div className={styles.heading}>
        <div className={styles.close} onClick={handleClose}>
          <CloseOutlined className={styles.icon} />
        </div>
      </div>
      <div className={styles.main}>
        <div className={styles.progress}>
          <Progress
            percent={percentInt}
            type="line"
            showInfo={false}
            // strokeColor="#31D05B"
            trailColor="#DCE5ED"
          />
        </div>
      </div>
      <div className={styles.trailing}>
        {`${passedSteps.length}/${steps.length}`}
      </div>
    </div>
  )
}
