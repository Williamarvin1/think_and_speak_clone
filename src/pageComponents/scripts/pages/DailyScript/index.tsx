import React, { useCallback, useEffect, useMemo } from 'react'
import styles from './index.module.scss'
import dynamic from 'next/dynamic'
import { useDispatch, useSelector } from 'react-redux'
import DailyScriptArticle from '../../components/DailyScriptArticle'
import { useCallGetDailyScript } from '~/api/call/studentPlatform/callScriptsApi'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { message } from 'antd'
import { scriptsAction, selectScripts } from '~/redux/scripts/slice'
import NewRecordResultDialog from '../../components/DailyScriptNewRecordResultDialog'
import PracticeItemViewDialog from '../../components/DailyScriptPracticeItemViewDialog'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { questions } from '~/pageComponents/questionnaire/constants'
const PageFooter = dynamic(
  () => import('../../components/DailyScriptPageFooter'),
  { ssr: false },
)

export interface DailyScriptProps {}

const DailyScriptPage: React.FC<DailyScriptProps> = (props) => {
  const {} = props

  const dispatch = useDispatch()

  const { call: callGetDailyScript, isLoading: isLoadingGetDailyScript } =
    useCallGetDailyScript()

  const { questionnaire } = useSelector(selectAppStudentPlatform)
  const { scriptDaily, refreshScriptDaily } = useSelector(selectScripts)

  const isQuestionnaireDone = useMemo(
    () => questions.every((question) => questionnaire?.[question.dataKey]),
    [questionnaire],
  )

  const isScriptDailyExists = !!scriptDaily

  const fetchDailyScript = useCallback(async () => {
    const msgKey = Date.now().toString()
    try {
      const reqData = null
      const result = await callGetDailyScript(reqData)
      console.log('callGetDailyScript', reqData, result)
      const { data, statusCode, error } = result ?? {}
      if (200 !== statusCode || !data) {
        throw new Error(error?.message)
      }
      dispatch(scriptsAction.setState({ scriptDaily: data }))
    } catch (err: any) {
      console.log(`fetchDailyScript err`, err)
      message.error({ content: err?.message || `Request failed`, key: msgKey })
    }
  }, [callGetDailyScript, dispatch])

  useEffect(() => {
    if (refreshScriptDaily && isQuestionnaireDone) {
      fetchDailyScript()
      dispatch(scriptsAction.setState({ refreshScriptDaily: false }))
    }
  }, [refreshScriptDaily, fetchDailyScript, dispatch, isQuestionnaireDone])

  return (
    <div className={styles.page}>
      <div className={styles.pageBg}></div>
      <div className={styles.pageContainer}>
        <div className={styles.layout}>
          <div className={styles.main}>
            <DailyScriptArticle className={`flex-1`} />
          </div>
          {isScriptDailyExists && (
            <div className={styles.trailing}>
              <PageFooter />
            </div>
          )}
        </div>
      </div>
      <LoadingOverlay isLoading={isLoadingGetDailyScript} />
      <NewRecordResultDialog />
      <PracticeItemViewDialog />
    </div>
  )
}

export default DailyScriptPage
