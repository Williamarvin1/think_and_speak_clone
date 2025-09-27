export const StorageKeys = {
  Messages: 'messagesAIChat',
  Model: 'modelAIChat',
} as const

export const INPUT_TEXT_MAX_LENGTH = 1000

export const INPUT_AUDIO_MAX_DURATION = 30

export const Model = {
  GPT: 'GPT',
  RAG: 'RAG',
} as const

export type Model = (typeof Model)[keyof typeof Model]

export const modelDefault = Model.GPT
