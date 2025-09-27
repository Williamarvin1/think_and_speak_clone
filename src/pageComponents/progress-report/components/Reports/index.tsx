import React, { useEffect, useMemo, useState } from 'react'
import styles from './index.module.scss'
import classNames from 'classnames'
import { Tabs, TabsProps } from 'antd'
import { tabsDefn } from '../../constants'
import ReportCourses from '../ReportCourses'
import ReportScripts from '../ReportScripts'
import ReportVocabBank from '../ReportVocabBank'
import useBreakpoints from '~/hooks/useBreakpoints'
import MenuIconWords from '~/assets/icons/MenuIconWords'
import MenuIconScripts from '~/assets/icons/MenuIconScripts'
import MenuIconVocabBank from '~/assets/icons/MenuIconVocabBank'
import { useRouter } from 'next/router'
import { useLatest } from 'react-use'

export interface ReportsProps {}

const Reports = (props: ReportsProps) => {
  const {} = props

  const router = useRouter()

  const breakpoints = useBreakpoints()

  const [isRestoreSearchParamsDone, setIsRestoreSearchParamsDone] =
    useState(false)
  const [activeKey, setActiveKey] = useState('')

  const tabs: TabsProps['items'] = useMemo(
    () => [
      {
        key: tabsDefn.Courses.key,
        label: (
          <div className={classNames(styles.tab, styles.tabCourses)}>
            <div className={styles.icon}>
              <MenuIconWords />
            </div>
            <div className={styles.label}>
              {breakpoints.isMobile ? (
                <>
                  {tabsDefn.Courses.label.split(/\s/).map((v, i) => {
                    return (
                      <div key={i} className={``}>
                        {v}
                      </div>
                    )
                  })}
                </>
              ) : (
                tabsDefn.Courses.label
              )}
            </div>
          </div>
        ),
        children: <ReportCourses />,
      },
      {
        key: tabsDefn.Scripts.key,
        label: (
          <div className={classNames(styles.tab, styles.tabScripts)}>
            <div className={styles.icon}>
              <MenuIconScripts />
            </div>
            <div className={styles.label}>
              {breakpoints.isMobile ? (
                <>
                  {tabsDefn.Scripts.label.split(/\s/).map((v, i) => {
                    return (
                      <div key={i} className={``}>
                        {v}
                      </div>
                    )
                  })}
                </>
              ) : (
                tabsDefn.Scripts.label
              )}
            </div>
          </div>
        ),
        children: <ReportScripts />,
      },
      {
        key: tabsDefn.VocabBank.key,
        label: (
          <div className={classNames(styles.tab, styles.tabVocabBank)}>
            <div className={styles.icon}>
              <MenuIconVocabBank />
            </div>
            <div className={styles.label}>
              {breakpoints.isMobile ? (
                <>
                  {tabsDefn.VocabBank.label.split(/\s/).map((v, i) => {
                    return (
                      <div key={i} className={``}>
                        {v}
                      </div>
                    )
                  })}
                </>
              ) : (
                tabsDefn.VocabBank.label
              )}
            </div>
          </div>
        ),
        children: <ReportVocabBank />,
      },
    ],
    [breakpoints.isMobile],
  )

  const handleTabsChange: TabsProps['onChange'] = (activeKey) => {
    setActiveKey(activeKey)
  }

  useEffect(() => {
    if (!router.isReady) {
      return
    }
    if (isRestoreSearchParamsDone) {
      return
    }
    const { tab } = router.query
    const isTabValid = tabs.find(({ key }) => key === tab)

    if (isTabValid) {
      setActiveKey(tab as string)
    } else {
      setActiveKey(tabs[0].key as string)
    }
    setIsRestoreSearchParamsDone(true)
  }, [tabs, isRestoreSearchParamsDone, router.isReady, router.query])

  useEffect(() => {
    if (!isRestoreSearchParamsDone) {
      return
    }
    const { tab } = router.query
    if (tab === activeKey || !activeKey) {
      return
    }
    router.replace(
      {
        pathname: router.pathname,
        query: {
          ...router.query,
          tab: activeKey,
        },
      },
      undefined,
      { shallow: true },
    )
  }, [activeKey, isRestoreSearchParamsDone, router])

  return (
    <div className={``}>
      <div className={styles.tabs}>
        <Tabs
          activeKey={activeKey}
          items={tabs}
          onChange={handleTabsChange}
          destroyInactiveTabPane
        />
      </div>
    </div>
  )
}

export default Reports
