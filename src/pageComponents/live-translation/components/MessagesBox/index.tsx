import React, { useRef, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { Tag } from 'antd'
import { selectLiveTranslation, Message } from '../../slice'
import styles from './index.module.scss'
import { format, parse } from 'date-fns'

export interface StickyMessage {
  id: string
  originalText: string
  translationText: Record<string, string>
  from: 'system' | 'host'
  position: 'top' | 'bottom'
}

export interface MessagesBoxProps {
  isHost?: boolean
  stickyMessages?: StickyMessage[]
  selectedTranslationLanguage?: string
}

export default function MessagesBox({
  isHost = true,
  stickyMessages = [],
  selectedTranslationLanguage,
}: MessagesBoxProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Get messages from Redux store
  const { messages } = useSelector(selectLiveTranslation)

  // Auto-scroll messages to bottom (optional - can be removed for user-controlled scrolling)
  // useEffect(() => {
  //   messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  // }, [messages])

  // Separate sticky messages by position
  const topStickyMessages = stickyMessages.filter(
    (msg) => msg.position === 'top',
  )
  const bottomStickyMessages = stickyMessages.filter(
    (msg) => msg.position === 'bottom',
  )

  return (
    <div className={styles.messagesContainer}>
      {/* Top sticky messages */}
      {topStickyMessages.length > 0 && (
        <div className={styles.stickyTopContainer}>
          {topStickyMessages.map((stickyMessage) => (
            <div key={stickyMessage.id} className={styles.stickyMessage}>
              <div className={styles.messageContent}>
                <div className={styles.originalText}>
                  {stickyMessage.originalText}
                </div>
                {!isHost &&
                  Object.entries(stickyMessage.translationText).map(
                    ([lang, translation]) => (
                      <div key={lang} className={styles.translationText}>
                        <strong>{lang}:</strong> {translation}
                      </div>
                    ),
                  )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Scrolling messages */}
      <div className={styles.scrollingMessages}>
        {messages.map((message, index) => {
          let messageTimeFormatted = message.time
          try {
            messageTimeFormatted = format(
              parse(message.time, `yyyy-MM-dd'T'HH:mm:ss`, new Date()),
              'yyyy-MM-dd HH:mm:ss',
            )
          } catch (error) {
            console.error(error)
          }
          return (
            <div key={index} className={styles.message}>
              <div className={styles.messageHeader}>
                <span className={styles.messageTime}>
                  {messageTimeFormatted}
                </span>
                <Tag
                  color={message.from === 'system' ? 'blue' : 'green'}
                  className={styles.messageTag}
                >
                  {message.from === 'system' ? 'System' : 'Host'}
                </Tag>
              </div>
              <div className={styles.messageContent}>
                <div className={styles.originalText}>
                  {message.originalText}
                </div>
                {!isHost &&
                  Object.entries(message.translationText)
                    .filter(([lang]) => lang === selectedTranslationLanguage)
                    .map(([lang, translation]) => (
                      <div key={lang} className={styles.translationText}>
                        <strong>Translation:</strong> {translation}
                      </div>
                    ))}
              </div>
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Bottom sticky messages */}
      {bottomStickyMessages.length > 0 && (
        <div className={styles.stickyBottomContainer}>
          {bottomStickyMessages.map((stickyMessage) => (
            <div key={stickyMessage.id} className={styles.stickyMessage}>
              <div className={styles.messageContent}>
                <div className={styles.originalText}>
                  {stickyMessage.originalText}
                </div>
                {!isHost &&
                  Object.entries(stickyMessage.translationText).map(
                    ([lang, translation]) => (
                      <div key={lang} className={styles.translationText}>
                        <strong>{lang}:</strong> {translation}
                      </div>
                    ),
                  )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
