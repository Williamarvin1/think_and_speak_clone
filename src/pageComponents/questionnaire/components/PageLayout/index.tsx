import React, { useEffect, useRef, useState } from 'react'
import styles from './index.module.scss'
import classNames from 'classnames'

export interface PageLayoutProps {
  heading?: React.ReactNode
  trailing?: React.ReactNode
  children?: React.ReactNode
  className?: string
}

const PageLayout: React.FC<PageLayoutProps> = (props) => {
  const { heading, trailing, children, className } = props

  const headingWrapperRef = useRef<HTMLDivElement>(null)
  const trailingWrapperRef = useRef<HTMLDivElement>(null)

  const [headingHeight, setHeadingHeight] = useState(0)
  const [trailingHeight, setTrailingHeight] = useState(0)

  useEffect(() => {
    const headingObserver = headingWrapperRef.current
      ? new ResizeObserver((entries) => {
          const entry = entries[0]
          if (entry) {
            setHeadingHeight(entry.contentRect.height)
          }
        })
      : null
    if (headingWrapperRef.current) {
      headingObserver?.observe(headingWrapperRef.current)
    }

    const trailingObserver = trailingWrapperRef.current
      ? new ResizeObserver((entries) => {
          const entry = entries[0]
          if (entry) {
            setTrailingHeight(entry.contentRect.height)
          }
        })
      : null
    if (trailingWrapperRef.current) {
      trailingObserver?.observe(trailingWrapperRef.current)
    }

    return () => {
      headingObserver?.disconnect()
      trailingObserver?.disconnect()
    }
  }, [heading, trailing])

  return (
    <div className={classNames(styles.pageLayout, className)}>
      <div
        className={classNames(styles.pageMain)}
        style={{
          paddingTop: headingHeight,
          paddingBottom: trailingHeight,
        }}
      >
        {children}
      </div>
      {heading && (
        <div className={styles.pageHeading} ref={headingWrapperRef}>
          {heading}
        </div>
      )}
      {trailing && (
        <div className={styles.pageTrailing} ref={trailingWrapperRef}>
          {trailing}
        </div>
      )}
    </div>
  )
}

export default PageLayout
