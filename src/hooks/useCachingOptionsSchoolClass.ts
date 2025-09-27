import { useEffect, useRef } from 'react'
import useOptionsSchoolClass from './useOptionsSchoolClass'

const useCachingOptionsSchoolClass: typeof useOptionsSchoolClass = (
  schoolId: any,
) => {
  const mapRef = useRef<Map<typeof schoolId, typeof options>>(new Map())
  const isCached = mapRef.current.has(schoolId)
  const cachedValue = mapRef.current.get(schoolId)

  const schoolIdToFetch = isCached ? null : schoolId
  const { isLoading, options } = useOptionsSchoolClass(schoolIdToFetch)

  useEffect(() => {
    if (!isCached && schoolId && options) {
      mapRef.current.set(schoolId, options)
    }
  }, [schoolId, options, isCached])

  return { isLoading, options: (isCached ? cachedValue : options) || [] }
}

export default useCachingOptionsSchoolClass
