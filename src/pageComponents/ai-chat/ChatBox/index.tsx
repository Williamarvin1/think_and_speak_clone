import React, { useEffect, useRef } from 'react'
import styles from './index.module.scss'
import dynamic from 'next/dynamic'
import ChatHeader from '../ChatHeader'
import ChatDialogues from '../ChatDialogues'
const ChatFooter = dynamic(() => import('../ChatFooter'), { ssr: false })
import { useDispatch } from 'react-redux'
import { useSelector } from 'react-redux'
import {
  chatAIActions,
  selectChatAI,
  useSelectCurrentMessage,
} from '~/redux/chatAI/slice'
import { MessageFrom, MessageType } from '~/redux/chatAI/type'
import { Model, StorageKeys } from '~/constant/aiChat'
import {
  ChatTextToSpeechEventDataAudio,
  ChatTextToSpeechEventDataText,
  ChatTextToSpeechEventType,
  useCallChatSpeechToSpeech,
  useCallChatSpeechToText,
  useCallChatTextToSpeech,
  useCallChatTextToText,
  useCallChatCancelSpeechToText,
  useCallChatCancelTextToText,
  useCallChatCancelTextToSpeech,
  useCallChatCancelSpeechToSpeech,
  useCallChatTextToTextRAG,
  useCallChatCancelTextToTextRAG,
  useCallChatSpeechToSpeechRAG,
  useCallChatCancelSpeechToSpeechRAG,
  useCallChatTextToSpeechRAG,
  useCallChatCancelTextToSpeechRAG,
} from '~/api/call/studentPlatform/callAITutorApi'
import { base64ToArrayBuffer, parseEvent } from '~/utils/utils'
import useAudioStream from '~/hooks/useAudioStream'
import { message } from 'antd'
import { modelDefault } from '../../../constant/aiChat'

let buffer = ''
let currentActiveChunkIndexText: number | null = null
let currentActiveChunkIndexAudio: number | null = null
let bufferedEventChunksText: ChatTextToSpeechEventDataText[] = []
let bufferedEventChunksAudio: ChatTextToSpeechEventDataAudio[] = []
const CHUNK_INDEX_START = 0

const CHAT_SESSION_EXPIRED_DURATION = 1000 * 60 * 30
let lastMessageSendTimestamp: number | null = null

interface Props {}

export default function ChatBox({}: Props) {
  const dispatch = useDispatch()

  const {
    // messages,
    isSystemAnswering,
    isUserStopSystemAnswering,
    isUserStopSystemPlayingAudio,
    roomId,
    model,
  } = useSelector(selectChatAI)
  const currentMessage = useSelectCurrentMessage()

  const refToPlayAudioMessageId = useRef('')

  const { appendChunk, stop, isPlaying, bufferedCount } = useAudioStream()

  const { call: callChatTextToText } = useCallChatTextToText()
  const { call: callChatCancelTextToText } = useCallChatCancelTextToText()

  const { call: callChatSpeechToText } = useCallChatSpeechToText()
  const { call: callChatCancelSpeechToText } = useCallChatCancelSpeechToText()

  const { call: callChatTextToSpeech } = useCallChatTextToSpeech()
  const { call: callChatCancelTextToSpeech } = useCallChatCancelTextToSpeech()

  const { call: callChatSpeechToSpeech } = useCallChatSpeechToSpeech()
  const { call: callChatCancelSpeechToSpeech } =
    useCallChatCancelSpeechToSpeech()

  const { call: callChatTextToTextRAG } = useCallChatTextToTextRAG()
  const { call: callChatCancelTextToTextRAG } = useCallChatCancelTextToTextRAG()

  const { call: callChatTextToSpeechRAG } = useCallChatTextToSpeechRAG()
  const { call: callChatCancelTextToSpeechRAG } =
    useCallChatCancelTextToSpeechRAG()

  const { call: callChatSpeechToSpeechRAG } = useCallChatSpeechToSpeechRAG()
  const { call: callChatCancelSpeechToSpeechRAG } =
    useCallChatCancelSpeechToSpeechRAG()

  // read storage and insert placeholder system message on empty
  useEffect(() => {
    let messages = []
    try {
      messages = JSON.parse(localStorage.getItem(StorageKeys.Messages) || '')
    } catch (err: any) {
      console.log('localStorage.getItem(StorageKeys.Messages) err', err)
    }
    if (Array.isArray(messages) && messages.length > 0) {
      dispatch(chatAIActions.setState({ messages }))
    } else {
      const newMessage = {
        id: `chat-${Date.now()}`,
        from: MessageFrom.System,
        content: `Hello, I am your AI Tutor, nice to meet you! Now you can speak freely.`,
        type: MessageType.Text,
      }
      dispatch(chatAIActions.appendMessage(newMessage))
    }

    let model = localStorage.getItem(StorageKeys.Model) as Model
    if (!Object.values(Model).includes(model)) {
      model = modelDefault
    }
    dispatch(chatAIActions.switchModel(model))
  }, [dispatch])

  // useEffect(() => {
  //   if (!messages.length) {
  //     const newMessage = {
  //       id: `chat-${Date.now()}`,
  //       from: MessageFrom.System,
  //       content: `Hello, I am an AI teacher, nice to meet you! Now you can speak freely.`,
  //       type: MessageType.Text,
  //     }
  //     dispatch(chatAIActions.appendMessage(newMessage))
  //   }
  // }, [dispatch, messages])

  // stop system playing answer on component unmount
  useEffect(() => {
    dispatch(
      chatAIActions.setState({
        isSystemPlaying: isPlaying,
      }),
    )

    return () => {
      if (isPlaying) {
        stop()
      }
    }
  }, [dispatch, isPlaying, stop])

  // stop system playing answer on user demand
  useEffect(() => {
    if (isPlaying && isUserStopSystemPlayingAudio) {
      console.log('\nstop playing system audio\n')
      stop()
      dispatch(chatAIActions.setState({ isUserStopSystemPlayingAudio: false }))
      refToPlayAudioMessageId.current = ''
    }
  }, [dispatch, isPlaying, stop, isUserStopSystemPlayingAudio])

  // stop system answering
  useEffect(() => {
    const fetchStopAnswer = async () => {
      try {
        if (!roomId) {
          return
        }
        const reqData = {
          session_id: roomId,
        }

        if (MessageType.Text === currentMessage?.type) {
          dispatch(chatAIActions.setState({ isSystemAborting: true }))

          // const result = await callChatCancelTextToText(reqData)
          // const result = await callChatCancelTextToTextRAG(reqData)
          // const result = await callChatCancelTextToSpeech(reqData)
          // const result = await callChatCancelTextToSpeechRAG(reqData)
          const call =
            Model.RAG === model
              ? callChatCancelTextToTextRAG
              : callChatCancelTextToText
          const result = await call(reqData)
          console.log('callChatCancelTextToText', reqData, result)
          // console.log('callChatCancelTextToSpeech', reqData, result)

          dispatch(chatAIActions.setState({ isSystemAborting: false }))
          const { statusCode, data, error } = result ?? {}
          if (200 === statusCode && 'cancelled' === data?.status) {
            dispatch(chatAIActions.setState({ isSystemAnswering: false }))
          }
          return
        }
        if (MessageType.Audio === currentMessage?.type) {
          dispatch(chatAIActions.setState({ isSystemAborting: true }))

          // const result = await callChatCancelSpeechToText(reqData)
          // const result = await callChatCancelSpeechToSpeech(reqData)
          // const result = await callChatCancelSpeechToSpeechRAG(reqData)
          const call =
            Model.RAG === model
              ? callChatCancelSpeechToSpeechRAG
              : callChatCancelSpeechToSpeech
          const result = await call(reqData)
          // console.log('callChatCancelSpeechToText', reqData, result)
          console.log('callChatCancelSpeechToSpeech', reqData, result)

          dispatch(chatAIActions.setState({ isSystemAborting: false }))
          const { statusCode, data, error } = result ?? {}
          if (200 === statusCode && 'cancelled' === data?.status) {
            dispatch(chatAIActions.setState({ isSystemAnswering: false }))
          }
          return
        }
      } catch (err: any) {
        console.log('fetchStopAnswer err', err)
      }
    }

    if (isSystemAnswering && isUserStopSystemAnswering) {
      fetchStopAnswer()
      dispatch(chatAIActions.setState({ isUserStopSystemAnswering: false }))
    }
  }, [
    callChatCancelSpeechToSpeech,
    callChatCancelSpeechToSpeechRAG,
    // callChatCancelSpeechToText,
    // callChatCancelTextToSpeech,
    callChatCancelTextToText,
    callChatCancelTextToTextRAG,
    // callChatCancelTextToSpeechRAG,
    currentMessage?.type,
    dispatch,
    isSystemAnswering,
    isUserStopSystemAnswering,
    roomId,
    model,
  ])

  const fetchSendText = async (text: string) => {
    try {
      if (!text.trim().length) {
        return
      }
      const now = Date.now()
      const isNewConversation =
        !roomId ||
        !lastMessageSendTimestamp ||
        now - lastMessageSendTimestamp >= CHAT_SESSION_EXPIRED_DURATION
      lastMessageSendTimestamp = now

      const reqData = {
        message: text.trim(),
        new_conversation: isNewConversation,
        session_id: isNewConversation ? '' : roomId,
      }

      const newMessageUser = {
        id: `chat-${Date.now()}`,
        from: MessageFrom.User,
        content: reqData.message,
        type: MessageType.Text,
      }
      dispatch(chatAIActions.appendMessage(newMessageUser))
      dispatch(chatAIActions.setState({ isUserSending: true }))

      const call =
        Model.RAG === model ? callChatTextToTextRAG : callChatTextToText
      // const result = await callChatTextToText(reqData)
      // const result = await callChatTextToTextRAG(reqData)
      const result = await call(reqData)
      console.log('callChatTextToText', reqData, result)

      dispatch(chatAIActions.setState({ isUserSending: false }))
      const { response, statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error)
      }

      const newMessageSystem = {
        id: `chat-${Date.now()}`,
        from: MessageFrom.System,
        content: '',
        type: MessageType.Text,
      }
      dispatch(chatAIActions.appendMessage(newMessageSystem))
      dispatch(chatAIActions.setState({ isSystemThinking: true }))

      const reader = response?.body?.getReader()
      if (reader) {
        while (true) {
          const { done, value } = await reader.read()

          // if (isSystemThinking && !isSystemAnswering) {
          dispatch(
            chatAIActions.setState({
              isSystemThinking: false,
              isSystemAnswering: true,
            }),
          )
          // }

          if (done) {
            console.log('stream done')
            dispatch(chatAIActions.setState({ isSystemAnswering: false }))
            break
          }
          const newContent = new TextDecoder().decode(value, { stream: true })
          console.log(newContent)
          dispatch(chatAIActions.appendCurrentMessageContent(newContent))
        }
      }
    } catch (err: any) {
      console.log(`fetchSendText err`, err)
      message.error(err?.message || `Request failed`)
    }
  }

  const fetchSendTextWithAudioOutput = async (text: string) => {
    try {
      if (!text.trim().length) {
        return
      }
      const now = Date.now()
      const isNewConversation =
        !roomId ||
        !lastMessageSendTimestamp ||
        now - lastMessageSendTimestamp >= CHAT_SESSION_EXPIRED_DURATION
      lastMessageSendTimestamp = now

      const reqData = {
        message: text.trim(),
        new_conversation: isNewConversation,
        session_id: isNewConversation ? '' : roomId,
      }

      const newMessageUser = {
        id: `chat-${Date.now()}`,
        from: MessageFrom.User,
        content: reqData.message,
        type: MessageType.Text,
      }
      dispatch(chatAIActions.appendMessage(newMessageUser))
      dispatch(chatAIActions.setState({ isUserSending: true }))

      // const result = await callChatTextToSpeech(reqData)
      // const result = await callChatTextToSpeechRAG(reqData)
      const call =
        Model.RAG === model ? callChatTextToSpeechRAG : callChatTextToSpeech
      const result = await call(reqData)
      console.log('callChatTextToSpeech', reqData, result)

      dispatch(chatAIActions.setState({ isUserSending: false }))
      const { response, statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error)
      }

      const newMessageSystem = {
        id: `chat-${Date.now()}`,
        from: MessageFrom.System,
        content: '',
        type: MessageType.Text,
      }
      dispatch(chatAIActions.appendMessage(newMessageSystem))
      dispatch(chatAIActions.setState({ isSystemThinking: true }))
      refToPlayAudioMessageId.current = newMessageSystem.id

      // restore stream audio player
      stop()
      buffer = ''
      currentActiveChunkIndexText = null
      currentActiveChunkIndexAudio = null
      bufferedEventChunksText = []
      bufferedEventChunksAudio = []

      const reader = response?.body?.getReader()
      if (reader) {
        while (true) {
          const { done, value } = await reader.read()

          if (done) {
            console.log('stream done')
            dispatch(
              chatAIActions.setState({
                isSystemAnswering: false,
                isUserStopSystemPlayingAudio: false,
              }),
            )
            break
          }

          const newContent = new TextDecoder().decode(value, { stream: true })
          // console.log(newContent)

          buffer += newContent
          let eventEndIndex
          while ((eventEndIndex = buffer.indexOf('\n\n')) >= 0) {
            const eventData = buffer.slice(0, eventEndIndex)
            buffer = buffer.slice(eventEndIndex + 2)
            const parsedEventData = parseEvent(eventData)
            // console.log('parsedEventData', parsedEventData)
            if (ChatTextToSpeechEventType.Text === parsedEventData.event) {
              try {
                const data: ChatTextToSpeechEventDataText = JSON.parse(
                  parsedEventData.data,
                )
                console.log('parsedEventData.data text', data)

                // if (isSystemThinking && !isSystemAnswering) {
                dispatch(
                  chatAIActions.setState({
                    isSystemThinking: false,
                    isSystemAnswering: true,
                  }),
                )
                // }

                // new chunk come, push to buffer, iterate buffer for next chunk util no next chunk in buffer
                bufferedEventChunksText.push(data)
                let nextChunkIndex =
                  'number' === typeof currentActiveChunkIndexText
                    ? currentActiveChunkIndexText + 1
                    : CHUNK_INDEX_START
                let nextChunkIndexInBuffered
                while (
                  (nextChunkIndexInBuffered = bufferedEventChunksText.findIndex(
                    (chunk) => nextChunkIndex === chunk.text_index,
                  )) >= 0
                ) {
                  const nextChunk = bufferedEventChunksText.splice(
                    nextChunkIndexInBuffered,
                    1,
                  )[0]
                  console.log(
                    'nextChunk',
                    nextChunkIndex,
                    nextChunk,
                    bufferedEventChunksText,
                  )
                  if (nextChunk.text) {
                    dispatch(
                      chatAIActions.appendCurrentMessageContent(nextChunk.text),
                    )
                  }
                  currentActiveChunkIndexText = nextChunk.text_index
                  nextChunkIndex = currentActiveChunkIndexText + 1
                }
              } catch (err: any) {
                console.log('parsedEventData.event text err', err)
              }
            } else if (
              ChatTextToSpeechEventType.Audio === parsedEventData.event
            ) {
              try {
                const data: ChatTextToSpeechEventDataAudio = JSON.parse(
                  parsedEventData.data,
                )
                console.log('parsedEventData.data sentence-audio', data)

                if (newMessageSystem.id === refToPlayAudioMessageId.current) {
                  // new chunk come, push to buffer, iterate buffer for next chunk util no next chunk in buffer
                  bufferedEventChunksAudio.push(data)
                  let nextChunkIndex =
                    'number' === typeof currentActiveChunkIndexAudio
                      ? currentActiveChunkIndexAudio + 1
                      : CHUNK_INDEX_START
                  let nextChunkIndexInBuffered
                  while (
                    (nextChunkIndexInBuffered =
                      bufferedEventChunksAudio.findIndex(
                        (chunk) => nextChunkIndex === chunk.audio_index,
                      )) >= 0
                  ) {
                    const nextChunk = bufferedEventChunksAudio.splice(
                      nextChunkIndexInBuffered,
                      1,
                    )[0]
                    console.log(
                      'nextChunk',
                      nextChunkIndex,
                      nextChunk,
                      bufferedEventChunksAudio,
                    )
                    if (nextChunk?.audio?.audio) {
                      appendChunk(base64ToArrayBuffer(nextChunk.audio.audio))
                    }
                    currentActiveChunkIndexAudio = nextChunk.audio_index
                    nextChunkIndex = currentActiveChunkIndexAudio + 1
                  }
                }
              } catch (err: any) {
                console.log('parsedEventData.event sentence-audio err', err)
              }
            }
          }
        }
      }
    } catch (err: any) {
      console.log(`fetchSendText err`, err)
      message.error(err?.message || `Request failed`)
    }
  }

  const fetchSendAudio = async (audio: Blob) => {
    try {
      const now = Date.now()
      const isNewConversation =
        !roomId ||
        !lastMessageSendTimestamp ||
        now - lastMessageSendTimestamp >= CHAT_SESSION_EXPIRED_DURATION
      lastMessageSendTimestamp = now

      const reqData = new FormData()
      reqData.append('file', audio, '.wav')
      reqData.append('new_conversation', String(isNewConversation))
      reqData.append('session_id', isNewConversation ? '' : roomId)

      const newMessageUser = {
        id: `chat-${Date.now()}`,
        from: MessageFrom.User,
        content: '',
        type: MessageType.Audio,
      }
      dispatch(chatAIActions.appendMessage(newMessageUser))
      dispatch(chatAIActions.setState({ isUserSending: true }))
      dispatch(chatAIActions.setState({ isUserTransScripting: true }))

      const result = await callChatSpeechToText(reqData)
      console.log('callChatSpeechToText', reqData, result)
      dispatch(chatAIActions.setState({ isUserSending: false }))
      dispatch(chatAIActions.setState({ isUserTransScripting: false }))

      const { response, statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error)
      }
      const newContent = data?.recognizeText || `Something went wrong`
      dispatch(chatAIActions.appendCurrentMessageContent(newContent))

      const newMessageSystem = {
        id: `chat-${Date.now()}`,
        from: MessageFrom.System,
        content: '',
        type: MessageType.Audio,
      }
      dispatch(chatAIActions.appendMessage(newMessageSystem))
      dispatch(chatAIActions.setState({ isSystemThinking: true }))
      const reader = response?.body?.getReader()
      if (reader) {
        while (true) {
          const { done, value } = await reader.read()

          // if (isSystemThinking && !isSystemAnswering) {
          dispatch(
            chatAIActions.setState({
              isSystemThinking: false,
              isSystemAnswering: true,
            }),
          )
          // }

          if (done) {
            console.log('stream done')
            dispatch(chatAIActions.setState({ isSystemAnswering: false }))
            break
          }
          const newContent = new TextDecoder().decode(value)
          console.log(newContent)
          dispatch(chatAIActions.appendCurrentMessageContent(newContent))
        }
      }
    } catch (err: any) {
      console.log('fetchSendAudio err', err)
      message.error(err?.message || `Request failed`)
    }
  }

  const fetchSendAudioWithAudioOutput = async (audio: Blob) => {
    try {
      const now = Date.now()
      const isNewConversation =
        !roomId ||
        !lastMessageSendTimestamp ||
        now - lastMessageSendTimestamp >= CHAT_SESSION_EXPIRED_DURATION
      lastMessageSendTimestamp = now

      const reqData = new FormData()
      reqData.append('file', audio, '.wav')
      reqData.append('new_conversation', String(isNewConversation))
      reqData.append('session_id', isNewConversation ? '' : roomId)

      const newMessageUser = {
        id: `chat-${Date.now()}`,
        from: MessageFrom.User,
        content: '',
        type: MessageType.Audio,
      }
      dispatch(chatAIActions.appendMessage(newMessageUser))
      dispatch(chatAIActions.setState({ isUserSending: true }))
      dispatch(chatAIActions.setState({ isUserTransScripting: true }))

      // const result = await callChatSpeechToSpeech(reqData)
      // const result = await callChatSpeechToSpeechRAG(reqData)
      const call =
        Model.RAG === model ? callChatSpeechToSpeechRAG : callChatSpeechToSpeech
      const result = await call(reqData)
      console.log('callChatSpeechToSpeech', reqData, result)
      dispatch(chatAIActions.setState({ isUserSending: false }))
      dispatch(chatAIActions.setState({ isUserTransScripting: false }))

      const { response, statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error)
      }
      const newContent = data?.recognizeText || `Something went wrong`
      dispatch(chatAIActions.appendCurrentMessageContent(newContent))

      const newMessageSystem = {
        id: `chat-${Date.now()}`,
        from: MessageFrom.System,
        content: '',
        type: MessageType.Audio,
      }
      dispatch(chatAIActions.appendMessage(newMessageSystem))
      dispatch(chatAIActions.setState({ isSystemThinking: true }))
      refToPlayAudioMessageId.current = newMessageSystem.id

      // restore stream audio player
      stop()
      buffer = ''
      currentActiveChunkIndexText = null
      currentActiveChunkIndexAudio = null
      bufferedEventChunksText = []
      bufferedEventChunksAudio = []

      const reader = response?.body?.getReader()
      if (reader) {
        while (true) {
          const { done, value } = await reader.read()

          if (done) {
            console.log('stream done')
            dispatch(
              chatAIActions.setState({
                isSystemAnswering: false,
                isUserStopSystemPlayingAudio: false,
              }),
            )
            break
          }

          const newContent = new TextDecoder().decode(value, { stream: true })
          // console.log(newContent)

          buffer += newContent
          let eventEndIndex
          while ((eventEndIndex = buffer.indexOf('\n\n')) >= 0) {
            const eventData = buffer.slice(0, eventEndIndex)
            buffer = buffer.slice(eventEndIndex + 2)
            const parsedEventData = parseEvent(eventData)
            // console.log('parsedEventData', parsedEventData)
            if (ChatTextToSpeechEventType.Text === parsedEventData.event) {
              try {
                const data: ChatTextToSpeechEventDataText = JSON.parse(
                  parsedEventData.data,
                )
                console.log('parsedEventData.data text', data)

                // if (isSystemThinking && !isSystemAnswering) {
                dispatch(
                  chatAIActions.setState({
                    isSystemThinking: false,
                    isSystemAnswering: true,
                  }),
                )
                // }

                // new chunk come, push to buffer, iterate buffer for next chunk util no next chunk in buffer
                bufferedEventChunksText.push(data)
                let nextChunkIndex =
                  'number' === typeof currentActiveChunkIndexText
                    ? currentActiveChunkIndexText + 1
                    : CHUNK_INDEX_START
                let nextChunkIndexInBuffered
                while (
                  (nextChunkIndexInBuffered = bufferedEventChunksText.findIndex(
                    (chunk) => nextChunkIndex === chunk.text_index,
                  )) >= 0
                ) {
                  const nextChunk = bufferedEventChunksText.splice(
                    nextChunkIndexInBuffered,
                    1,
                  )[0]
                  console.log(
                    'nextChunk',
                    nextChunkIndex,
                    nextChunk,
                    bufferedEventChunksText,
                  )
                  if (nextChunk.text) {
                    dispatch(
                      chatAIActions.appendCurrentMessageContent(nextChunk.text),
                    )
                  }
                  currentActiveChunkIndexText = nextChunk.text_index
                  nextChunkIndex = currentActiveChunkIndexText + 1
                }
              } catch (err: any) {
                console.log('parsedEventData.event text err', err)
              }
            } else if (
              ChatTextToSpeechEventType.Audio === parsedEventData.event
            ) {
              try {
                const data: ChatTextToSpeechEventDataAudio = JSON.parse(
                  parsedEventData.data,
                )
                console.log('parsedEventData.data sentence-audio', data)

                if (newMessageSystem.id === refToPlayAudioMessageId.current) {
                  // new chunk come, push to buffer, iterate buffer for next chunk util no next chunk in buffer
                  bufferedEventChunksAudio.push(data)
                  let nextChunkIndex =
                    'number' === typeof currentActiveChunkIndexAudio
                      ? currentActiveChunkIndexAudio + 1
                      : CHUNK_INDEX_START
                  let nextChunkIndexInBuffered
                  while (
                    (nextChunkIndexInBuffered =
                      bufferedEventChunksAudio.findIndex(
                        (chunk) => nextChunkIndex === chunk.audio_index,
                      )) >= 0
                  ) {
                    const nextChunk = bufferedEventChunksAudio.splice(
                      nextChunkIndexInBuffered,
                      1,
                    )[0]
                    console.log(
                      'nextChunk',
                      nextChunkIndex,
                      nextChunk,
                      bufferedEventChunksAudio,
                    )
                    if (nextChunk?.audio?.audio) {
                      appendChunk(base64ToArrayBuffer(nextChunk.audio.audio))
                    }
                    currentActiveChunkIndexAudio = nextChunk.audio_index
                    nextChunkIndex = currentActiveChunkIndexAudio + 1
                  }
                }
              } catch (err: any) {
                console.log('parsedEventData.event sentence-audio err', err)
              }
            }
          }
        }
      }
    } catch (err: any) {
      console.log('fetchSendAudio err', err)
      message.error(err?.message || `Request failed`)
    }
  }

  const handleSendTextQuestion = (text: string) => {
    fetchSendText(text)
    // fetchSendTextWithAudioOutput(text)
  }

  const handleSendAudioQuestion = (audio: Blob) => {
    // fetchSendAudio(audio)
    fetchSendAudioWithAudioOutput(audio)
  }

  return (
    <div className={styles.chatBox}>
      <div className={styles.chatBoxLayout}>
        <ChatHeader />
        <div className={`flex-auto min-h-0 overflow-hidden`}>
          <ChatDialogues />
        </div>
        <ChatFooter
          onSendText={handleSendTextQuestion}
          onSendAudio={handleSendAudioQuestion}
        />
      </div>
    </div>
  )
}
