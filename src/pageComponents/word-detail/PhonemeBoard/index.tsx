import React, { useMemo } from 'react'
import styles from './index.module.scss'
import classNames from 'classnames'
import { PhonemeScore } from '~/redux/words/type'

const placeholder = '-'

const getPhonemeAssessPropsByScore = (score: number) => {
  const assessStyles = [
    {
      style: classNames(styles.assessBlue),
      min: 91,
      max: 100,
      feedback: 'Excellent! Perfect pronunciation.',
    },
    {
      style: classNames(styles.assessGreen),
      min: 71,
      max: 90,
      feedback: 'Great job! Almost perfect.',
    },
    {
      style: classNames(styles.assessYellow),
      min: 61,
      max: 70,
      feedback: 'Good try! A bit more practice will help.',
    },
    {
      style: classNames(styles.assessOrange),
      min: 51,
      max: 60,
      feedback: 'Not bad, but you can do better. Keep practicing.',
    },
    { style: classNames(styles.assessRed), min: 1, max: 50, feedback: '' },
    { style: classNames(styles.assessGray), min: 0, max: 0, feedback: '' },
  ]
  const target = assessStyles.find(
    ({ min, max }) => Math.floor(score) >= min && Math.floor(score) <= max,
  )
  return {
    style: target?.style,
    feedback: target?.feedback,
  }
}

export interface PhonemeBoardProps {
  phonemeScores: PhonemeScore[]
}

const PhonemeBoard = (props: PhonemeBoardProps) => {
  const { phonemeScores } = props

  const phonemeScoresWithProps = useMemo(() => {
    return phonemeScores?.map((item) => {
      const { phoneme, score, voicePhoneme } = item
      return {
        ...item,
      }
    })
  }, [phonemeScores])

  const phonemeWholeWithStyle = (
    <div>
      /
      {phonemeScoresWithProps?.map((item, index) => {
        return (
          <span
            key={item.phoneme + index}
            className={getPhonemeAssessPropsByScore(item.score).style}
          >
            {item.phoneme}
          </span>
        )
      })}
      /
    </div>
  )

  return (
    <div className={classNames(styles.infoCard)}>
      <div className={classNames(styles.infoItem)}>{phonemeWholeWithStyle}</div>
      {phonemeScoresWithProps?.map((item, index) => {
        const assessProps = getPhonemeAssessPropsByScore(item.score)
        return (
          <div
            key={item.phoneme + index}
            className={classNames(styles.infoItem)}
          >
            <div className={`flex items-center`}>
              <div className={`min-w-[120px]`}>/{item.phoneme}/</div>
              <div className={`flex-auto`}>
                <div className={assessProps.style}>
                  {item.phoneme === item.voicePhoneme
                    ? assessProps.feedback || `/${item.voicePhoneme}/`
                    : item.voicePhoneme.trim()
                      ? `/${item.voicePhoneme}/`
                      : 'You missed.'}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default PhonemeBoard
