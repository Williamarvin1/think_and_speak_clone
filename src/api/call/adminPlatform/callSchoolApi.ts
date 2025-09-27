import { useCallback, useState } from 'react'
import { adminPlatformApi } from '~/api/api-admin-platform'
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
import { objectToUrlParams, objectToUrlParamsInDot, wait } from '~/utils/utils'
import { School, SchoolClass, User } from '~/redux/cmsUser/type'
import { LoginResponse } from '../studentPlatform/callLoginApi'

export type GetListSchoolRequest = any

export type GetListSchoolItem = School

export type GetListSchoolResponse = ApiResponse<GetListSchoolItem[]>

export const useCallGetListSchool = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetListSchoolResponse['data'] | null>(null)

  const call = useCallback(async (data: GetListSchoolRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.get<GetListSchoolResponse>(
        `/school/schoolList`,
        {
          param: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: [],
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type GetListSchoolClassRequest = {
  schoolId: any
}

export type GetListSchoolClassResponse = ApiResponse<SchoolClass[]>

export const useCallGetListSchoolClass = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<GetListSchoolClassResponse['data'] | null>(
    null,
  )

  const call = useCallback(async (data: GetListSchoolClassRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.get<GetListSchoolClassResponse>(
        `/school/getSchoolClassList`,
        {
          param: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: [],
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type GetListSchoolWithUnassignedForSchoolManagerRequest = any

export type GetListSchoolWithUnassignedForSchoolManagerResponse = ApiResponse<
  GetListSchoolWithUnassignedForSchoolManagerItem[]
>

export type GetListSchoolWithUnassignedForSchoolManagerItem = {
  address?: string
  createTime?: string
  domain?: string
  enName?: string
  id?: number
  level?: Level
  locale?: Locale
  name?: string
  region?: Region
  updateTime?: string
  [property: string]: any
}

export enum Level {
  Primary = 'Primary',
  Secondary = 'Secondary',
}

export enum Locale {
  En = 'en',
  ZhHK = 'zh_HK',
}

export enum Region {
  中西區 = '中西區',
  九龍城區 = '九龍城區',
  元朗區 = '元朗區',
  北區 = '北區',
  大埔區 = '大埔區',
  屯門區 = '屯門區',
  沙田區 = '沙田區',
  油尖旺區 = '油尖旺區',
  深水埗區 = '深水埗區',
  灣仔區 = '灣仔區',
  荃灣區 = '荃灣區',
  葵青區 = '葵青區',
  西貢區 = '西貢區',
  觀塘區 = '觀塘區',
  離島區 = '離島區',
  香港南區 = '香港南區',
  香港東區 = '香港東區',
  黃大仙區 = '黃大仙區',
}

export const useCallGetListSchoolWithUnassignedForSchoolManager = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    GetListSchoolWithUnassignedForSchoolManagerResponse['data'] | null
  >(null)

  const call = useCallback(
    async (data: GetListSchoolWithUnassignedForSchoolManagerRequest) => {
      return await callApi(async () => {
        const result =
          await adminPlatformApi.get<GetListSchoolWithUnassignedForSchoolManagerResponse>(
            `/school/schoolListWithUnassigned`,
            {
              param: data,
            },
          )

        // await wait(1500)
        // const result = {
        //   statusCode: 200,
        //   error: null,
        //   data: [],
        // }

        setData(result?.data ?? null)
        return result
      }, setIsLoading)
    },
    [],
  )

  return { call, isLoading, data }
}

export type GetListSchoolClassForSchoolManagerRequest = {
  schoolId: number
  year?: number | null
  grade?: string | null
  name?: string | null
  teacherIds?: number[] | null
} & ListRequestSort &
  ListRequestPage

export type GetListSchoolClassForSchoolManagerResponse =
  ListResponsePage<SchoolClass>

export const useCallGetListSchoolClassForSchoolManager = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    GetListSchoolClassForSchoolManagerResponse['data'] | null
  >(null)

  const call = useCallback(
    async (data: GetListSchoolClassForSchoolManagerRequest) => {
      return await callApi(async () => {
        const result =
          await adminPlatformApi.post<GetListSchoolClassForSchoolManagerResponse>(
            `/school/schoolManager/getClassList`,
            {
              body: data,
            },
          )

        // await wait(1500)
        // const result = {
        //   statusCode: 200,
        //   error: null,
        //   data: [],
        // }

        setData(result?.data ?? null)
        return result
      }, setIsLoading)
    },
    [],
  )

  return { call, isLoading, data }
}

export type GetListSchoolClassBySchoolIdForSchoolManagerRequest =
  GetListSchoolClassForSchoolManagerRequest

export type GetListSchoolClassBySchoolIdForSchoolManagerResponse = ApiResponse<
  SchoolClass[]
>

export const useCallGetListSchoolClassBySchoolIdForSchoolManager = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    GetListSchoolClassBySchoolIdForSchoolManagerResponse['data'] | null
  >(null)

  const call = useCallback(
    async (data: GetListSchoolClassBySchoolIdForSchoolManagerRequest) => {
      return await callApi(async () => {
        const result =
          await adminPlatformApi.get<GetListSchoolClassBySchoolIdForSchoolManagerResponse>(
            `/school/schoolManager/getClassListBySchoolId?${objectToUrlParamsInDot(data)}`,
            // {
            //   param: data,
            // },
          )

        // await wait(1500)
        // const result = {
        //   statusCode: 200,
        //   error: null,
        //   data: [],
        // }

        setData(result?.data ?? null)
        return result
      }, setIsLoading)
    },
    [],
  )

  return { call, isLoading, data }
}

export type AddSchoolClassRequest = {
  schoolId: number
  grade: string
  name: string
  teacherIds: string[]
  year: number
}

export type AddSchoolClassResponse = ApiResponse<{}>

export const useCallAddSchoolClass = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<AddSchoolClassResponse['data'] | null>(null)

  const call = useCallback(async (data: AddSchoolClassRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.post<AddSchoolClassResponse>(
        `/school/schoolManager/addClass`,
        {
          body: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: [],
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type EditSchoolClassRequest = {
  id: number
  schoolId: number
  grade: string
  name: string
  teacherIds: string[]
  year: number
}

export type EditSchoolClassResponse = ApiResponse<{}>

export const useCallEditSchoolClass = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<EditSchoolClassResponse['data'] | null>(null)

  const call = useCallback(async (data: EditSchoolClassRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.post<EditSchoolClassResponse>(
        `/school/schoolManager/editClass`,
        {
          body: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: [],
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type DeleteSchoolClassRequest = number[]

export type DeleteSchoolClassResponse = ApiResponse<{}>

export const useCallDeleteSchoolClass = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<DeleteSchoolClassResponse['data'] | null>(
    null,
  )

  const call = useCallback(async (data: DeleteSchoolClassRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.post<DeleteSchoolClassResponse>(
        `/school/schoolManager/deleteClass`,
        {
          body: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: [],
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type GetListSchoolClassForTeacherManagerRequest = {
  schoolId: any
}

export type GetListSchoolClassForTeacherManagerResponse = ApiResponse<
  SchoolClass[]
>

export const useCallGetListSchoolClassForTeacherManager = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    GetListSchoolClassForTeacherManagerResponse['data'] | null
  >(null)

  const call = useCallback(
    async (data: GetListSchoolClassForTeacherManagerRequest) => {
      return await callApi(async () => {
        const result =
          await adminPlatformApi.post<GetListSchoolClassForTeacherManagerResponse>(
            `/school/teacherManager/getClassList`,
            {
              body: data,
            },
          )

        // await wait(1500)
        // const result = {
        //   statusCode: 200,
        //   error: null,
        //   data: [],
        // }

        setData(result?.data ?? null)
        return result
      }, setIsLoading)
    },
    [],
  )

  return { call, isLoading, data }
}

export type GetProgressReportClassForSchoolManagerRequest =
  GetProgressReportClassForTeacherManagerRequest

export type GetProgressReportClassForSchoolManagerResponse =
  GetProgressReportClassForTeacherManagerResponse

export const useCallGetProgressReportClassForSchoolManager = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    GetProgressReportClassForSchoolManagerResponse['data'] | null
  >(null)

  const call = useCallback(
    async (data: GetProgressReportClassForSchoolManagerRequest) => {
      return await callApi(async () => {
        const result =
          await adminPlatformApi.get<GetProgressReportClassForSchoolManagerResponse>(
            `/school/schoolManager/classProgressReport`,
            {
              param: data,
            },
          )

        // await wait(1500)
        // const result = {
        //   statusCode: 200,
        //   error: null,
        //   data: [],
        // }

        setData(result?.data ?? null)
        return result
      }, setIsLoading)
    },
    [],
  )

  return { call, isLoading, data }
}

export type GetProgressReportClassForTeacherManagerRequest = {
  [k: string]: any
  schoolId: number | null
  schoolClassId: number
  startDate?: string | null
  endDate?: string | null
}

export type StudentProgress = {
  [k: string]: any
  accuracyScore: number | null
  averageScore: number | null
  completenessScore: number | null
  firstName: string | null
  fluencyScore: number | null
  lastName: string | null
  passWord: number | null
  practiceLesson: number | null
  prosodyScore: number | null
  scriptLastPracticeTime: string | null
  speakLastPracticeTime: string | null
  totalLesson: number | null
  totalWord: number | null
  userId: number
  wordLastPracticeTime: string | null
  scriptCostSecond: number | null
  lastActiveTime: string | null
}

export type GetProgressReportClassForTeacherManagerResponse = ApiResponse<{
  school: Partial<School>
  schoolClass: Partial<SchoolClass>
  classStudentProgresses: StudentProgress[]
}>

export const useCallGetProgressReportClassForTeacherManager = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    GetProgressReportClassForTeacherManagerResponse['data'] | null
  >(null)

  const call = useCallback(
    async (data: GetProgressReportClassForTeacherManagerRequest) => {
      return await callApi(async () => {
        const result =
          await adminPlatformApi.post<GetProgressReportClassForTeacherManagerResponse>(
            `/school/teacherManager/classProgressReport`,
            {
              body: data,
            },
          )

        // await wait(1500)
        // const result = {
        //   statusCode: 200,
        //   error: null,
        //   data: [],
        // }

        setData(result?.data ?? null)
        return result
      }, setIsLoading)
    },
    [],
  )

  return { call, isLoading, data }
}

export type GetProgressReportStudentForTeacherManagerRequest = {
  [k: string]: any
  schoolId: number | null
  userId: number
  startDate?: string | null
  endDate?: string | null
}

export type GetProgressReportStudentForTeacherManagerResponse = ApiResponse<{
  [k: string]: any
  courseProgress: CourseProgress[]
  lessonProgress: LessonProgress[]
  wordProgresses: WordProgress[]
  scriptProgresses: ScriptProgress[]
  lastPracticeTime: string | null
  totalFailWord: number
  totalCompletedLesson: number
  userDTO: Partial<User & { firstname: string; lastname: string }>
  school: Partial<School>
  schoolClass: Partial<SchoolClass>
  mostPracticeScript: (ScriptProgress & { scriptContext: string }) | null
}>

export type CourseProgress = {
  [k: string]: any
  courseId?: number
  courseName?: string
  isCompleted?: boolean
  lessons?: CourseProgressLesson[]
  userId?: number
}

export type CourseProgressLesson = {
  [k: string]: any
  id?: number
  name?: string
  isCompleted?: boolean
  tasks?: CourseProgressLessonTask[]
}

export type CourseProgressLessonTask =
  | CourseProgressLessonTaskQuiz
  | CourseProgressLessonTaskSpeaking

export type CourseProgressLessonTaskBasic = {
  [k: string]: any
  lessonId?: number
  type?: string
}

export type CourseProgressLessonTaskQuiz = CourseProgressLessonTaskBasic & {
  [k: string]: any
  type?: 'Quiz'
  totalQuestions?: number
  answerReportList?: AnswerReportItem[]
}

export type CourseProgressLessonTaskSpeaking = CourseProgressLessonTaskBasic & {
  [k: string]: any
  type?: 'Speaking'
  wrongWordsNum?: number
  archivedWordsNum?: number
}

export type AnswerReportItem = {
  [k: string]: any
  index?: number
  isCorrect?: boolean
  tryTimes?: number
}

export type LessonProgress = {
  [k: string]: any
  contentId: number | null
  sequence: number
  name: string
  lastPracticeTime: string | null
  fluency: number | null
  accuracy: number | null
  prosody: number | null
  completeness: number | null
  averageScore: number | null
  attempts: number | null
  lowestScore: number | null
  highestScore: number | null
  lastScore: number | null
  costSecond: number | null
  practiceSentence: number | null
  totalSentence: number | null
  wrongWordNum: number | null
  // contentProgresses: ContentProgress[] | null
}

export type ContentProgress = {
  [k: string]: any
  accuracy: number | null
  completeness: number | null
  fluency: number | null
  pronScore: number | null
  prosody: number | null
  userContentId: number | null
}

export type WordProgress = {
  [k: string]: any
  id: number | null
  vocabulary: string
  attempts: number
  lowestScore: number
  highestScore: number
  costSecond: number
  audioUrl: string | null
  sentenceText: string | null
  lastPracticeTime: string | null
}

export type ScriptProgress = {
  [k: string]: any
  id: number | null
  scriptName: string
  attempts: number
  lowestScore: number
  highestScore: number
  costSecond: number
}

export const useCallGetProgressReportStudentForTeacherManager = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    GetProgressReportStudentForTeacherManagerResponse['data'] | null
  >(null)

  const call = useCallback(
    async (data: GetProgressReportStudentForTeacherManagerRequest) => {
      return await callApi(async () => {
        const result =
          await adminPlatformApi.post<GetProgressReportStudentForTeacherManagerResponse>(
            `/school/teacherManager/studentProgressReport`,
            {
              body: data,
            },
          )

        // await wait(1500)
        // const result = {
        //   statusCode: 200,
        //   error: null,
        //   data: [],
        // }

        setData(result?.data ?? null)
        return result
      }, setIsLoading)
    },
    [],
  )

  return { call, isLoading, data }
}

export type GetProgressReportStudentLessonPracticesRequest = {
  [k: string]: any
  schoolId: number | null
  userId: number
  contentId: number
  startDate?: string | null
  endDate?: string | null
}

export type GetProgressReportStudentLessonPracticesResponse = ApiResponse<
  LessonPractice[]
>

export type LessonPractice = {
  accuracy?: number
  completeness?: number
  fluency?: number
  pronScore?: number
  prosody?: number
  updateTime?: string
  userContentId?: number
  summary: { [k: string]: string | null } | null
  suggestion: { [k: string]: string | null } | null
  [property: string]: any
}

export const useCallGetProgressReportStudentLessonPractices = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    GetProgressReportStudentLessonPracticesResponse['data'] | null
  >(null)

  const call = useCallback(
    async (data: GetProgressReportStudentLessonPracticesRequest) => {
      return await callApi(async () => {
        const result =
          await adminPlatformApi.post<GetProgressReportStudentLessonPracticesResponse>(
            `/school/teacherManager/studentContentChartProgress`,
            {
              body: data,
            },
          )

        // await wait(1500)
        // const result = {
        //   statusCode: 200,
        //   error: null,
        //   data: [],
        // }

        setData(result?.data ?? null)
        return result
      }, setIsLoading)
    },
    [],
  )

  return { call, isLoading, data }
}

export type GetProgressReportStudentLessonDetailRequest = {
  [k: string]: any
  schoolId: number | null
  userId: number
  contentId: number
}

export type GetProgressReportStudentLessonDetailResponse = ApiResponse<
  LessonWord[]
>

export type LessonWord = {
  audioUrl: null | string
  phonemeScores: PhonemeScore[]
  score: number
  sentenceText: string
  userSentenceId: number
  vocabulary: string
  [property: string]: any
}

export interface PhonemeScore {
  phoneme: string
  score: number
  voicePhoneme: string
  [property: string]: any
}

export const useCallGetProgressReportStudentLessonDetail = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    GetProgressReportStudentLessonDetailResponse['data'] | null
  >(null)

  const call = useCallback(
    async (data: GetProgressReportStudentLessonDetailRequest) => {
      return await callApi(async () => {
        const result =
          await adminPlatformApi.post<GetProgressReportStudentLessonDetailResponse>(
            `/school/teacherManager/studentContentDetailProgress`,
            {
              body: data,
            },
          )

        // await wait(1500)
        // const result = {
        //   statusCode: 200,
        //   error: null,
        //   data: [],
        // }

        setData(result?.data ?? null)
        return result
      }, setIsLoading)
    },
    [],
  )

  return { call, isLoading, data }
}

export type LoginStudentRequest = {
  [k: string]: any
  schoolId?: number
  userId: number
}

export type LoginStudentResponse = LoginResponse

export const useCallLoginStudent = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<LoginStudentResponse['data'] | null>(null)

  const call = useCallback(async (data: LoginStudentRequest) => {
    return await callApi(async () => {
      const result = await adminPlatformApi.post<LoginStudentResponse>(
        `/user/manager/loginStudent?${objectToUrlParams(data)}`,
        // {
        //   body: data,
        // },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: [],
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type GetProgressReportStudentScriptRecordsRequest = {
  [k: string]: any
  contentId?: number
  endDate?: string
  schoolId?: number
  scriptId?: number
  startDate?: string
  userId?: number
}

export type GetProgressReportStudentScriptRecordsResponse = ApiResponse<
  {
    [k: string]: any
    AccuracyScore: number
    CompletenessScore: number
    FluencyScore: number
    practiceTime: string
    PronScore: number
    ProsodyScore: number
  }[]
>

export const useCallGetProgressReportStudentScriptRecords = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    GetProgressReportStudentScriptRecordsResponse['data'] | null
  >(null)

  const call = useCallback(
    async (data: GetProgressReportStudentScriptRecordsRequest) => {
      return await callApi(async () => {
        const result =
          await adminPlatformApi.post<GetProgressReportStudentScriptRecordsResponse>(
            `/school/teacherManager/studentScriptProgress`,
            {
              body: data,
            },
          )

        // await wait(1500)
        // const result = {
        //   statusCode: 200,
        //   error: null,
        //   data: [],
        // }

        setData(result?.data ?? null)
        return result
      }, setIsLoading)
    },
    [],
  )

  return { call, isLoading, data }
}
