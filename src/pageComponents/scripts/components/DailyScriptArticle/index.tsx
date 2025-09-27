import React, { useMemo } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import DailyScriptPageAction from '../../components/DailyScriptPageAction'
import classNames from 'classnames'
import { selectScripts } from '~/redux/scripts/slice'
import { useDispatch, useSelector } from 'react-redux'
import { Image } from 'antd'
import imgCover from '../../assets/images/daily-script-cover.png'
import DailyScriptPracticeItem from '../DailyScriptPracticeItem'
import DailyScriptContent from '../DailyScriptContent'
import useBreakpoints from '~/hooks/useBreakpoints'
import {
  appStudentPlatformActions,
  selectAppStudentPlatform,
} from '~/redux/appStudentPlatform/slice'
import { questions } from '~/pageComponents/questionnaire/constants'
import { useRouter } from 'next/router'
import { RoutePatterns } from '~/constant/app'

export interface DailyScriptArticleProps {
  className?: string
}

const DailyScriptArticle: React.FC<DailyScriptArticleProps> = (props) => {
  const { className } = props

  const breakpoints = useBreakpoints()
  const dispatch = useDispatch()
  const router = useRouter()

  const { questionnaire } = useSelector(selectAppStudentPlatform)
  const { scriptDaily } = useSelector(selectScripts)

  const isQuestionnaireDone = useMemo(
    () => questions.every((question) => questionnaire?.[question.dataKey]),
    [questionnaire],
  )

  const isScriptDailyExists = !!scriptDaily

  const scriptName = scriptDaily?.name

  // const coverImageUrl = scriptDaily?.imageUrl || imgCover.src
  const coverImageUrl = scriptDaily?.imageUrl

  const practiceList = scriptDaily?.practices
  // const latestPractice = useMemo(() => {
  //   return practiceList?.toSorted((a, b) => {
  //     return (b.practiceTime as string) >= (a.practiceTime as string) ? 1 : -1
  //   })[0]
  // }, [practiceList])
  const bestPractice = useMemo(() => {
    return practiceList?.toSorted((a, b) => {
      return (b.score as number) >= (a.score as number) ? 1 : -1
    })[0]
  }, [practiceList])

  const scriptCover = coverImageUrl && (
    <div className={styles.scriptInfo}>
      <div className={styles.scriptCover}>
        <Image src={coverImageUrl} alt="" />
      </div>
      <div className={styles.cardHeadingAction}>
        <DailyScriptPageAction />
      </div>
    </div>
  )

  const handleQuestionnaire = () => {
    // router.push(RoutePatterns.Questionnaire)
    dispatch(
      appStudentPlatformActions.setState({
        pathBeforeQuestionnaire: router.asPath,
      }),
    )
    router.replace(RoutePatterns.Questionnaire)
  }

  return (
    <div className={classNames(styles.cardWrapper, className)}>
      <div className={styles.card}>
        {isScriptDailyExists && (
          <div className={styles.cardHeading}>
            <div className={styles.cardHeadingLayout}>
              {breakpoints.isMobile && scriptCover}
              <div className={styles.cardHeadingTitle}>
                {scriptName || `Daily Speaking`}
              </div>
            </div>
          </div>
        )}
        <div className={styles.cardMain}>
          <div className={styles.cardMainLayout}>
            {isQuestionnaireDone ? (
              <>
                {!breakpoints.isMobile && scriptCover}
                <div className={styles.scriptMain}>
                  <div className={styles.scriptContent}>
                    <DailyScriptContent />
                  </div>
                  {bestPractice && (
                    <div className={styles.scriptPracticeList}>
                      <DailyScriptPracticeItem item={bestPractice} />
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div
                className={`flex-1 flex flex-col items-center justify-center gap-4`}
              >
                <div className={`text-center`}>
                  <div
                    className={`text-[24px] leading-[32px] font-bold text-[#222] mb-3`}
                  >
                    {`📝 Get your Daily Speaking ready!`}
                  </div>
                  <div
                    className={`text-[16px] leading-[24px] text-[#666] mb-2`}
                  >
                    {`Complete a quick questionnaire to unlock your daily speaking`}
                  </div>
                </div>
                <button
                  className={stylesButton['btn-primary']}
                  onClick={handleQuestionnaire}
                >{`Start Questionnaire`}</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DailyScriptArticle
