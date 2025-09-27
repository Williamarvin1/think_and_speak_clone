export interface TaskContentText {
  [key: string]: any
  contentType?: 'Text'
  text?: string
}

export interface TaskContentVideo {
  [key: string]: any
  contentType?: 'Video'
  videoUrl?: string
  thumbnailUrl?: string
  duration?: number
  transcript?: any
  description?: any
  subtitleList?: Subtitle[]
}

export interface Subtitle {
  [key: string]: any
  url?: string
  lang?: string
}

export type TaskContentQuiz = TaskContentQuizItem[]

export type TaskContentQuizItem = TaskContentQuizMC

export interface TaskContentQuizMC {
  contentType?: 'Quiz'
  type?: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE'
  timeLimit?: number
  question?: string
  explanation?: string
  correctAnswers?: string[]
  options?: TaskContentQuizMCOption[]
}

export interface TaskContentQuizMCOption {
  id?: string
  text?: string
  isCorrect?: boolean
}

export interface TaskContentExternal {
  [key: string]: any
  contentType?: 'External'
  apiKey?: any
  callbackUrl?: any
  description?: any
  externalConfig?: any
  externalId?: string
  externalType?: string
  externalUrl?: string
}

export interface TaskContentDownload {
  [key: string]: any
  contentType?: 'Download'
  downloadUrl?: string
  fileName?: string
}

export interface TaskContentUpload {
  [key: string]: any
  contentType?: 'Upload'
}

export interface TaskContentSpeaking {
  [key: string]: any
  contentType?: 'Speaking'
  contentId?: number
}

export interface TaskContentDragAndDrop {
  [key: string]: any
  contentType?: 'Drag'
  questions?: TaskContentDragAndDropQuestion[]
  answers?: TaskContentDragAndDropAnswer[]
}

export interface TaskContentDragAndDropQuestion {
  [key: string]: any
  id?: string
  sequence?: number
  question?: string
  answerId?: string
}

export interface TaskContentDragAndDropAnswer {
  [key: string]: any
  id?: string
  content?: string
}

export type TaskPracticeQuizMC = TaskPracticeItemQuizMC[][]

export interface TaskPracticeItemQuizMC {
  [key: string]: any
  selectedItems?: string[]
  costSeconds?: number
  isCorrect?: boolean
  practiceTime?: string
  contentType?: 'Quiz' | string
}

export type TaskPracticeDragAndDrop = {
  [key: string]: any
  contentType?: 'Drag'
  practice?: {
    id?: string
    selectedQuestionId?: string
    isCorrect?: boolean
    practiceTime?: string
  }[]
}[]
