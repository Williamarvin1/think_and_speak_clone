import React from 'react'
import styles from './index.module.scss'
import stylesStudentLayout from '../StudentLayoutV2/index.module.scss'
import useBreakpoints from '~/hooks/useBreakpoints'
import MenuIconDashboard from '~/assets/icons/MenuIconDashboard'
import { useDispatch, useSelector } from 'react-redux'
import {
  appStudentPlatformActions,
  selectAppStudentPlatform,
} from '~/redux/appStudentPlatform/slice'
import { APP_TITLE } from '~/constant/app'
import classNames from 'classnames'

export interface PageLayout {
  className?: string
  headerClassName?: string
  headerHeading?: React.ReactNode
  headerMain?: React.ReactNode
  headerTrailing?: React.ReactNode
  mainClassName?: string
  children: React.ReactNode
}

const PageLayout: React.FC<PageLayout> = (props) => {
  const {
    className,
    mainClassName,
    children,
    headerHeading,
    headerMain,
    headerTrailing,
    headerClassName,
  } = props

  const dispatch = useDispatch()
  const breakpoints = useBreakpoints()

  const { isSiderCollapsed } = useSelector(selectAppStudentPlatform)

  const handleSiderToggleCollapse = () => {
    dispatch(appStudentPlatformActions.toggleIsSiderCollapsed())
  }

  if (!breakpoints.isMobile) {
    return children
  }

  const headerHeadingDefault = (
    <div
      className={classNames(
        styles.menuAction,
        isSiderCollapsed ? '' : 'active',
        'w-[32px] h-[32px]',
      )}
      onClick={handleSiderToggleCollapse}
    >
      <div className={styles.menuIcon}>
        <MenuIconDashboard />
      </div>
    </div>
  )

  return (
    <div className={classNames(styles.pageLayout, className)}>
      <div className={classNames(styles.header, headerClassName)}>
        <div className={styles.headerHeading}>
          {headerHeading ? headerHeading : headerHeadingDefault}
        </div>
        <div className={styles.headerMain}>
          <div className={styles.headerMainContent}>
            {headerMain ? headerMain : APP_TITLE}
          </div>
        </div>
        {headerHeading && !headerTrailing && headerHeadingDefault}
        {headerTrailing && (
          <div className={styles.headerTrailing}>{headerTrailing}</div>
        )}
      </div>
      <div className={classNames(styles.main, mainClassName)}>{children}</div>
    </div>
  )
}

export default PageLayout
