import React from 'react'
import styles from './index.module.scss'
import Link from 'next/link'

export default function Welcome() {
  return (
    <div className={styles.container}>
      <div className={`flex flex-col gap-6`}>
        <div className={styles.title}>
          {`Welcome to AI Pronunciation Assessment Platform!`}
        </div>
        <div className={`flex flex-col gap-4`}>
          <div>
            {`Hello and welcome! We're here to help you improve your speaking skills with three powerful features:`}
          </div>
          <div className={styles.panel}>
            <div className={`flex flex-col gap-4`}>
              <div>
                ✅ <Link href="/course">Speaking Exercises</Link>
                {` – Engage in interactive speaking exercises designed to improve your pronunciation, fluency, and confidence. Get real-time feedback and track your progress as you practice!`}
              </div>
              <div>
                ✅ <Link href="/words">Wrong Word List</Link>
                {` – We've collected words you often mispronounce or struggle with, so you can focus on improving them. Learn from your mistakes and speak more confidently!`}
              </div>
              <div>
                ✅ <Link href="/scripts">Customized Own Script</Link>
                {` – Practice speaking with personalized scripts tailored to your needs. Whether it's daily conversations, presentations, or specific topics, you can refine your pronunciation and fluency in a way that suits you best.`}
              </div>
            </div>
          </div>
          <div className={styles['title-h2']}>
            {`Start practicing now and take your speaking skills to the next level!  🚀`}
          </div>
        </div>
      </div>
    </div>
  )
}
