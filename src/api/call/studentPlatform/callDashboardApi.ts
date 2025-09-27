import { useCallback, useState } from 'react'
import { studentPlatformApi } from '~/api/api-student-platform'
import {
  ApiResponse,
  ListRequestPage,
  ListRequestSort,
  ListResponsePage,
  SortOrder,
} from '../type'
import { callApi } from '../utils'
import { ApiError } from '~/api/api-error'
import { useDispatch } from 'react-redux'
import { wait } from '~/utils/utils'

export type ApiRequestUserBehaviorRecordClick = {
  /**
   * 访问时间
   */
  accessTime?: string
  /**
   * 访问的菜单名
   */
  menuName: string
  /**
   * 在菜单上停留的时间（秒）
   */
  menuUrl: string
  /**
   * 学校名称
   */
  schoolName?: string
  [property: string]: any
}

export type ApiResponseUserBehaviorRecordClick = ApiResponse<any>

export const useCallUserBehaviorRecordClick = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ApiResponseUserBehaviorRecordClick['data'] | null
  >(null)

  const call = useCallback(async (data: ApiRequestUserBehaviorRecordClick) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.post<ApiResponseUserBehaviorRecordClick>(
          `/dashboard/userBehavior/recordClick`,
          {
            body: data,
          },
        )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestUserBehaviorRecordDuration = {
  /**
   * 访问时间
   */
  accessTime?: string
  /**
   * 访问的菜单名
   */
  menuName: string
  // /**
  //  * 学校ID
  //  */
  // schoolId?: number
  // /**
  //  * 学校名称
  //  */
  // schoolName?: string
  // /**
  //  * 在菜单上停留的时间（秒）
  //  */
  stayDuration: number
  [property: string]: any
}

export type ApiResponseUserBehaviorRecordDuration = ApiResponse<any>

export const useCallUserBehaviorRecordDuration = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ApiResponseUserBehaviorRecordDuration['data'] | null
  >(null)

  const call = useCallback(
    async (data: ApiRequestUserBehaviorRecordDuration) => {
      return await callApi(async () => {
        const result =
          await studentPlatformApi.post<ApiResponseUserBehaviorRecordDuration>(
            `/dashboard/userBehavior/recordDuration`,
            {
              body: data,
            },
          )

        // await wait(1500)
        // const result = {
        //   statusCode: 200,
        //   error: null,
        //   data: wordList,
        // }

        setData(result?.data ?? null)
        return result
      }, setIsLoading)
    },
    [],
  )

  return { call, isLoading, data }
}

export type ApiRequestGetUserDashboard = any

export type ApiResponseGetUserDashboard = ApiResponse<{
  /**
   * none
   */
  badges?: number
  masteredNums?: number
  /**
   * none
   */
  points?: number
  spokenTimes?: number
  studiedBook?: StudiedBook[]
  studyDays?: number
  studyMinutes?: number
  /**
   * none
   */
  stuLevel?: string
  totalPoints?: number
  [property: string]: any
}>

/**
 * com.seechange_edu.speaking_exercise.module.vocab.model.VocabBank
 *
 * VocabBank
 */
export interface StudiedBook {
  createTime?: string
  id?: number
  imagePath?: string
  isActive?: boolean
  isCompleted?: boolean
  isLock?: boolean
  lastPractice?: string
  levelCount?: number
  name?: string
  progress?: number
  redeemPoints?: number
  sortOrder?: number
  timeSpent?: string
  updateTime?: string
  userId?: number
  wordPracticed?: number
  wordTotal?: number
  [property: string]: any
}

export const useCallGetUserDashboard = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseGetUserDashboard['data'] | null>(
    null,
  )

  const call = useCallback(async (data?: ApiRequestGetUserDashboard) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<ApiResponseGetUserDashboard>(
        `/userDashBoard/getUserDashBoard`,
        // {
        //   param: data,
        // },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestGetUserReportCourse = {
  endDate?: string
  startDate?: string
  userId?: number
  [property: string]: any
}

export type ApiResponseGetUserReportCourse = ApiResponse<{
  accuracy?: number
  bestVoices?: BestVoice[]
  completeness?: number
  /**
   * Comprehensive skills
   */
  courseComp?: number
  fluency?: number
  intonation?: number
  lastPracticeTime?: string
  lessonComp?: number
  /**
   * My Performance
   */
  score?: number
  timeSpent?: number
  words2Improve?: number
  [property: string]: any
}>

/**
 * com.seechange_edu.speaking_exercise.module.dashboard.dto.BestVoice
 *
 * BestVoice
 */
export interface BestVoice {
  audioUrl?: string
  score?: number
  word?: string
  [property: string]: any
}

export const useCallGetUserReportCourse = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ApiResponseGetUserReportCourse['data'] | null
  >(null)

  const call = useCallback(async (data: ApiRequestGetUserReportCourse) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.get<ApiResponseGetUserReportCourse>(
          `/userDashBoard/getCourseReport`,
          {
            param: data,
          },
        )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestGetUserReportScript = {
  endDate?: string
  startDate?: string
  userId?: number
  [property: string]: any
}

export type ApiResponseGetUserReportScript = ApiResponse<{
  bestVoices?: BestVoice[]
  lastPracticeTime?: string
  practiceTimes?: number
  score?: number
  scriptCompleted?: number
  timeSpent?: number
  [property: string]: any
}>

export const useCallGetUserReportScript = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ApiResponseGetUserReportScript['data'] | null
  >(null)

  const call = useCallback(async (data: ApiRequestGetUserReportScript) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.get<ApiRequestGetUserReportScript>(
          `/userDashBoard/getScriptReport`,
          {
            param: data,
          },
        )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestGetUserReportVocabBank = {
  endDate?: string
  startDate?: string
  userId?: number
  [property: string]: any
}

export type ApiResponseGetUserReportVocabBank = ApiResponse<{
  /**
   * 发音分数平均分
   */
  averagePronunciationScore?: number
  /**
   * 猜图任务（Task 5）的错误次数评分
   */
  guessImageScore?: number
  lastPracticeTime?: string
  mastered?: number
  masteredChange?: number
  motivationalText?: string
  progressList?: WordListProgress[]
  /**
   * 拼写任务1（Task 2）的语法分数平均值 + 错误次数平均值，再除以2
   */
  sentenceSpelling1Score?: number
  /**
   * 拼写任务2（Task 3）的语法分数平均值 + 错误次数平均值，再除以2
   */
  sentenceSpelling2Score?: number
  /**
   * 语法任务（Task 4）的语法分数平均值 + 错误次数平均值，再除以2
   */
  sentenceUsageScore?: number
  smartTips?: RadarData
  timeSpent?: number
  timeSpentChange?: number
  vocabListProgress?: VocabListProgress[]
  wordListChange?: number
  /**
   * My Journey
   */
  wordListCompleted?: number
  wordsLearned?: number
  wordsLearnedChange?: number
  vocabTrainerCategories?: ReportVocabTrainerCategory[]
  [property: string]: any
}>

export type ReportVocabTrainerCategory = {
  [k: string]: any
  /** VocabBank ID */
  id?: number
  /** VocabBank 名称 */
  name?: string
  levels?: ReportVocabTrainerCategoryLevel[]
}

export type ReportVocabTrainerCategoryLevel = {
  [k: string]: any
  /** VocabBankLevel ID */
  id?: number
  /** VocabBankLevel 名称 */
  name?: string
  rounds?: ReportVocabTrainerCategoryLevelRound[]
}

export type ReportVocabTrainerCategoryLevelRound = {
  [k: string]: any
  /** UserVocabRound ID */
  id?: number
  /** 回合编号 */
  no?: number
  /** 目标单词数 */
  wordTarget?: number
  /** 已练习单词数 */
  wordPracticed?: number
  /** 最后练习时间 */
  lastPracticeTime?: string
  /** 是否完成 */
  isCompleted?: boolean
}

/**
 *
 * com.seechange_edu.speaking_exercise.module.dashboard.dto.UserVocabReport.WordListProgress
 *
 * WordListProgress
 */
export interface WordListProgress {
  /**
   * 左侧显示用：e.g. 18 Oct 2025
   */
  awardPoints?: number
  lastPractice?: string
  level?: number
  /**
   * 开始使用时间
   */
  startTime?: string
  WordCount?: number
  [property: string]: any
}

/**
 * RadarData
 */
export interface RadarData {
  dictationExercise?: number
  guide1?: number
  guide2?: number
  pronunciation?: number
  usageMcQuiz?: number
  [property: string]: any
}

/**
 *
 * com.seechange_edu.speaking_exercise.module.dashboard.dto.UserVocabReport.VocabListProgress
 *
 * VocabListProgress
 */
export interface VocabListProgress {
  earnedPoints?: number
  lastPracticeTime?: string
  level?: number
  maxLevel?: number
  name?: string
  wordCount?: number
  [property: string]: any
}

export const useCallGetUserReportVocabBank = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ApiResponseGetUserReportVocabBank['data'] | null
  >(null)

  const call = useCallback(async (data: ApiRequestGetUserReportVocabBank) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.get<ApiResponseGetUserReportVocabBank>(
          `/userDashBoard/getVocabReport`,
          {
            param: data,
          },
        )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: null,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}
