import classNames from 'classnames'
import React, { useEffect, useRef, useState } from 'react'
import Marquee, { MarqueeProps } from 'react-fast-marquee'

export type AutoScrollMarqueeProps = MarqueeProps & {
  className?: string
  containerClassName?: string
}

export default function AutoScrollMarquee(props: AutoScrollMarqueeProps) {
  const { children, className, containerClassName, ...restProps } = props

  const containerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [shouldScroll, setShouldScroll] = useState(false)

  useEffect(() => {
    const checkOverflow = () => {
      if (containerRef.current && contentRef.current) {
        const containerWidth = containerRef.current.offsetWidth
        const contentWidth = contentRef.current.scrollWidth
        setShouldScroll(contentWidth > containerWidth)
      }
    }

    checkOverflow()
    window.addEventListener('resize', checkOverflow)

    return () => {
      window.removeEventListener('resize', checkOverflow)
    }
  }, [children])

  return (
    <div
      ref={containerRef}
      className={classNames(`w-full overflow-hidden`, containerClassName)}
    >
      {shouldScroll ? (
        <Marquee {...restProps}>
          <div ref={contentRef} className={classNames(className)}>
            {children}
          </div>
        </Marquee>
      ) : (
        <div ref={contentRef} className={classNames(className)}>
          {children}
        </div>
      )}
    </div>
  )
}
