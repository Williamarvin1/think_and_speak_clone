import { useState, useEffect, useRef } from 'react'

export function useScrollSpace<T extends HTMLElement>() {
  const containerRef = useRef<T>(null)
  const [scrollInfo, setScrollInfo] = useState({
    canScrollLeft: false,
    canScrollRight: false,
    isScrollable: false,
  })

  const checkScrollSpace = () => {
    if (!containerRef.current) return

    const container = containerRef.current
    const isScrollable = container.scrollWidth > container.clientWidth
    const canScrollLeft = container.scrollLeft > 0
    const canScrollRight =
      Math.ceil(container.scrollLeft) <
      container.scrollWidth - container.clientWidth

    setScrollInfo({
      canScrollLeft,
      canScrollRight,
      isScrollable,
    })
  }

  useEffect(() => {
    checkScrollSpace()

    const container = containerRef.current
    if (container) {
      container.addEventListener('scroll', checkScrollSpace)
      window.addEventListener('resize', checkScrollSpace)

      return () => {
        container.removeEventListener('scroll', checkScrollSpace)
        window.removeEventListener('resize', checkScrollSpace)
      }
    }
  }, [])

  return { containerRef, scrollInfo, checkScrollSpace }
}
