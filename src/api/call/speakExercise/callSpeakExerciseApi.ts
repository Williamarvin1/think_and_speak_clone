import { useCallback, useState } from 'react'
import { SpeakExerciseApi } from '~/api/api-speak-exercise'
import { ApiResponse } from '../type'
import { callApi } from '../utils'
import { LessonResult } from '~/redux/exercise/types'
import { ApiError } from '~/api/api-error'
import { useDispatch } from 'react-redux'
import { exerciseAction } from '~/redux/exercise/slice'
import {
  lessonContent,
  lessonResult,
  sentenceAssessment,
} from '~/constant/speakExercise'
import { PrimaryApi } from '~/api/api'
// import { Sentence } from '~/redux/exercise/types'

export type LessonContent = {
  id: number
  courseId: number
  refId: string
  refCourseId: string
  name: string
  type: string
  locale: string
  gifUrl: string | null
  result: string | null
  sentences: Sentence[]
  description: string | null
  descriptionI18n: { [k: string]: string } | null
  welcome: string | null
  welcomeI18n: { [k: string]: string } | null
  status: string
  createTime: string
  updateTime: string
  userDTO: {
    avatarUrl: string | null
    email: string
    firstname: string
    lastname: string
    id: number
    locale: string
  }
}

export type Sentence = {
  id: number
  courseId: number
  contentId: number
  sequence: number
  lessonRole: LessonRole
  text: string
  audioUrl: string | null
  videoStart: number
  videoEnd: number
  result: {} | null
  userAudioUrl: null
  i18n: { [k: string]: string } | null
  hasSpeech?: boolean
}

export type LessonRole = 'Teacher' | 'Student' | 'System'

export type getLessonContentRequest = {
  contentId: any
}

export type getLessonContentResponse = ApiResponse<LessonContent>

export const useCallGetLessonContent = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<getLessonContentResponse | null>(null)
  const dispatch = useDispatch()

  const callGetLessonContent = useCallback(
    async (data: getLessonContentRequest) =>
      await callApi(async () => {
        const result = await SpeakExerciseApi.get<getLessonContentResponse>(
          `/content/getContent`,
          {
            param: data,
          },
        )

        // const result = await new Promise((resolve) => {
        //   setTimeout(() => {
        //     resolve({
        //       data: lessonContent,
        //       statusCode: 200,
        //     })
        //   }, 1000)
        // })

        if (result?.data) {
          const lessonContent = {
            ...result.data,
            result:
              'string' === typeof result.data.result
                ? JSON.parse(result.data.result)
                : result.data.result,
            sentences: result.data.sentences.map((sentence) => {
              let resultData = null
              try {
                resultData = JSON.parse(sentence.result as string)
              } catch (err) {}
              return {
                ...sentence,
                result: resultData,
              }
            }),
          }
          dispatch(exerciseAction.setLessonContent(lessonContent))
        }

        setData(result)
        return result
      }, setIsLoading),
    [dispatch],
  )
  return { callGetLessonContent, isLoading, data }
}

export type uploadSpeakPracticeResponse = ApiResponse<Sentence>

export const useCallUploadSpeakPractice = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<uploadSpeakPracticeResponse | null>(null)

  const callUploadSpeakPractice = useCallback(
    async (data: FormData) =>
      await callApi(async () => {
        const result = await SpeakExerciseApi.post<uploadSpeakPracticeResponse>(
          `/userSentence/uploadUserSentence`,
          {
            type: 'multipart/form-data',
            body: data,
            config: {
              timeout: 1000 * 60 * 60,
            },
          },
        )

        // const result = await new Promise((resolve) => {
        //   setTimeout(() => {
        //     resolve({
        //       data: sentenceAssessment,
        //       statusCode: 200,
        //     })
        //   }, 1000)
        // })

        setData(result)
        return result
      }, setIsLoading),
    [],
  )
  return { callUploadSpeakPractice, isLoading, data }
}

export type clearLessonPracticeRequest = {
  contentId: number
}

export type clearLessonPracticeResponse = ApiResponse<any>

export const useCallClearLessonPractice = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<clearLessonPracticeResponse | null>(null)

  const callClearLessonPractice = useCallback(
    async (data: clearLessonPracticeRequest) =>
      await callApi(async () => {
        const result = await SpeakExerciseApi.get<clearLessonPracticeResponse>(
          `/userContent/restartUserContent`,
          {
            param: data,
          },
        )

        // const result = await new Promise((resolve) => {
        //   setTimeout(() => {
        //     resolve({
        //       data: null,
        //       statusCode: 200,
        //     })
        //   }, 1000)
        // })

        setData(result)
        return result
      }, setIsLoading),
    [],
  )
  return { callClearLessonPractice, isLoading, data }
}

export type getLessonAssessmentRequest = {
  contentId: number
}

export type getLessonAssessmentResponse = ApiResponse<LessonResult>

export const useCallGetLessonAssessment = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<getLessonAssessmentResponse | null>(null)

  const callGetLessonAssessment = useCallback(
    async (data: getLessonAssessmentRequest) =>
      await callApi(async () => {
        const result = await SpeakExerciseApi.get<getLessonAssessmentResponse>(
          `/userContent/getUserContentResult`,
          {
            param: data,
          },
        )

        // const result = await new Promise((resolve) => {
        //   setTimeout(() => {
        //     resolve({
        //       data: lessonResult,
        //       statusCode: 200,
        //     })
        //   }, 1000)
        // })

        setData(result)
        return result
      }, setIsLoading),
    [],
  )
  return { callGetLessonAssessment, isLoading, data }
}

export type getWordVoiceRequest = {
  word?: string
  [property: string]: any
}

export type getWordVoiceResponse = ApiResponse<string>

export const useCallGetWordVoice = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<getWordVoiceResponse | null>(null)

  const call = useCallback(
    async (data: getWordVoiceRequest) =>
      await callApi(async () => {
        const result = await SpeakExerciseApi.get<getWordVoiceResponse>(
          `/userVocabulary/getWordVoice`,
          {
            param: data,
          },
        )

        // const result = await new Promise((resolve) => {
        //   setTimeout(() => {
        //     resolve({
        //       data: lessonResult,
        //       statusCode: 200,
        //     })
        //   }, 1000)
        // })

        setData(result)
        return result
      }, setIsLoading),
    [],
  )
  return { call, isLoading, data }
}
