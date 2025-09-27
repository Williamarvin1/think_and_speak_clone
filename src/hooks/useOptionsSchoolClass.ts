import { useEffect, useMemo } from 'react'
import { useCallGetListSchoolClass } from '~/api/call/studentPlatform/callCommonApi'

const useOptionsSchoolClass = (schoolId: any) => {
  const { call, isLoading, data } = useCallGetListSchoolClass()

  useEffect(() => {
    if (!schoolId) {
      return
    }
    const reqData = {
      schoolId,
    }
    call(reqData).then((result) => {
      console.log('callGetListSchoolClass', reqData, result)
    })
  }, [schoolId, call])

  const options = useMemo(() => {
    return (
      data?.map((v) => {
        return {
          value: v.id,
          label: [v.year, v.grade, v.name].filter((v) => v).join(' - '),
        }
      }) || []
    )
  }, [data])

  return {
    options,
    isLoading,
  }
}

export default useOptionsSchoolClass
