import { useMemo } from 'react'
import styles from './index.module.scss'
import { useRouter } from 'next/router'
import { useSelector, useDispatch } from 'react-redux'
import { appCmsActions, selectAppCms } from '~/redux/appCms/slice'
import Link from 'next/link'
import { Route } from '~/redux/appCms/type'
import { flatten } from 'lodash'

export const flattenRouteItems = (routes: Route[]): Route[] => {
  return flatten<Route>(
    routes.map((route) => {
      if (route.children && route.children.length > 0) {
        return [route, ...flattenRouteItems(route.children)]
      } else {
        return route
      }
    }),
  )
}

interface Props {}

const AppNav = ({}: Props) => {
  const router = useRouter()

  const { routeBaseUrl, routes } = useSelector(selectAppCms)

  const routeItemsFlatten = useMemo(() => {
    return flattenRouteItems(routes)
  }, [routes])

  const breadcrumbItems = useMemo(() => {
    return routeItemsFlatten
      .map((item) => ({ ...item, pathname: routeBaseUrl + item.pathname }))
      .filter(({ pathname }) => router.pathname.startsWith(pathname))
  }, [routeBaseUrl, routeItemsFlatten, router.pathname])

  const routeItemActive = useMemo(() => {
    return routeItemsFlatten.find(
      ({ pathname }) => router.pathname === routeBaseUrl + pathname,
    )
  }, [routeBaseUrl, routeItemsFlatten, router.pathname])

  const routeIndexItem = useMemo(() => {
    return routes.find(({ index }) => index)
  }, [routes])

  return (
    <div className={styles.appNavBreadcrumb}>
      {routeIndexItem?.key === routeItemActive?.key ? (
        <div className={styles.appNavBreadcrumbItem}>Home</div>
      ) : (
        <>
          <div className={styles.appNavBreadcrumbItem}>
            <Link href={routeBaseUrl + (routeIndexItem?.pathname || '/')}>
              Home
            </Link>
          </div>
          {breadcrumbItems.map((item) => {
            return (
              <div key={item.key} className={`flex items-center gap-2`}>
                <div>/</div>
                {router.pathname === item.pathname ? (
                  <div
                    key={item.key}
                    className={`${styles.appNavBreadcrumbItem} ${styles.appNavBreadcrumbItemActive}`}
                  >
                    {item.label}
                  </div>
                ) : (
                  <div className={`${styles.appNavBreadcrumbItem}`}>
                    <Link href={item.pathname}>{item.label}</Link>
                  </div>
                )}
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}

export default AppNav
