import React, { useState } from 'react'
import styles from './index.module.scss'
import classNames from 'classnames'
import { CaretUpFilled } from '@ant-design/icons'

export interface AISummaryProps {
  className?: string
  summaryContent: React.ReactNode
  summaryDefaultOpen?: boolean
  suggestionContent: React.ReactNode
  suggestionDefaultOpen?: boolean
}

export default function AISummary(props: AISummaryProps) {
  const {
    className,
    summaryContent,
    summaryDefaultOpen,
    suggestionContent,
    suggestionDefaultOpen,
  } = props

  const [isShowSummaryContent, setIsShowSummaryContent] =
    useState(summaryDefaultOpen)
  const [isShowSuggestionContent, setIsShowSuggestionContent] = useState(
    suggestionDefaultOpen,
  )

  return (
    <div className={classNames(styles.summarySection, className)}>
      <div className={styles.layout}>
        <div className={styles.title}>{`What did the AI teacher say?`}</div>
        <div
          className={classNames(
            styles.summaryCard,
            isShowSummaryContent ? '' : styles.collapsed,
          )}
        >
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
        </div>
        <div
          className={classNames(
            styles.suggestionCard,
            isShowSuggestionContent ? '' : styles.collapsed,
          )}
        >
          <div className={styles.layout}>
            <div
              className={classNames(styles.header, {
                [styles.collapsed]: !isShowSuggestionContent,
              })}
              onClick={() => setIsShowSuggestionContent((prev) => !prev)}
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
        </div>
      </div>
    </div>
  )
}
