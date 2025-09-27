import React, { useEffect, useRef } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import ChatMessageSystem from '../ChatMessageSystem'
import ChatMessageUser from '../ChatMessageUser'
import {
  chatAIActions,
  selectChatAI,
  useSelectCurrentMessage,
} from '~/redux/chatAI/slice'
import { useSelector } from 'react-redux'
import { MessageFrom } from '~/redux/chatAI/type'
import { useDispatch } from 'react-redux'

interface Props {}

export default function ChatDialogues({}: Props) {
  const dispatch = useDispatch()
  const refMessages = useRef<HTMLDivElement | null>(null)
  const refInitialScrollToBottom = useRef(false)

  const {
    messages,
    isUserSending,
    isUserTransScripting,
    isUserRecordingAudio,
    isSystemThinking,
    isSystemAnswering,
    isSystemAborting,
    isSystemPlaying,
  } = useSelector(selectChatAI)

  const currentMessage = useSelectCurrentMessage()
  const isCurrentMessageUser = MessageFrom.User === currentMessage?.from
  const isCurrentMessageSystem = MessageFrom.System === currentMessage?.from
  const currentMessageContent = currentMessage?.content
  const isAppActive =
    isUserSending ||
    isUserTransScripting ||
    isUserRecordingAudio ||
    isSystemThinking ||
    isSystemAnswering ||
    isSystemAborting ||
    isSystemPlaying

  useEffect(() => {
    const scrollContainer = refMessages.current
    if (
      !refInitialScrollToBottom.current &&
      messages.length > 0 &&
      scrollContainer
    ) {
      setTimeout(() => {
        scrollContainer.scrollTo({
          top: scrollContainer.scrollHeight,
          behavior: 'instant',
        })
        refInitialScrollToBottom.current = true
      }, 100)
    }
  }, [messages])

  useEffect(() => {
    const scrollContainer = refMessages.current
    if (!scrollContainer) {
      return
    }
    if (
      (isCurrentMessageUser &&
        (isUserSending || (isUserTransScripting && currentMessageContent))) ||
      (isCurrentMessageSystem &&
        (isSystemThinking || (isSystemAnswering && currentMessageContent)))
    ) {
      scrollContainer.scrollTo({
        top: scrollContainer.scrollHeight,
        behavior: 'smooth',
      })
    }
  }, [
    isCurrentMessageSystem,
    isSystemAnswering,
    isUserSending,
    isUserTransScripting,
    isCurrentMessageUser,
    currentMessageContent,
    isSystemThinking,
  ])

  const handleClearChats = () => {
    dispatch(chatAIActions.clearMessages())
  }

  return (
    <div className={styles.chatDialogues}>
      <div className={styles.chatMessages} ref={refMessages}>
        {messages.map((message) => {
          if (MessageFrom.System === message.from) {
            return <ChatMessageSystem key={message.id} message={message} />
          }
          if (MessageFrom.User === message.from) {
            return <ChatMessageUser key={message.id} message={message} />
          }
          return null
        })}
      </div>
      {messages.length > 1 && !isAppActive && (
        <div className={styles.chatActions}>
          <button
            className={stylesButton['btn-ai-chat-primary']}
            onClick={handleClearChats}
            disabled={isAppActive}
          >
            {`Clear History`}
          </button>
        </div>
      )}
    </div>
  )
}
