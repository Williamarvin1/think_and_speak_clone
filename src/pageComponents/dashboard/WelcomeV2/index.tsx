import React from 'react'
import styles from './index.module.scss'
import Link from 'next/link'
import Image from 'next/image'
import imageFeatureSpeakingExercise from '~/assets/images/dashboard/feature-speaking-exercise.png'
import imageFeatureWordList from '~/assets/images/dashboard/feature-word-list.png'
import imageFeatureOwnScript from '~/assets/images/dashboard/feature-own-script.png'
import imageChildren from '~/assets/images/dashboard/children.png'
import imageTitleBgBlue from '~/assets/images/dashboard/title-bg-blue.png'
import imageTitleBgYellow from '~/assets/images/dashboard/title-bg-yellow.png'
import imageTitleBgGreen from '~/assets/images/dashboard/title-bg-green.png'

export default function Welcome() {
  return (
    <div className={styles.container}>
      <div className={`h-full overflow-auto`}>
        <div className={styles.welcome}>
          <div className={`flex flex-col gap-20`}>
            <div className={`relative flex flex-col gap-3 text-center`}>
              <div className={styles.title}>
                {`Welcome to AI Pronunciation Assessment Platform!`}
              </div>
              <div>
                {`Hello, Future Speaking Star! Get ready to elevate your speaking skills with our program’s three powerful features designed just for you: `}
              </div>
              <div className={styles['decorator-parting-face']}></div>
            </div>
            <div className={`flex flex-col gap-8`}>
              <div className={`flex flex-col gap-5`}>
                <div className={styles.panel}>
                  <div className={styles.feature}>
                    <div className={styles.image}>
                      <Image src={imageFeatureSpeakingExercise} alt="" />
                    </div>
                    <div className={styles.content}>
                      <div className={styles.title}>
                        <div
                          className={`opacity-0`}
                        >{`Speaking Exercises`}</div>
                        <div className={styles.decorator}>
                          <Image src={imageTitleBgBlue} alt="" />
                        </div>
                        <div
                          className={`absolute top-0 left-0 right-0 bottom-0`}
                        >
                          {`Speaking Exercise`}
                        </div>
                      </div>
                      <div
                        className={styles.description}
                      >{`Engage in interactive speaking exercises designed to improve your pronunciation, fluency, and confidence. Get real-time feedback and track your progress as you practice!`}</div>
                      <div className={styles.link}>
                        <Link href="/course">{`Learn More`}</Link>
                      </div>
                    </div>
                  </div>
                  <div className={styles['decorator-children']}>
                    <Image src={imageChildren} alt="" />
                  </div>
                  <div className={styles['decorator-party-popper']}></div>
                </div>
                <div className={styles.panel}>
                  <div className={styles.feature}>
                    <div className={styles.image}>
                      <Image src={imageFeatureWordList} alt="" />
                    </div>
                    <div className={styles.content}>
                      <div className={styles.title}>
                        <div className={`opacity-0`}>{`Wrong Word List`}</div>
                        <div className={styles.decorator}>
                          <Image src={imageTitleBgYellow} alt="" />
                        </div>
                        <div
                          className={`absolute top-0 left-0 right-0 bottom-0`}
                        >
                          {`Wrong Word List`}
                        </div>
                      </div>
                      <div
                        className={styles.description}
                      >{`We've gathered words you mispronounced or struggled with, so you can focus on improving them. Learn from your mistakes and speak more accurately with greater confidence!`}</div>
                      <div className={styles.link}>
                        <Link href="/words">{`Learn More`}</Link>
                      </div>
                    </div>
                  </div>
                  <div className={styles['decorator-confetti-ball']}></div>
                </div>
                <div className={styles.panel}>
                  <div className={styles.feature}>
                    <div className={styles.image}>
                      <Image src={imageFeatureOwnScript} alt="" />
                    </div>
                    <div className={styles.content}>
                      <div className={styles.title}>
                        <div
                          className={`opacity-0`}
                        >{`Personalized Scripts`}</div>
                        <div className={styles.decorator}>
                          <Image src={imageTitleBgGreen} alt="" />
                        </div>
                        <div
                          className={`absolute top-0 left-0 right-0 bottom-0`}
                        >
                          {`Personalized Scripts`}
                        </div>
                      </div>
                      <div
                        className={styles.description}
                      >{`Practice speaking with personalized scripts tailored to your needs. Whether it's daily conversations, presentations, or specific topics, you can refine your pronunciation and fluency in a way that suits you best.`}</div>
                      <div className={styles.link}>
                        <Link href="/scripts">{`Learn More`}</Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className={`${styles['ending']} text-center`}>
                {`🚀 Let’s embark on this exciting journey together`}
                {` `}
                <span
                  className={styles.highlight}
                >{`and take your speaking skills to the next level!`}</span>
                {` `}
                {`🚀`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
