import { LESSON_STATUS } from '~/constant/cmsLesson'
import { WordDetailInfo, WordDetailPracticeRecord } from '../words/type'

export interface ExerciseState {
  [k: string]: any
  lessonContent: LessonContent | undefined
  currentSentenceId: number | undefined
  isRecordingUserAudio: boolean
  isAssessingUserAudio: boolean
  isAssessingLessonResult: boolean
  initialProcessControlCompleted: boolean
  individualSpeakAssessDialog: {
    open: boolean
    sentence: Sentence | undefined
  }
  overallSpeakAssessDialog: {
    open: boolean
  }
  welcomeDialog: {
    open: boolean
  }
  halfwayDialog: {
    open: boolean
  }
  wordPracticeDialog: {
    open: boolean
    dataId: any
    dataObj: Partial<WordDetailInfo> | null
    listData: WordDetailPracticeRecord[]
  }
  practiceAgainDialog: {
    open: boolean
  }
}

export interface LessonContent {
  id: number
  courseId: number
  refId: string
  refCourseId: string
  sequence: string
  name: string
  type: string
  locale: string
  audioVoice: string
  gifUrl: string
  status: LESSON_STATUS
  result: LessonResult | null
  description: string | null
  descriptionI18n: { [k: string]: string } | null
  welcome: string | null
  welcomeI18n: { [k: string]: string } | null
  sentences: Sentence[]
  userDTO: {
    avatarUrl: string | null
    email: string
    firstname: string
    id: number
    lastname: string
    locale: string
  }
  nextContentId: number | null
  practiceCount?: number
  maxAttempts?: number
}

export interface Sentence {
  id: number | null
  courseId: number
  contentId: number
  sequence: number
  lessonRole: LessonRole
  text: string
  syntax:
    | {
        beginOffset: number
        dictionaryId: number | null
        dictionaryIPA: string | null
        dictionaryValue: { [k: string]: string }
        lemma: string
        partOfSpeech: string
        text: string
      }[]
    | null
  audioUrl: string
  result: AzureSpeakAssessResult | null
  userAudioUrl: string | null
  isRecording?: boolean
  i18n: { [k: string]: string } | null
  userSentenceId: number | null
}

export type LessonRole = 'Teacher' | 'Student' | 'System'

export interface LessonResult {
  missingWord: number | null
  wordToImprove: number | null
  improveWords: string[]
  prosodyScore: number | null
  accuracyScore: number | null
  fluencyScore: number | null
  pronScore: number | null
  completenessScore: number
  summary: { [k: string]: string | null } | null
  suggestion: { [k: string]: string | null } | null
}

export interface AzureSpeakAssessResult {
  id: string
  snr: number
  nbest: AzureNbestItem[]
  score: number
  offset: number
  channel: number
  duration: number
  displayText: string
  userAudioUrl: string | null
  recognitionStatus: string
}

export interface AzureNbestItem {
  itn: string
  words: AzureWord[]
  display: string
  lexical: string
  maskedITN: string
  confidence: number
  pronunciationAssessment: AzureNbestItemPronunciationAssessment
}

export interface AzureWord {
  word: string
  offset: number
  duration: number
  pronunciationAssessment: AzureWordPronunciationAssessment
  partOfSpeech: string | null
  wordAudioUrl: string | null
  userVocabularyId: number | null
}

export interface AzureWordPronunciationAssessment {
  feedback: AzureWordPronunciationAssessmentFeedback
  errorType: string
  accuracyScore: number
}

export interface AzureWordPronunciationAssessmentFeedback {
  prosody: {
    break: {
      errorTypes: string[]
      breakLength: number
      missingBreak: null
      unexpectedBreak: null
    }
    intonation: {
      monotone: {
        syllablePitchDeltaConfidence: number
      }
      errorTypes: string[]
    }
  }
}

export interface AzureNbestItemPronunciationAssessment {
  pronScore: number
  fluencyScore: number
  prosodyScore: number
  accuracyScore: number
  completenessScore: number
}
