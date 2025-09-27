import React, { useCallback, useEffect, useState } from 'react'
import styles from './index.module.scss'
import Questioning from '../../components/Questioning'
import { PAGE_TITLE, questions, settings } from '../../constants'
import PageLayout from '~/components/StudentLayout/PageLayout'
import Welcome from '../../components/Welcome'
import Finish from '../../components/Finish'
import Image from 'next/image'
import imgBg from '../../assets/images/bg.png'
import imgBgWithoutBottom from '../../assets/images/bg-without-bottom.png'
import { useSelector } from 'react-redux'
import {
  appStudentPlatformActions,
  selectAppStudentPlatform,
} from '~/redux/appStudentPlatform/slice'
import { useRouter } from 'next/router'
import { RoutePatterns } from '~/constant/app'
import {
  ApiRequestSubmitQuestionnaire,
  useCallSubmitQuestionnaire,
} from '~/api/call/studentPlatform/callUserApi'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { message } from 'antd'
import SettingsWelcome from '../../components/SettingsWelcome'
import SettingsQuestioning from '../../components/SettingsQuestioning'
import { useCallSetUserSetting } from '~/api/call/studentPlatform/callSettingsApi'
import { useCallGetListVoice } from '~/api/call/studentPlatform/callCommonApi'
import { useDispatch } from 'react-redux'

export interface QuestionnaireProps {}

const Questionnaire: React.FC<QuestionnaireProps> = (props) => {
  const {} = props

  const router = useRouter()
  const dispatch = useDispatch()

  const {
    call: callSubmitQuestionnaire,
    isLoading: isLoadingSubmitQuestionnaire,
  } = useCallSubmitQuestionnaire()
  const { call: callSetUserSetting, isLoading: isLoadingSetUserSetting } =
    useCallSetUserSetting()
  const { call: callGetListVoice } = useCallGetListVoice()

  const [showWelcome, setShowWelcome] = useState(false)
  const [showFinish, setShowFinish] = useState(false)
  const [showQuestioning, setShowQuestioning] = useState(false)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(-1)
  const currentQuestion = questions[currentQuestionIndex]

  const [showSettingsWelcome, setShowSettingsWelcome] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [currentSettingsIndex, setCurrentSettingsIndex] = useState(-1)
  const currentSettings = settings[currentSettingsIndex]

  const {
    questionnaire,
    pathBeforeQuestionnaire,
    userSetting,
    isLoadAppDataDone,
  } = useSelector(selectAppStudentPlatform)

  const handleQuestioningStart = useCallback(() => {
    setShowWelcome(false)
    setShowQuestioning(true)
    setShowFinish(false)
    setShowSettingsWelcome(false)
    setShowSettings(false)

    // const nextQuestionIndex = questions.findIndex(
    //   (question) => !questionnaire?.[question.dataKey],
    // )
    // setCurrentQuestionIndex(
    //   nextQuestionIndex === -1 ? questions.length - 1 : nextQuestionIndex,
    // )

    setCurrentQuestionIndex(0)
  }, [questionnaire])

  const handleQuestionBack = useCallback(() => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    } else {
      setShowWelcome(true)
      setShowQuestioning(false)
      setShowFinish(false)
      setShowSettingsWelcome(false)
      setShowSettings(false)
    }
  }, [currentQuestionIndex])

  const handleQuestioningNext = useCallback(() => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    } else {
      // setShowWelcome(false)
      // setShowQuestioning(false)
      // setShowFinish(true)
      setShowWelcome(false)
      setShowQuestioning(false)
      setShowFinish(false)
      setShowSettingsWelcome(true)
      setShowSettings(false)
    }
  }, [currentQuestionIndex])

  const handleQuestioningFinish = useCallback(async () => {
    // const msgKey = Date.now().toString()
    // try {
    //   const reqData = Object.fromEntries(
    //     Object.entries(questionnaire ?? {}).filter(
    //       ([key, value]) =>
    //         key === 'id' ||
    //         questions.some((question) => question.dataKey === key),
    //     ),
    //   ) as ApiRequestSubmitQuestionnaire
    //   const result = await callSubmitQuestionnaire(reqData)
    //   console.log('callSubmitQuestionnaire', reqData, result)
    //   const { statusCode, data, error } = result ?? {}
    //   if (200 !== statusCode) {
    //     throw new Error(error?.message)
    //   }
    // } catch (err: any) {
    //   console.log(`callSubmitQuestionnaire err`, err)
    //   message.error({ content: err?.message || `Request failed`, key: msgKey })
    // }

    // if (pathBeforeQuestionnaire) {
    //   router.replace(pathBeforeQuestionnaire)
    // } else {
    //   router.replace(RoutePatterns.Dashboard)
    // }
    const reqDataQuestionnaire = Object.fromEntries(
      Object.entries(questionnaire ?? {}).filter(
        ([key, value]) =>
          key === 'id' ||
          questions.some((question) => question.dataKey === key),
      ),
    ) as ApiRequestSubmitQuestionnaire
    const reqDataUserSetting = userSetting
    const reqData = [reqDataQuestionnaire, reqDataUserSetting || {}]
    Promise.allSettled([
      callSubmitQuestionnaire(reqData[0]),
      callSetUserSetting(reqData[1]),
    ]).then((results) => {
      let isSomeFailed = false
      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          isSomeFailed = true
        } else {
          const { statusCode, data, error } = result.value ?? {}
          console.log('call', reqData[index], data)
          if (200 !== statusCode) {
            isSomeFailed = true
            message.error(error?.message || `Request failed`)
          }
        }
      })

      if (isSomeFailed) {
        return
      }

      if (pathBeforeQuestionnaire) {
        router.replace(pathBeforeQuestionnaire)
      } else {
        router.replace(RoutePatterns.Dashboard)
      }
    })
  }, [
    pathBeforeQuestionnaire,
    router,
    questionnaire,
    callSubmitQuestionnaire,
    userSetting,
    callSetUserSetting,
  ])

  const handleSettingsStart = useCallback(() => {
    setShowWelcome(false)
    setShowQuestioning(false)
    setShowFinish(false)
    setShowSettingsWelcome(false)
    setShowSettings(true)

    setCurrentSettingsIndex(0)
  }, [])

  const handleSettingsBack = useCallback(() => {
    if (currentSettingsIndex > 0) {
      setCurrentSettingsIndex(currentSettingsIndex - 1)
    } else {
      setShowWelcome(true)
      setShowQuestioning(false)
      setShowFinish(false)
      setShowSettingsWelcome(true)
      setShowSettings(false)
    }
  }, [currentSettingsIndex])

  const handleSettingsNext = useCallback(() => {
    if (currentSettingsIndex < settings.length - 1) {
      setCurrentSettingsIndex(currentSettingsIndex + 1)
    } else {
      setShowWelcome(false)
      setShowQuestioning(false)
      setShowFinish(true)
      setShowSettingsWelcome(false)
      setShowSettings(false)
    }
  }, [currentSettingsIndex])

  useEffect(() => {
    setShowWelcome(true)
  }, [])

  useEffect(() => {
    if (isLoadAppDataDone) {
      callGetListVoice(null).then((result) => {
        console.log('callGetListVoice', result)
        const { statusCode, data, error } = result ?? {}
        if (200 === statusCode) {
          dispatch(
            appStudentPlatformActions.setState({ userSettingsListVoice: data }),
          )
        }
      })
    }
  }, [isLoadAppDataDone, callGetListVoice])

  return (
    <PageLayout headerMain={PAGE_TITLE}>
      <div className={styles.page}>
        <div className={styles.pageContainer}>
          <div className={styles.pageBg}>
            {showWelcome || showFinish ? (
              <Image
                src={imgBgWithoutBottom}
                width={1920}
                height={1080}
                alt=""
              />
            ) : (
              <Image src={imgBg} width={1920} height={1080} alt="" />
            )}
          </div>
          <div className={styles.pageContent}>
            {showWelcome && <Welcome onStart={handleQuestioningStart} />}
            {showFinish && <Finish onFinish={handleQuestioningFinish} />}
            {showQuestioning && (
              <Questioning
                question={currentQuestion}
                questionIndex={currentQuestionIndex}
                onBack={handleQuestionBack}
                onNext={handleQuestioningNext}
              />
            )}
            {showSettingsWelcome && (
              <SettingsWelcome onStart={handleSettingsStart} />
            )}
            {showSettings && (
              <SettingsQuestioning
                setting={currentSettings}
                settingIndex={currentSettingsIndex}
                onBack={handleSettingsBack}
                onNext={handleSettingsNext}
              />
            )}
          </div>
        </div>
        <LoadingOverlay isLoading={isLoadingSubmitQuestionnaire} />
      </div>
    </PageLayout>
  )
}

export default Questionnaire
