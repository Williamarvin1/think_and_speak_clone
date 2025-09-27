import React, { useMemo } from 'react'
import styles from './index.module.scss'
import AutoScrollMarquee from '~/components/AutoScrollMarquee'
import classNames from 'classnames'
import { sidePanelScoreDefns, Tasks } from '../../constant'
import { useSelectPracticingWordLatestPractice } from '../../utils'
import useBreakpoints from '~/hooks/useBreakpoints'

const getAssessPropsByScore = (score: number) => {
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

const placeholder = '-'

export interface WordScorePanelProps {
  currentTaskKey?: (typeof Tasks)[keyof typeof Tasks]['taskKey']
}

const WordScorePanel = (props: WordScorePanelProps) => {
  const { currentTaskKey } = props

  const breakpoints = useBreakpoints()

  const latestPractice = useSelectPracticingWordLatestPractice(
    currentTaskKey,
    true,
  )
  const allPhonemeScores =
    latestPractice &&
    'allPhonemeScores' in latestPractice &&
    Array.isArray(latestPractice?.allPhonemeScores)
      ? latestPractice.allPhonemeScores
      : []
  const assessmentScores = useMemo(() => {
    return sidePanelScoreDefns.map(({ dataKey, label }) => {
      const value =
        latestPractice?.pronResultObj?.NBest?.[0]?.PronunciationAssessment?.[
          dataKey
        ]
      return {
        label,
        value,
      }
    })
  }, [latestPractice])

  return (
    <div className={styles.container}>
      <div className={styles.layout}>
        <div className={``}>
          <div className={styles.title}>
            {breakpoints.isMobile
              ? `Scores:`
              : `Ratings for word pronunciation:`}
          </div>
        </div>
        <AutoScrollMarquee
          play={true}
          pauseOnHover={true}
          direction="left"
          speed={25}
          delay={1}
          loop={0}
          gradient={false}
        >
          <div className={`flex items-center gap-6`}>
            <div className={`flex items-center gap-1 text-nowrap`}>
              <div>
                <span className={`text-[#999]`}>{'/'}</span>
                {allPhonemeScores.map((item, index, arr) => {
                  return (
                    <React.Fragment key={index}>
                      {item.map((item, index) => {
                        return (
                          <React.Fragment key={index}>
                            <span
                              className={classNames(
                                item.phoneme === item.voicePhoneme
                                  ? ''
                                  : getAssessPropsByScore(100).style,
                              )}
                            >
                              {item.phoneme}
                            </span>
                          </React.Fragment>
                        )
                      })}
                      {arr.length - 1 !== index ? <span> </span> : null}
                    </React.Fragment>
                  )
                })}
                <span className={`text-[#999]`}>{'/'}</span>
              </div>
              <div>{`:`}</div>
              <div>
                <span className={`text-[#999]`}>{'/'}</span>
                {allPhonemeScores.map((item, index, arr) => {
                  return (
                    <React.Fragment key={index}>
                      {item.map((item, index) => {
                        const assessProps = getAssessPropsByScore(item.score)
                        return (
                          <React.Fragment key={index}>
                            <span className={classNames(assessProps.style)}>
                              {item.voicePhoneme}
                            </span>
                          </React.Fragment>
                        )
                      })}
                      {arr.length - 1 !== index ? <span> </span> : null}
                    </React.Fragment>
                  )
                })}
                <span className={`text-[#999]`}>{'/'}</span>
              </div>
            </div>
            <div className={styles.scores}>
              {assessmentScores.map((score) => {
                const assessProps = getAssessPropsByScore(score.value || 0)
                return (
                  <div key={score.label} className={``}>
                    {`${score.label}: `}
                    <span className={classNames(assessProps.style)}>
                      {'number' === typeof score.value
                        ? score.value
                        : placeholder}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </AutoScrollMarquee>
      </div>
    </div>
  )
}

export default React.memo(WordScorePanel)
