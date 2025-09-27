import { useState, useEffect } from 'react'
import { debounce } from 'lodash'

type BreakpointConfig = {
  mobile: number
  tablet: number
  desktop: number
}

type BreakPoints = {
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
}

const defaultBreakpoints: BreakpointConfig = {
  mobile: 375,
  tablet: 768,
  desktop: 1440,
}

const useBreakpoints = (
  breakpoints: BreakpointConfig = defaultBreakpoints,
): BreakPoints => {
  const [breakpoint, setBreakpoint] = useState<BreakPoints>(() => {
    const width = window.innerWidth
    const isMobile = width < breakpoints.tablet
    const isTablet = width >= breakpoints.tablet && width < breakpoints.desktop
    const isDesktop = width >= breakpoints.desktop
    return { isMobile, isTablet, isDesktop }
  })

  useEffect(() => {
    const updateBreakpoints = debounce(() => {
      const width = window.innerWidth
      const isMobile = width < breakpoints.tablet
      const isTablet =
        width >= breakpoints.tablet && width < breakpoints.desktop
      const isDesktop = width >= breakpoints.desktop

      setBreakpoint({ isMobile, isTablet, isDesktop })
    }, 100)

    updateBreakpoints()

    window.addEventListener('resize', updateBreakpoints)
    return () => {
      window.removeEventListener('resize', updateBreakpoints)
      updateBreakpoints.cancel()
    }
  }, [breakpoints.desktop, breakpoints.tablet])

  return breakpoint
}

export default useBreakpoints
