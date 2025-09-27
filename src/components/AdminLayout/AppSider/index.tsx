import { useMemo } from 'react'
import styles from './index.module.scss'
import { useRouter } from 'next/router'
import { useSelector, useDispatch } from 'react-redux'
import { Button, Menu } from 'antd'
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons'
import { appCmsActions, selectAppCms } from '~/redux/appCms/slice'
import { Route } from '~/redux/appCms/type'
import { MenuProps } from 'antd/lib'
import {
  selectIsUserSchoolAdmin,
  selectIsUserSuperAdmin,
  selectIsUserTeacherAdmin,
} from '~/redux/appCms/slice'
import {
  RouteKeys,
  SchoolAdminRoutes,
  SuperAdminRoutes,
  TeacherAdminRoutes,
} from '~/constant/appCms'

const routesToMenuItems = (routes: Route[], baseUrl: string) => {
  const menuItems = routes
    .filter(({ hidden }) => true !== hidden)
    .map((route) => ({
      key: route.key,
      label: route.label,
      icon: route.icon,
      pathname: baseUrl + route.pathname,
    }))
  return menuItems
}

interface Props {}

const AppSider = ({}: Props) => {
  const router = useRouter()
  const dispatch = useDispatch()

  const { routeBaseUrl, routes, isSiderCollapsed } = useSelector(selectAppCms)

  const isUserSuperAdmin = useSelector(selectIsUserSuperAdmin)
  const isUserSchoolAdmin = useSelector(selectIsUserSchoolAdmin)
  const isUserTeacherAdmin = useSelector(selectIsUserTeacherAdmin)

  const dynamicRoutes = useMemo(() => {
    const filterRoutes = (routes: Route[], keys: RouteKeys[]): Route[] => {
      return routes
        .filter((route) => keys.includes(route.key))
        .map((route) => {
          if (Array.isArray(route.children)) {
            return { ...route, children: filterRoutes(route.children, keys) }
          } else {
            return route
          }
        })
    }

    const routeKeys = isUserSuperAdmin
      ? SuperAdminRoutes
      : isUserSchoolAdmin
        ? SchoolAdminRoutes
        : isUserTeacherAdmin
          ? TeacherAdminRoutes
          : []
    return filterRoutes(routes, routeKeys)
  }, [routes, isUserSuperAdmin, isUserSchoolAdmin, isUserTeacherAdmin])

  const menuItems = useMemo(() => {
    return routesToMenuItems(dynamicRoutes, routeBaseUrl)
  }, [routeBaseUrl, dynamicRoutes])

  const menuSelectedItem = useMemo(() => {
    return menuItems.find(({ pathname }) => router.pathname === pathname)
  }, [menuItems, router.pathname])

  const menuSelectedItems = useMemo(() => {
    return menuSelectedItem ? [menuSelectedItem] : []
  }, [menuSelectedItem])

  const menuSelectedKeys = useMemo(() => {
    return menuSelectedItems.map(({ key }) => key)
  }, [menuSelectedItems])

  const handleMenuItemClick: MenuProps['onClick'] = (item) => {
    // console.log('handleMenuItemClick', item)
    const menuItem = menuItems.find(({ key }) => item.key === key)
    if (!menuItem) {
      return
    }
    if (menuItem.pathname === router.pathname) {
      return
    }
    router.push(menuItem.pathname)
  }

  const handleBtnSiderCollapseClick = () => {
    dispatch(appCmsActions.toggleIsSiderCollapsed())
  }

  return (
    <div
      className={`${styles.appSider} ${isSiderCollapsed ? styles.collapsed : ''}`}
    >
      <div className={styles.menu}>
        <Menu
          mode="inline"
          theme="light"
          inlineCollapsed={isSiderCollapsed}
          multiple={false}
          selectable={true}
          selectedKeys={menuSelectedKeys}
          items={menuItems}
          onClick={handleMenuItemClick}
        />
      </div>
      <div className={styles.appSiderTrigger}>
        <div className={`h-full flex justify-center items-center`}>
          <Button type="text" onClick={handleBtnSiderCollapseClick}>
            {isSiderCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default AppSider
