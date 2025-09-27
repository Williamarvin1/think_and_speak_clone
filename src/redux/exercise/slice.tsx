import { PayloadAction, createSelector, createSlice } from '@reduxjs/toolkit'
import { useSelector } from 'react-redux'
import Router from 'next/router'
import { AppState } from '../store'
import { ExerciseState } from './types'
import { useMemo } from 'react'

export const initialState = {
  lessonContent: undefined,
  currentSentenceId: undefined,
  isRecordingUserAudio: false,
  isAssessingUserAudio: false,
  isAssessingLessonResult: false,
  initialProcessControlCompleted: false,
  individualSpeakAssessDialog: {
    open: false,
    sentence: undefined,
  },
  overallSpeakAssessDialog: {
    open: false,
  },
  welcomeDialog: {
    open: false,
  },
  halfwayDialog: {
    open: false,
  },
  practiceAgainDialog: {
    open: false,
  },
  wordPracticeDialog: {
    open: false,
    dataId: null,
    dataObj: null,
    listData: [],
  },
} as ExerciseState

const exerciseSlice = createSlice({
  name: 'exercise',
  initialState,
  reducers: {
    setState: (
      state: ExerciseState,
      action: PayloadAction<Partial<ExerciseState>>,
    ) => {
      Object.entries(action.payload).forEach(([k, v]) => {
        if (Object.hasOwn(state, k)) {
          state[k] = v
        }
      })
    },
    setLessonContent: (state: ExerciseState, action: PayloadAction<any>) => {
      state.lessonContent = action.payload
    },
    updateLessonContent: (
      state: ExerciseState,
      action: PayloadAction<Partial<ExerciseState['lessonContent']>>,
    ) => {
      if (!state.lessonContent) {
        return
      }
      state.lessonContent = {
        ...state.lessonContent,
        ...action.payload,
      }
    },
    updateCurrentSentence: (
      state: ExerciseState,
      action: PayloadAction<{ id: number | any }>,
    ) => {
      console.log('updateCurrentSentence', state, action.payload)
      const sentenceIndex = state.lessonContent?.sentences?.findIndex(
        (sentence) => action.payload?.id === sentence?.sequence,
      )
      if ('number' !== typeof sentenceIndex || -1 === sentenceIndex) {
        state.currentSentenceId = undefined
      } else {
        state.currentSentenceId =
          state.lessonContent?.sentences?.[sentenceIndex]?.sequence
      }
    },
    finishCurrentSentence: (state: ExerciseState) => {
      console.log('finishCurrentSentence', state)
      const { currentSentenceId, lessonContent } = state
      if (!lessonContent || !Array.isArray(lessonContent.sentences)) {
        return
      }
      let currentSentenceIndex = lessonContent.sentences.findIndex(
        (sentence) => currentSentenceId === sentence.sequence,
      )
      // if (-1 === currentSentenceIndex) {
      //   currentSentenceIndex = 0
      // }
      const restSentences = lessonContent.sentences.slice(
        currentSentenceIndex + 1,
      )
      if (0 === restSentences.length) {
        return
      }
      // const nextSentence = restSentences.find(
      //   (sentence) => 'Student' === sentence.lessonRole && !sentence.result,
      // )
      // const nextSentence = restSentences.find(
      //   (sentence) => 'Student' === sentence.lessonRole && !sentence.result,
      // )
      const nextSentence = restSentences[0]
      if (!nextSentence) {
        return
      }
      console.log(
        'prevSentenceId',
        state.currentSentenceId,
        'nextSentenceId',
        nextSentence.sequence,
      )
      state.currentSentenceId = nextSentence.sequence
    },
    restartLessonPractice: (state: ExerciseState) => {
      if (!state.lessonContent) {
        return
      }
      state.lessonContent = {
        ...state.lessonContent,
        result: null,
        sentences: state.lessonContent.sentences.map((sentence) => {
          if ('Student' !== sentence.lessonRole) {
            return sentence
          }
          return {
            ...sentence,
            userAudioUrl: null,
            result: null,
          }
        }),
      }
      // restore lesson procedure
      state.currentSentenceId = undefined
      state.initialProcessControlCompleted = false
    },
    setIsRecordingUserAudio: (
      state: ExerciseState,
      action: PayloadAction<boolean>,
    ) => {
      state.isRecordingUserAudio = action.payload
    },
    setIsAssessingUserAudio: (
      state: ExerciseState,
      action: PayloadAction<boolean>,
    ) => {
      state.isAssessingUserAudio = action.payload
    },
    toggleIndividualSpeakAssessDialog: (
      state: ExerciseState,
      action: PayloadAction<boolean>,
    ) => {
      state.individualSpeakAssessDialog.open = action.payload
    },
    updateIndividualSpeakAssessDialogSentence: (
      state: ExerciseState,
      action: PayloadAction<any>,
    ) => {
      state.individualSpeakAssessDialog = {
        ...state.individualSpeakAssessDialog,
        sentence: action.payload,
      }
      // state.individualSpeakAssessDialog.sentence = action.payload
    },
    updateStudentSentenceAudioAndAssessment: (
      state: ExerciseState,
      action: PayloadAction<any>,
    ) => {
      // console.log(
      //   'updateStudentSentenceAudioAndAssessment',
      //   state,
      //   action.payload,
      // )
      const { sentenceId, userAudioUrl, assessmentResult } = action.payload
      if (state.lessonContent) {
        state.lessonContent.sentences = [
          ...state.lessonContent.sentences.map((sentence) => {
            if (sentenceId === sentence.sequence) {
              // console.log(sentence.userAudioUrl, userAudioUrl)
              return {
                ...sentence,
                userAudioUrl,
                result: assessmentResult,
              }
            } else {
              return sentence
            }
          }),
        ]
        // const index = state.lessonContent.sentences.findIndex(
        //   (sentence) => sentenceId === sentence.sequence,
        // )
        // if (index >= 0) {
        //   state.lessonContent.sentences[index].userAudioUrl = userAudioUrl
        //   state.lessonContent.sentences[index].result = assessmentResult
        // }
      }
    },
    toggleOverallSpeakAssessDialog: (
      state: ExerciseState,
      action: PayloadAction<any>,
    ) => {
      state.overallSpeakAssessDialog = {
        ...state.overallSpeakAssessDialog,
        open: action.payload,
      }
    },
    updateLessonAssessment: (
      state: ExerciseState,
      action: PayloadAction<any>,
    ) => {
      if (state.lessonContent) {
        state.lessonContent = {
          ...state.lessonContent,
          result: action.payload,
        }
      }
    },
    toggleWelcomeDialog: (
      state: ExerciseState,
      action: PayloadAction<boolean>,
    ) => {
      state.welcomeDialog.open = action.payload
    },
    toggleHalfwayDialog: (
      state: ExerciseState,
      action: PayloadAction<boolean>,
    ) => {
      state.halfwayDialog.open = action.payload
    },
    setWordPracticeProps: (
      state: ExerciseState,
      action: PayloadAction<Partial<ExerciseState['wordPracticeDialog']>>,
    ) => {
      state.wordPracticeDialog = {
        ...state.wordPracticeDialog,
        ...action.payload,
      }
    },
    setPracticeAgainProps: (
      state: ExerciseState,
      action: PayloadAction<Partial<ExerciseState['practiceAgainDialog']>>,
    ) => {
      state.practiceAgainDialog = {
        ...state.practiceAgainDialog,
        ...action.payload,
      }
    },
  },
})

export const selectExercise = (state: AppState) => {
  return state.exercise
}

export const selectWelcomeDialog = (state: AppState) => {
  return selectExercise(state).welcomeDialog
}

export const selectHalfwayDialog = (state: AppState) => {
  return selectExercise(state).halfwayDialog
}

export const selectLessonContent = (state: AppState) => {
  return selectExercise(state).lessonContent
}

export const selectLessonSentences = (state: AppState) => {
  return selectLessonContent(state)?.sentences
}

export const useSelectLessonStudentSentences = () => {
  const sentences = useSelector(selectLessonSentences)
  const studentSentences = useMemo(() => {
    if (Array.isArray(sentences)) {
      return sentences.filter((sentence) => 'Student' === sentence.lessonRole)
    } else {
      return []
    }
  }, [sentences])
  return studentSentences
}

export const selectCurrentSentenceId = (state: AppState) => {
  return selectExercise(state).currentSentenceId
}

export const selectRecordingUserAudio = (state: AppState) => {
  return selectExercise(state).isRecordingUserAudio
}

export const selectAssessingUserAudio = (state: AppState) => {
  return selectExercise(state).isAssessingUserAudio
}

export const useSelectCurrentSentence = () => {
  const sentences = useSelector(selectLessonSentences)
  const currentSentenceId = useSelector(selectCurrentSentenceId)
  const currentSentence = useMemo(() => {
    if (!Array.isArray(sentences)) {
      return null
    }
    const currentSentenceIndex = sentences.findIndex(
      (sentence) => currentSentenceId === sentence.sequence,
    )
    if (-1 === currentSentenceIndex) {
      return null
    }
    return sentences[currentSentenceIndex]
  }, [sentences, currentSentenceId])
  return currentSentence
}

export const useSelectIsSentenceRecording = (id: number) => {
  const sentence = useSelectSentenceById(id)
  const currentSentenceId = useSelector(selectCurrentSentenceId)
  const isRecordingUserAudio = useSelector(selectRecordingUserAudio)
  const isSentenceRecording = useMemo(() => {
    return (
      'Student' === sentence?.lessonRole &&
      id === currentSentenceId &&
      isRecordingUserAudio
    )
  }, [currentSentenceId, id, isRecordingUserAudio, sentence?.lessonRole])
  return isSentenceRecording
}

export const useSelectIsSentenceAssessing = (id: number) => {
  const sentence = useSelectSentenceById(id)
  const currentSentenceId = useSelector(selectCurrentSentenceId)
  const isAssessingUserAudio = useSelector(selectAssessingUserAudio)
  const isSentenceAssessing = useMemo(() => {
    return (
      'Student' === sentence?.lessonRole &&
      id === currentSentenceId &&
      isAssessingUserAudio
    )
  }, [currentSentenceId, id, isAssessingUserAudio, sentence?.lessonRole])
  return isSentenceAssessing
}

export const useSelectSentenceById = (id: number) => {
  const sentences = useSelector(selectLessonSentences)
  const sentence = useMemo(() => {
    if (!Array.isArray(sentences)) {
      return null
    }
    return sentences.find((sentence) => id == sentence.sequence)
  }, [sentences, id])
  return sentence
}

export const useSelectIsRecordBtnDisabled = () => {
  const currentSentence = useSelectCurrentSentence()
  const isAssessingUserAudio = useSelector(selectAssessingUserAudio)
  const isRecordBtnDisabled = useMemo(() => {
    return 'Student' !== currentSentence?.lessonRole || isAssessingUserAudio
  }, [currentSentence, isAssessingUserAudio])
  return isRecordBtnDisabled
}

export const useSelectHasPracticed = () => {
  const lessonContent = useSelector(selectLessonContent)
  const lessonResult = lessonContent?.result
  const lessonSentences = lessonContent?.sentences
  const hasPracticed = useMemo(() => {
    return (
      lessonResult ||
      (Array.isArray(lessonSentences) &&
        lessonSentences.some(
          (sentence) => 'Student' === sentence.lessonRole && sentence.result,
        ))
    )
  }, [lessonResult, lessonSentences])
  return hasPracticed
}

export const useSelectIsPracticeDone = () => {
  const lessonContent = useSelector(selectLessonContent)
  const lessonSentences = useSelector(selectLessonSentences)
  const currentSentenceId = useSelector(selectCurrentSentenceId)
  const isPracticeDone = useMemo(() => {
    if (lessonContent?.result) {
      return true
    }
    // 到了最后一个段落 && 所有学生段落都有评分
    if (!Array.isArray(lessonSentences)) {
      return false
    }
    const currentSentenceIndex = lessonSentences.findIndex(
      (sentence) => currentSentenceId === sentence.sequence,
    )
    const isCurrentSentenceLast =
      currentSentenceIndex === lessonSentences.length - 1
    if (isCurrentSentenceLast) {
      const studentSentences = lessonSentences.filter(
        ({ lessonRole }) => 'Student' === lessonRole,
      )
      if (0 === studentSentences.length) {
        return false
      }
      const isAllStudentSentencesAssessed = studentSentences.every(
        ({ result }) => result,
      )
      return isAllStudentSentencesAssessed
    }
    return false
  }, [lessonContent, lessonSentences, currentSentenceId])
  return isPracticeDone
}

export const exerciseAction = exerciseSlice.actions
export default exerciseSlice.reducer
