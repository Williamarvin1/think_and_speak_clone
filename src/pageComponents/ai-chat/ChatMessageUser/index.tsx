import React from 'react'
import styles from './index.module.scss'
import Image from 'next/image'
import imgAvatar from '~/assets/images/ai-chat-user-avatar.png'
import { Message, MessageType } from '~/redux/chatAI/type'
import { useSelector } from 'react-redux'
import { selectChatAI } from '~/redux/chatAI/slice'
import { LoadingOutlined } from '@ant-design/icons'

interface Props {
  message: Message
}

export default function ChatMessageUser({ message }: Props) {
  const {
    isUserSending,
    isUserRecordingAudio,
    isUserTransScripting,
    currentMessageId,
  } = useSelector(selectChatAI)

  const isActive = currentMessageId === message.id

  const isSending = isActive && isUserSending
  const isRecording = isActive && isUserRecordingAudio
  const isTransScripting = isActive && isUserTransScripting

  const isLoading = isSending || isTransScripting

  return (
    <div className={styles.chatMessageUser}>
      <div className={styles.meta}>
        <div className={styles.avatar}>
          <div className={styles.avatarIcon}>
            <Image src={imgAvatar} alt="" />
          </div>
        </div>
      </div>
      <div className={styles.content}>
        <div className={styles.message}>
          <div className={styles.messageText}>
            {isActive && MessageType.Audio === message.type
              ? isTransScripting
                ? message.content
                  ? message.content + ' ...'
                  : `Recognizing audio ...`
                : message.content
              : message.content}
          </div>
          {isLoading && (
            <div className={styles.loadingIndicator}>
              <LoadingOutlined className={styles.loadingIcon} spin />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
