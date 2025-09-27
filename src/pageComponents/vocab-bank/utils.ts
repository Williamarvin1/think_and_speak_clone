import { useSelector } from 'react-redux'
import { selectVocabBank } from './slice'
import { useMemo } from 'react'
import {
  AnswerWordDictationResult,
  ListItemSeries,
  Task1,
  Task2,
  Task3,
  Task4,
  Task5,
  UploadWordPronunciationResult,
  UploadWordSentencePickingResult,
} from '~/api/call/studentPlatform/callVocabBankApi'
import { sidePanelScoreDefns, Tasks } from './constant'
import { parse } from 'date-fns'
import { AzurePronunciationAssessResult } from '~/redux/scripts/type'

export const useSelectPracticingWordLatestPractice = (
  currentTaskKey?: (typeof Tasks)[keyof typeof Tasks]['taskKey'],
  requiredAssessment?: boolean,
) => {
  const { practicingWordProgress } = useSelector(selectVocabBank)
  const tasks = useMemo(() => Object.values(Tasks), [])

  const latestPractice = useMemo(() => {
    const practices = Object.entries<
      Task1 | Task2 | Task3 | Task4 | Task5 | null
    >(practicingWordProgress || {})
      .reduce<
        (
          | UploadWordPronunciationResult
          | UploadWordSentencePickingResult
          | AnswerWordDictationResult
        )[]
      >((acc, [k, v]) => {
        const practices = Array.isArray(v?.practices)
          ? v.practices.map((practice) => ({ taskKey: k, ...practice }))
          : []
        const currentTask = tasks.find(
          (task) => currentTaskKey === task.taskKey,
        )
        const isIncluded = currentTaskKey
          ? (tasks.find((task) => v?.taskId === task.taskId)?.order ?? -1) <
            (currentTask?.order ?? -1)
          : true
        if (isIncluded) {
          return [...acc, ...practices]
        }
        return acc
      }, [])
      .map((v) => {
        let result: AzurePronunciationAssessResult | null
        try {
          result = JSON.parse(v.pronResult)
        } catch (err: any) {
          result = null
        }
        return {
          ...v,
          pronResultObj: result,
        }
      })
      .filter((v) => {
        const isValidPractice = requiredAssessment
          ? 'practiceTime' in v &&
            !!(v as { practiceTime?: string }).practiceTime &&
            ((Array.isArray((v as any).allPhonemeScores) &&
              v.allPhonemeScores.length > 0) ||
              sidePanelScoreDefns.some(
                ({ dataKey }) =>
                  'number' ===
                  typeof v.pronResultObj?.NBest?.[0]?.PronunciationAssessment?.[
                    dataKey
                  ],
              ))
          : 'practiceTime' in v &&
            !!(v as { practiceTime?: string }).practiceTime
        return isValidPractice
      })
      .toSorted((a, b) => {
        try {
          const practiceTimeA = (a as any).practiceTime ?? ''
          const practiceTimeB = (b as any).practiceTime ?? ''
          const valueA = parse(
            practiceTimeA,
            `yyyy-MM-dd'T'HH:mm:ss`,
            new Date(),
          )
          const valueB = parse(
            practiceTimeB,
            `yyyy-MM-dd'T'HH:mm:ss`,
            new Date(),
          )
          if (valueA.getTime() > valueB.getTime()) {
            return -1
          } else {
            return 1
          }
        } catch (err: any) {
          return 0
        }
      })
    const latestPractice = practices[0]
    // console.log('practices', practices, practices.length, latestPractice)
    return latestPractice
  }, [currentTaskKey, practicingWordProgress, requiredAssessment, tasks])

  return latestPractice
}

export const isCategoryUnlocked = (item: ListItemSeries) => {
  return !item.isLock || (item.isLock && item.canAccess)
}

export const isCategoryAccessible = (
  item: ListItemSeries,
  isSubscribed: boolean,
) => {
  return item.isFree || (!item.isFree && isSubscribed)
}
