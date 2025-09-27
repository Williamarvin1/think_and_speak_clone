import { useEffect } from 'react'
import useBreakpoints from '~/hooks/useBreakpoints'

export const useBreakPointStyle = () => {
  const breakpoints = useBreakpoints()

  useEffect(() => {
    // update body style
    document.body.classList.toggle('mobile', breakpoints.isMobile)
    document.body.classList.toggle('tablet', breakpoints.isTablet)
    document.body.classList.toggle('desktop', breakpoints.isDesktop)
  }, [breakpoints])
}
