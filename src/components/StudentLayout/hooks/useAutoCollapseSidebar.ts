import { useEffect } from 'react'
import useBreakpoints from '~/hooks/useBreakpoints'
import { useDispatch } from 'react-redux'
import { appStudentPlatformActions } from '~/redux/appStudentPlatform/slice'

export const useAutoCollapseSidebar = () => {
  const dispatch = useDispatch()
  const breakpoints = useBreakpoints()

  useEffect(() => {
    if (breakpoints.isDesktop) {
      dispatch(appStudentPlatformActions.setIsSiderCollapsed(false))
    } else {
      dispatch(appStudentPlatformActions.setIsSiderCollapsed(true))
    }
  }, [breakpoints.isDesktop, dispatch])
}
