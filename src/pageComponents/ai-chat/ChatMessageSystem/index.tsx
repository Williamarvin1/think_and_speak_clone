import React from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import Image from 'next/image'
import imgAvatar from '~/assets/images/ai-chat-system-avatar.png'
import imgAvatarShadow from '~/assets/images/ai-chat-system-shadow.png'
import { Message, MessageType } from '~/redux/chatAI/type'
import { useSelector } from 'react-redux'
import { chatAIActions, selectChatAI } from '~/redux/chatAI/slice'
import { LoadingOutlined } from '@ant-design/icons'
import { useDispatch } from 'react-redux'
import classNames from 'classnames'
import imgSpeaking from '~/assets/images/ai-chat-system-speaking.gif'

interface Props {
  message: Message
}

export default function ChatMessageSystem({ message }: Props) {
  const dispatch = useDispatch()

  const {
    isSystemThinking,
    isSystemAnswering,
    isSystemAborting,
    isSystemPlaying,
    currentMessageId,
  } = useSelector(selectChatAI)

  const isActive = currentMessageId === message.id

  const isThinking = isActive && isSystemThinking
  const isAnswering = isActive && isSystemAnswering
  const isAborting = isActive && isSystemAborting
  const isSpeaking = isActive && isSystemPlaying

  const isLoading = isThinking || isAborting

  const handleStopAnswer = () => {
    if (isAnswering) {
      dispatch(chatAIActions.setState({ isUserStopSystemAnswering: true }))
    }
  }

  const handleStopPlay = () => {
    if (isSpeaking) {
      dispatch(chatAIActions.setState({ isUserStopSystemPlayingAudio: true }))
    }
  }

  return (
    <div
      className={classNames(styles.chatMessageSystem, {
        [styles.activeOutput]: isThinking || isAnswering,
      })}
    >
      <div className={styles.meta}>
        <div className={styles.avatar}>
          <div className={styles.avatarIcon}>
            <Image src={imgAvatar} alt="" />
          </div>
          <div className={styles.avatarShadow}>
            <Image src={imgAvatarShadow} alt="" />
          </div>
        </div>
      </div>
      <div className={styles.content}>
        <div className={styles.message}>
          <div className={styles.messageText}>
            {(isThinking
              ? `AI tutor is thinking about that`
              : message.content || 'Something went wrong') +
              (isThinking || isAnswering || isAborting ? ' ...' : '')}
          </div>
          {isLoading && (
            <div className={styles.loadingIndicator}>
              <LoadingOutlined className={styles.loadingIcon} spin />
            </div>
          )}
        </div>
        {((isAnswering && !isAborting) || isSpeaking) && (
          <div className={styles.messageActions}>
            {isAnswering && !isAborting && (
              <button
                className={stylesButton['btn-ai-chat-primary-ghost']}
                onClick={handleStopAnswer}
              >{`Pause output`}</button>
            )}
            {isSpeaking && (
              <div className={styles.speakingIndicator}>
                <Image src={imgSpeaking} alt="" />
                <div className={styles.skipButtonWrapper}>
                  <button
                    className={styles.skipButton}
                    onClick={handleStopPlay}
                  >
                    {`Skip`}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
