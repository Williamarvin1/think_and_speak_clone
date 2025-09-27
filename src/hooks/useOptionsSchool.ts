import { useEffect, useMemo } from 'react'
import { useCallGetListSchool } from '~/api/call/studentPlatform/callCommonApi'

const useOptionsSchool = () => {
  const { call, isLoading, data } = useCallGetListSchool()

  useEffect(() => {
    call(null).then((result) => {
      console.log('callGetListSchool', result)
    })
  }, [call])

  const options = useMemo(() => {
    return (
      data?.map((v) => {
        return {
          value: v.id,
          label: [v.region, v.name].filter((v) => v).join(' '),
        }
      }) || []
    )
  }, [data])

  return {
    options,
    isLoading,
  }
}

export default useOptionsSchool
