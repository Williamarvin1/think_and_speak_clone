import React, { useCallback, useEffect, useState } from 'react'
import styles from './index.module.scss'
import ModuleSwitch from '../../components/ModuleSwitch'
import { Modules } from '../../constant'
import DailyScriptPage from '../DailyScript'
import ScriptListPage from '../PersonalizeScript'
import { scriptsAction } from '~/redux/scripts/slice'
import { useDispatch } from 'react-redux'
import { usePageStartInitialization } from '~/hooks/usePageStartInitialization'
import PageLayout from '~/components/StudentLayout/PageLayout'
import useBreakpoints from '~/hooks/useBreakpoints'

export interface IndexProps {
  nextModule?: string
  onModuleChange?: (value: string) => void
}

const IndexPage: React.FC<IndexProps> = (props) => {
  const { nextModule, onModuleChange } = props

  const dispatch = useDispatch()

  const breakpoints = useBreakpoints()

  const [activeModule, setActiveModule] = useState<string | null>(null)

  const handleModuleChange = (value: string) => {
    setActiveModule(value)
    onModuleChange?.(value)
  }

  useEffect(() => {
    if (nextModule && activeModule !== nextModule) {
      setActiveModule(nextModule)
    }
  }, [nextModule, activeModule])

  useEffect(() => {
    return () => {
      dispatch(scriptsAction.clearScriptsState())
      dispatch(scriptsAction.clearScriptDailyState())
    }
  }, [dispatch])

  const init = useCallback(() => {
    dispatch(
      scriptsAction.setState({
        refreshScriptDaily: true,
      }),
    )
    dispatch(scriptsAction.setState({ refreshScriptList: true }))
  }, [dispatch])

  usePageStartInitialization(init)

  return (
    <PageLayout>
      <div className={styles.page}>
        <div className={styles.pageBg}></div>
        <div className={styles.pageContainer}>
          <div className={styles.layout}>
            {!breakpoints.isMobile && (
              <div className={styles.heading}>
                <div className={`flex justify-center`}>
                  <ModuleSwitch
                    value={activeModule as string}
                    onChange={handleModuleChange}
                  />
                </div>
              </div>
            )}
            <div className={styles.main}>
              {Modules.DailySpeaking.key === activeModule && (
                <DailyScriptPage />
              )}
              {Modules.ScriptList.key === activeModule && <ScriptListPage />}
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}

export default IndexPage
