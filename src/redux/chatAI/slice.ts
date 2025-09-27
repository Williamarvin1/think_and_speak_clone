import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import { AppState, AppThunk } from '../store'
import { ChatAIState, Message } from './type'
import { useSelector } from 'react-redux'
import { useMemo } from 'react'
import { Model, StorageKeys } from '~/constant/aiChat'

export const initialState = {
  messages: [],
  currentMessageId: null,
  roomId: null,
  isSystemThinking: false,
  isSystemAnswering: false,
  isSystemAborting: false,
  isSystemPlaying: false,
  isUserRecordingAudio: false,
  isUserSending: false,
  isUserTransScripting: false,
  isUserStopSystemAnswering: false,
  isUserStopSystemPlayingAudio: false,
  model: Model.GPT,
} as ChatAIState

const isStorageMessages = true
const isStorageSettings = true

const chatAISlice = createSlice({
  name: 'chatAI',
  initialState,
  reducers: {
    setState: (
      state: ChatAIState,
      action: PayloadAction<Partial<ChatAIState>>,
    ) => {
      Object.entries(action.payload).forEach(([k, v]) => {
        if (Object.hasOwn(state, k)) {
          state[k] = v
        }
      })
    },
    appendMessage: (state: ChatAIState, action: PayloadAction<Message>) => {
      const message = action.payload
      state.messages.push(message)
      state.currentMessageId = message.id

      if (isStorageMessages) {
        localStorage.setItem(
          StorageKeys.Messages,
          JSON.stringify(state.messages),
        )
      }
    },
    updateMessage: (
      state: ChatAIState,
      action: PayloadAction<Partial<Message>>,
    ) => {
      state.messages = state.messages.map((message) => {
        if (action.payload.id === message.id) {
          return {
            ...message,
            ...action.payload,
          }
        }
        return message
      })

      if (isStorageMessages) {
        localStorage.setItem(
          StorageKeys.Messages,
          JSON.stringify(state.messages),
        )
      }
    },
    updateCurrentMessage: (
      state: ChatAIState,
      action: PayloadAction<Partial<Message>>,
    ) => {
      state.messages = state.messages.map((message) => {
        if (state.currentMessageId === message.id) {
          return {
            ...message,
            ...action.payload,
          }
        }
        return message
      })
    },
    appendCurrentMessageContent: (
      state: ChatAIState,
      action: PayloadAction<Message['content']>,
    ) => {
      state.messages = state.messages.map((message) => {
        if (state.currentMessageId === message.id) {
          return {
            ...message,
            content: message.content + action.payload,
          }
        }
        return message
      })

      if (isStorageMessages) {
        localStorage.setItem(
          StorageKeys.Messages,
          JSON.stringify(state.messages),
        )
      }
    },
    removeMessage: (
      state: ChatAIState,
      action: PayloadAction<Message['id']>,
    ) => {
      const index = state.messages.findIndex(
        (message) => action.payload === message.id,
      )
      if (index < 0) {
        return
      }
      const isActiveItem = action.payload === state.currentMessageId
      state.messages.splice(index)
      if (isActiveItem) {
        state.currentMessageId = state.messages[state.messages.length - 1]?.id
      }

      if (isStorageMessages) {
        localStorage.setItem(
          StorageKeys.Messages,
          JSON.stringify(state.messages),
        )
      }
    },
    clearMessages: (state: ChatAIState) => {
      state.messages = state.messages.slice(0, 1)
      state.roomId = null

      if (isStorageMessages) {
        localStorage.setItem(
          StorageKeys.Messages,
          JSON.stringify(state.messages),
        )
      }
    },
    switchModel: (
      state: ChatAIState,
      action: PayloadAction<ChatAIState['model']>,
    ) => {
      state.model = action.payload

      if (isStorageSettings) {
        if (state.model) {
          localStorage.setItem(StorageKeys.Model, state.model)
        }
      }
    },
    clearSettings: (state: ChatAIState) => {
      state.model = null

      if (isStorageSettings) {
        localStorage.removeItem(StorageKeys.Model)
      }
    },
  },
})

export const selectChatAI = (state: AppState) => state.chatAI

export const useSelectCurrentMessage = () => {
  const { messages, currentMessageId } = useSelector(selectChatAI)
  const currentMessage = useMemo(() => {
    return messages.find((message) => currentMessageId === message.id)
  }, [messages, currentMessageId])
  return currentMessage
}

export const chatAIActions = chatAISlice.actions
export default chatAISlice.reducer
