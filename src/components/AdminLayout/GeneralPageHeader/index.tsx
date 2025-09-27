import { useMemo } from 'react'
import styles from './index.module.scss'
import { useRouter } from 'next/router'
import { useSelector, useDispatch } from 'react-redux'
import { appCmsActions, selectAppCms } from '~/redux/appCms/slice'
import AppNav, { flattenRouteItems } from '../AppNav'

interface Props {}

const GeneralPageHeader = ({}: Props) => {
  const router = useRouter()

  const { routeBaseUrl, routes } = useSelector(selectAppCms)

  const routeItemsFlatten = useMemo(() => {
    return flattenRouteItems(routes)
  }, [routes])

  const routeItemActive = useMemo(() => {
    return routeItemsFlatten.find(
      ({ pathname }) => router.pathname === routeBaseUrl + pathname,
    )
  }, [routeBaseUrl, routeItemsFlatten, router.pathname])

  return (
    <div className={`px-6 py-4 bg-white`}>
      <div className={`flex flex-col gap-2`}>
        <AppNav />
        <div className={styles.appNavTitle}>{routeItemActive?.label}</div>
      </div>
    </div>
  )
}

export default GeneralPageHeader
