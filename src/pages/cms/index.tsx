import { useEffect, useMemo } from 'react'
import { useRouter } from 'next/router'
import { useSelector } from 'react-redux'
import { selectAppCms } from '~/redux/appCms/slice'

const Cms = () => {
  const router = useRouter()

  const { routeBaseUrl, routes } = useSelector(selectAppCms)

  const routeIndexItem = useMemo(() => {
    return routes.find(({ index }) => index)
  }, [routes])

  useEffect(() => {
    if (routeIndexItem) {
      router.push(routeBaseUrl + routeIndexItem.pathname)
    }
  }, [routeBaseUrl, routeIndexItem, router])

  return null
}

export default Cms
