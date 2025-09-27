import { Model } from '~/constant/aiChat'

export interface ChatAIState {
  [k: string]: any
  messages: Message[]
  currentMessageId: string | null
  roomId: string | null
  isSystemThinking: boolean
  isSystemAnswering: boolean
  isSystemAborting: boolean
  isSystemPlaying: boolean
  isUserRecordingAudio: boolean
  isUserSending: boolean
  isUserTransScripting: boolean
  isUserStopSystemAnswering: boolean
  isUserStopSystemPlayingAudio: boolean
  model: Model | null
}

export type Message = {
  id: string
  from: MessageFrom
  content: string
  type: MessageType
}

export enum MessageFrom {
  System = 'system',
  User = 'user',
}

export enum MessageType {
  Text = 'text',
  Audio = 'audio',
}
