import { useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'

export const usePageStartInitialization = (initialOperation: () => void) => {
  const isInitialized = useRef(false)
  const { isLoadAppDataDone } = useSelector(selectAppStudentPlatform)

  useEffect(() => {
    if (isLoadAppDataDone && !isInitialized.current) {
      isInitialized.current = true
      initialOperation()
    }
  }, [isLoadAppDataDone, initialOperation])
}
