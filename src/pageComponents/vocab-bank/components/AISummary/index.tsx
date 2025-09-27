import React, { useEffect, useState } from 'react'
import styles from './index.module.scss'
import classNames from 'classnames'
import { CaretUpFilled } from '@ant-design/icons'
import { Skeleton } from 'antd'
import Image from 'next/image'
import imgAvatar from '~/assets/images/ai-chat-system-avatar.png'

export interface AISummaryProps {
  className?: string
  summaryContent: React.ReactNode
  summaryDefaultOpen?: boolean
  suggestionContent: React.ReactNode
  suggestionDefaultOpen?: boolean
  isLoading?: boolean
}

export default function AISummary(props: AISummaryProps) {
  const {
    className,
    summaryContent,
    summaryDefaultOpen,
    suggestionContent,
    suggestionDefaultOpen,
    isLoading,
  } = props

  const [isShowSummaryContent, setIsShowSummaryContent] =
    useState(summaryDefaultOpen)
  const [isShowSuggestionContent, setIsShowSuggestionContent] = useState(
    suggestionDefaultOpen,
  )

  useEffect(
    () => setIsShowSummaryContent(summaryDefaultOpen),
    [summaryDefaultOpen],
  )
  useEffect(
    () => setIsShowSuggestionContent(suggestionDefaultOpen),
    [suggestionDefaultOpen],
  )

  return (
    <div className={classNames(styles.summarySection, className)}>
      <div className={styles.layout}>
        <div className={styles.heading}>
          <div className={styles.title}>{`What did the AI teacher say?`}</div>
        </div>
        <div className={styles.main}>
          <div className={styles.mainLayout}>
            <div className={styles.sider}>
              <div className={styles.avatar}>
                <Image src={imgAvatar} alt="" />
              </div>
            </div>
            <div className={styles.main}>
              <div
                className={classNames(
                  styles.summaryCard,
                  isShowSummaryContent ? '' : styles.collapsed,
                )}
              >
                {isLoading ? (
                  <Skeleton active />
                ) : (
                  <div className={styles.layout}>
                    <div
                      className={styles.header}
                      onClick={() => setIsShowSummaryContent((prev) => !prev)}
                    >
                      <div className={`flex items-center gap-2`}>
                        <div className={`flex-auto`}>
                          <div className={styles.title}>{`Summary`}</div>
                        </div>
                        <CaretUpFilled className={styles.collapseIcon} />
                      </div>
                    </div>
                    <div className={styles.content}>{summaryContent}</div>
                  </div>
                )}
              </div>
              <div
                className={classNames(
                  styles.suggestionCard,
                  isShowSuggestionContent ? '' : styles.collapsed,
                )}
              >
                {isLoading ? (
                  <Skeleton active />
                ) : (
                  <div className={styles.layout}>
                    <div
                      className={classNames(styles.header, {
                        [styles.collapsed]: !isShowSuggestionContent,
                      })}
                      onClick={() =>
                        setIsShowSuggestionContent((prev) => !prev)
                      }
                    >
                      <div className={`flex items-center gap-2`}>
                        <div className={`flex-auto`}>
                          <div className={styles.title}>{`Suggestion`}</div>
                        </div>
                        <CaretUpFilled className={styles.collapseIcon} />
                      </div>
                    </div>
                    <div className={styles.content}>{suggestionContent}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
