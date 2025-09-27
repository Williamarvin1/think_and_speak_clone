import React, {
  ReactElement,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import Head from 'next/head'
import { Form, List, message, Select, Space, Spin, Tag } from 'antd'
import {
  useCallGetUserSetting,
  useCallSetUserSetting,
} from '~/api/call/studentPlatform/callSettingsApi'
import { useSelector } from 'react-redux'
import {
  appStudentPlatformActions,
  selectAppStudentPlatform,
} from '~/redux/appStudentPlatform/slice'
import { useDispatch } from 'react-redux'
import useBreakpoints from '~/hooks/useBreakpoints'
import {
  CaretRightFilled,
  LoadingOutlined,
  RightOutlined,
} from '@ant-design/icons'
import { useRouter } from 'next/router'
import PreviewControlVisible from '~/components/StudentLayout/PreviewControlVisible'
import {
  formDefnSettingGlobal,
  vocabBankPronunciationDefn,
  vocabBankSessionDefn,
  VocabBankSettings,
  vocabBankTaskDefn,
} from '~/pageComponents/settings/constants'
import SelectorDialog from '~/components/StudentLayout/SelectorDialog'
import PopupSelector, {
  PopupSelectorProps,
} from '~/components/StudentLayout/PopupSelector'
import classNames from 'classnames'
import {
  PAGE_TITLE as pageTitleVocabBank,
  SettingPracticeAutoStartAnsweringOptions,
} from '~/pageComponents/vocab-bank/constant'
import { useVocabBankSettings } from '~/pageComponents/settings/utils'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { APP_TITLE } from '~/constant/app'
import PageLayout from '~/components/StudentLayout/PageLayout'
import { useCallGetListVoice } from '~/api/call/studentPlatform/callCommonApi'
import { Language, Region } from '~/constant/language'
import PopupSelectorWithAudioTryout from '~/components/StudentLayout/PopupSelectorWithAudioTryout'
import { RoutePatterns } from '~/constant/app'

const PAGE_TITLE = 'Settings'

const placeholder = '-'

const formDefn = formDefnSettingGlobal

interface Props {}

function Settings({}: Props) {
  const dispatch = useDispatch()
  const router = useRouter()

  const [form] = Form.useForm()

  const { call: callSetUserSetting, isLoading: isLoadingSetUserSetting } =
    useCallSetUserSetting()
  const { call: callGetUserSetting, isLoading: isLoadingGetUserSetting } =
    useCallGetUserSetting()

  const {
    call: callGetListVoice,
    isLoading: isLoadingGetListVoice,
    data: dataGetListVoice,
  } = useCallGetListVoice()

  const { userSetting, isPreviewing, isLoadAppDataDone } = useSelector(
    selectAppStudentPlatform,
  )

  const { vocabBankSettings, setVocabBankSettings } = useVocabBankSettings()

  // const showTranslationOptions = sentenceTranslationOptions.map((option) => {
  //   if ('en' !== option.value) {
  //     return option
  //   }
  //   return { ...option, label: `Don't show` }
  // })

  // const formValueShowTranslation = vocabBankSettings?.ShowTranslation
  const formValueAutoPronunciation = vocabBankSettings?.AutoPronunciation
  // const formValuePracticeWords =
  //   vocabBankSettings?.PracticeSessionSetup &&
  //   typeof vocabBankSettings.PracticeSessionSetup === 'object' &&
  //   vocabBankSettings.PracticeSessionSetup !== null
  //     ? vocabBankSettings.PracticeSessionSetup[
  //         vocabBankSessionDefn.practiceWords.name
  //       ]
  //     : undefined
  const formValuePracticeWords =
    userSetting?.[vocabBankSessionDefn.practiceWords.dataKey]
  const formValuePracticeTasks = vocabBankSettings?.PracticeQuizTypes
  const formValueAutoStartAnswering = vocabBankSettings?.AutoStartAnswering

  // const showTranslationOptionActive = showTranslationOptions.find(
  //   (option) => formValueShowTranslation === option.value,
  // )
  const autoPronunciationOptionsActive =
    formValueAutoPronunciation && typeof formValueAutoPronunciation === 'object'
      ? Object.entries(formValueAutoPronunciation)
          .filter(([k, v]) => !!v)
          .map(([k, v]) => k)
      : []
  const practiceWordsOptionActive =
    vocabBankSessionDefn.practiceWords.options.find(
      (option) => formValuePracticeWords === option.value,
    )
  const practiceTasksOptionsActive =
    formValuePracticeTasks && typeof formValuePracticeTasks === 'object'
      ? Object.entries(formValuePracticeTasks)
          .filter(([k, v]) => !!v)
          .map(([k, v]) => k)
      : []
  const autoStartAnsweringOptionActive =
    SettingPracticeAutoStartAnsweringOptions.find(
      (option) => formValueAutoStartAnswering === option.value,
    )

  const { subscriptionStatus } = useSelector(selectAppStudentPlatform)
  const isFetchedSubscriptionStatus = 'boolean' === typeof subscriptionStatus
  const isSubscribed = !!subscriptionStatus

  const optionsVoice = useMemo(() => {
    return dataGetListVoice?.map((item) => {
      const [voiceName, region, lang] =
        item.shortName?.split('-').toReversed() ?? []
      const voiceRoleName = voiceName?.replaceAll(
        /(MultilingualNeural|Neural)/g,
        '',
      )
      const langName = lang
        ? Object.values(Language).find((l) => l.code === lang.toLowerCase())
            ?.name || lang
        : region
          ? Object.values(Region).find((r) => r.code === region.toLowerCase())
              ?.name || region
          : ''
      const regionName = lang
        ? Object.values(Region).find((r) => r.code === region.toLowerCase())
            ?.name || region
        : ''

      // const voiceAudios = {
      //   Ava: 'https://ai.azure.com/speechassetscache/ttsvoice/Masterpieces/en-US-AvaMultilingual-General-Audio.wav',
      //   Andrew:
      //     'https://ai.azure.com/speechassetscache/ttsvoice/Masterpieces/en-US-AndrewMultilingual-General-Audio.wav',
      // }
      // const audioUrl = voiceAudios[voiceRoleName as keyof typeof voiceAudios]
      const audioUrl = item.audioUrl

      return {
        value: item.shortName,
        label: (
          <div className={`flex items-center gap-2`}>
            {voiceRoleName || voiceName || item.shortName || placeholder}
            {item.gender && (
              <Tag
                className={`m-0`}
                bordered={false}
                color={
                  item.gender?.toLowerCase() === 'male'
                    ? 'blue'
                    : item.gender?.toLowerCase() === 'female'
                      ? 'magenta'
                      : 'gray'
                }
              >
                {item.gender}
              </Tag>
            )}
            {(langName || regionName) && (
              <Tag className={`m-0`} color="default">
                {[regionName, langName].filter((v) => !!v).join(' ')}
              </Tag>
            )}
          </div>
        ),
        audioUrl,
      }
    })
  }, [dataGetListVoice])

  // useEffect(() => {
  //   form.setFieldsValue(userSetting)
  // }, [form, userSetting])

  // const handleFormSubmit = async () => {
  //   const formValues = form.getFieldsValue()
  //   try {
  //     await form.validateFields()
  //   } catch (err) {
  //     console.log(`validateFields err`, err)
  //     return
  //   }
  //   const reqId = Date.now().toString()
  //   try {
  //     const reqData = formValues
  //     message.loading({ key: reqId, content: `Saving settings` })
  //     const result = await callSetUserSetting(reqData)
  //     console.log('callSetUserSetting', reqData, result)
  //     const { statusCode, data, error } = result ?? {}
  //     if (200 !== statusCode) {
  //       throw new Error(error)
  //     }
  //     message.success({
  //       key: reqId,
  //       content: `Save settings succeed`,
  //     })
  //     dispatch(appStudentPlatformActions.updateUserSetting(reqData))
  //   } catch (err: any) {
  //     message.error({
  //       key: reqId,
  //       content: err?.message || `Request failed`,
  //     })
  //   }
  // }

  // const handleFormReset = () => {}

  const handleSpeakingExerciseItemChange: (
    name: any,
  ) => PopupSelectorProps['onChange'] =
    (name) => async (value, option, close) => {
      console.log('handleSpeakingExerciseItemChange', name, value, option)
      const formValues = {
        ...userSetting,
        [name]: value,
      }
      close()
      const msgKey = Date.now().toString()
      try {
        const reqData = formValues
        // message.loading({ key: msgKey, duration: 0, content: `Saving settings` })
        const result = await callSetUserSetting(reqData)
        console.log('callSetUserSetting', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          throw new Error(error)
        }
        // message.success({
        //   key: reqId,
        //   content: `Save settings succeed`,
        // })
        // dispatch(appStudentPlatformActions.updateUserSetting(reqData))
        callGetUserSetting().then((result) => {
          console.log('callGetUserSetting', result)
          const { statusCode, data, error } = result ?? {}
          if (200 !== statusCode || !data) {
            return
          }
          dispatch(appStudentPlatformActions.updateUserSetting(data))
        })
      } catch (err: any) {
        message.error({
          key: msgKey,
          content: err?.message || `Request failed`,
        })
      }
    }

  const handleBilling = () => {
    router.push('/billing')
  }

  const handleRedoQuestionnaire = () => {
    dispatch(
      appStudentPlatformActions.setState({
        pathBeforeQuestionnaire: RoutePatterns.DailyScript,
      }),
    )
    router.replace(RoutePatterns.Questionnaire)
  }

  const handleVocabBankTranslation = () => {
    // router.push(RoutePatterns.vocabBankTranslation)
  }

  const handleVocabBankPronunciation = () => {
    router.push(RoutePatterns.SettingsVocabularyTrainerPronunciation)
  }

  const handleVocabBankSession = () => {
    router.push(RoutePatterns.SettingsVocabularyTrainerSession)
  }

  const handleVocabBankTask = () => {
    router.push(RoutePatterns.SettingsVocabularyTrainerTask)
  }

  const handleVocabBankItemChange: (
    name: keyof typeof vocabBankSettings,
  ) => PopupSelectorProps['onChange'] = (name) => (value, option, close) => {
    console.log('handleVocabBankItemChange', name, value, option)
    close()
    if (!vocabBankSettings) {
      return
    }
    setVocabBankSettings({
      ...vocabBankSettings,
      [name]: value,
    })
  }

  // useEffect(() => {
  //   if (isPreviewing) {
  //     return
  //   }
  //   if (isFetchedSubscriptionStatus && !isSubscribed) {
  //     router.push('/dashboard')
  //   }
  // }, [router, isFetchedSubscriptionStatus, isSubscribed, isPreviewing])

  useEffect(() => {
    if (isLoadAppDataDone) {
      callGetListVoice(null)
        .then((result) => {
          console.log('callGetListVoice', result)
          const { statusCode, data, error } = result ?? {}
          if (200 !== statusCode || !data) {
            throw new Error(error?.message)
          }
        })
        .catch((err) => {
          console.log('callGetListVoice error', err)
        })
    }
  }, [isLoadAppDataDone, callGetListVoice])

  return (
    <PageLayout>
      <div className={styles.page}>
        <LoadingOverlay
          isLoading={isLoadingSetUserSetting || isLoadingGetUserSetting}
        />
        <div className={styles.pageContent}>
          <div className={styles.pageTitle}>Settings</div>
          <div className={styles.pageMain}>
            <div className={styles.pageMainLayout}>
              <div className={styles.section}>
                <div className={styles.title}>{`Global`}</div>
                <div className={styles.panel}>
                  <div className={styles.panelLayout}>
                    {/* <Form className={styles.form} form={form}>
                <List itemLayout="horizontal">
                  <List.Item
                    actions={[
                      <Form.Item
                        key={formDefn.exerciseTranslation.key}
                        name={formDefn.exerciseTranslation.key}
                        // label={formDefn.exerciseTranslation.label}
                        noStyle
                        rules={[]}
                      >
                        <Select
                          className={styles['field-sm']}
                          options={formDefn.exerciseTranslation.options}
                          placeholder={
                            formDefn.exerciseTranslation.placeholder ||
                            formDefn.exerciseTranslation.label
                          }
                          disabled={isPreviewing}
                        ></Select>
                      </Form.Item>,
                    ]}
                  >
                    <List.Item.Meta
                      title={formDefn.exerciseTranslation.label}
                    ></List.Item.Meta>
                  </List.Item>
                  <List.Item
                    actions={[
                      <Form.Item
                        key={formDefn.exerciseVoiceSpeed.key}
                        name={formDefn.exerciseVoiceSpeed.key}
                        // label={formDefn.exerciseVoiceSpeed.label}
                        noStyle
                        rules={[]}
                      >
                        <Select
                          className={styles['field-sm']}
                          options={formDefn.exerciseVoiceSpeed.options}
                          placeholder={
                            formDefn.exerciseVoiceSpeed.placeholder ||
                            formDefn.exerciseVoiceSpeed.label
                          }
                          disabled={isPreviewing}
                        ></Select>
                      </Form.Item>,
                    ]}
                  >
                    <List.Item.Meta
                      title={formDefn.exerciseVoiceSpeed.label}
                    ></List.Item.Meta>
                  </List.Item>
                </List>
              </Form> */}
                    <List itemLayout="horizontal" pagination={false}>
                      <PopupSelector
                        wrapperClassName={classNames(
                          `ant-list-item`,
                          `p-0 block`,
                          styles.listItemClickable,
                        )}
                        title={formDefn.exerciseTranslation.label}
                        options={formDefn.exerciseTranslation.options}
                        defaultValue={
                          userSetting?.[formDefn.exerciseTranslation.key]
                        }
                        onChange={handleSpeakingExerciseItemChange(
                          formDefn.exerciseTranslation.key,
                        )}
                      >
                        <List.Item className={styles.listItemClickable}>
                          <List.Item.Meta
                            title={formDefn.exerciseTranslation.label}
                          />
                          <div className={styles.listItemTrailing}>
                            <div className={styles.label}>
                              {formDefn.exerciseTranslation.options.find(
                                (option) =>
                                  userSetting?.[
                                    formDefn.exerciseTranslation.key
                                  ] === option.value,
                              )?.label || placeholder}
                            </div>
                            <div className={styles.listArrow}>
                              <CaretRightFilled />
                            </div>
                          </div>
                        </List.Item>
                      </PopupSelector>
                      <PopupSelector
                        wrapperClassName={classNames(
                          `ant-list-item`,
                          `p-0 block`,
                          styles.listItemClickable,
                        )}
                        title={formDefn.exerciseVoiceSpeed.label}
                        options={formDefn.exerciseVoiceSpeed.options}
                        defaultValue={
                          userSetting?.[formDefn.exerciseVoiceSpeed.key]
                        }
                        onChange={handleSpeakingExerciseItemChange(
                          formDefn.exerciseVoiceSpeed.key,
                        )}
                      >
                        <List.Item className={styles.listItemClickable}>
                          <List.Item.Meta
                            title={formDefn.exerciseVoiceSpeed.label}
                          />
                          <div className={styles.listItemTrailing}>
                            <div className={styles.label}>
                              {formDefn.exerciseVoiceSpeed.options.find(
                                (option) =>
                                  userSetting?.[
                                    formDefn.exerciseVoiceSpeed.key
                                  ] === option.value,
                              )?.label || placeholder}
                            </div>
                            <div className={styles.listArrow}>
                              <CaretRightFilled />
                            </div>
                          </div>
                        </List.Item>
                      </PopupSelector>
                      <PopupSelectorWithAudioTryout
                        wrapperClassName={classNames(
                          `ant-list-item`,
                          `p-0 block`,
                          styles.listItemClickable,
                        )}
                        title={formDefn.voice.label}
                        options={optionsVoice ?? []}
                        defaultValue={userSetting?.[formDefn.voice.key]}
                        onChange={handleSpeakingExerciseItemChange(
                          formDefn.voice.key,
                        )}
                      >
                        <List.Item className={styles.listItemClickable}>
                          <List.Item.Meta title={formDefn.voice.label} />
                          <div className={styles.listItemTrailing}>
                            <div className={styles.label}>
                              {isLoadingGetListVoice ? (
                                <span className={`mr-2`}>
                                  <LoadingOutlined />
                                </span>
                              ) : (
                                optionsVoice?.find(
                                  (option) =>
                                    userSetting?.[formDefn.voice.key] ===
                                    option.value,
                                )?.label || placeholder
                              )}
                            </div>
                            <div className={styles.listArrow}>
                              <CaretRightFilled />
                            </div>
                          </div>
                        </List.Item>
                      </PopupSelectorWithAudioTryout>
                    </List>
                  </div>
                </div>
              </div>
              <div className={styles.section}>
                <div className={styles.title}>{`Scripts`}</div>
                <div className={styles.panel}>
                  <div className={styles.panelLayout}>
                    <List itemLayout="horizontal" pagination={false}>
                      <List.Item
                        className={styles.listItemClickable}
                        onClick={handleRedoQuestionnaire}
                      >
                        <List.Item.Meta
                          title={`Update Daily Speaking Preference`}
                          description={`Change your interests and English level. New articles will be generated the next day after completing practice with good scores`}
                        />
                        <div className={styles.listItemTrailing}>
                          <div className={styles.listArrow}>
                            <CaretRightFilled />
                          </div>
                        </div>
                      </List.Item>
                    </List>
                  </div>
                </div>
              </div>
              <div className={styles.section}>
                <div className={styles.title}>{`Billing`}</div>
                <div className={styles.panel}>
                  <div className={styles.panelLayout}>
                    <List itemLayout="horizontal" pagination={false}>
                      <List.Item
                        className={styles.listItemClickable}
                        onClick={handleBilling}
                      >
                        <List.Item.Meta title={`Billing`} />
                        <div className={styles.listItemTrailing}>
                          <div className={styles.listArrow}>
                            <CaretRightFilled />
                          </div>
                        </div>
                      </List.Item>
                    </List>
                  </div>
                </div>
              </div>
              <div className={styles.section}>
                <div className={styles.title}>{pageTitleVocabBank}</div>
                <div className={styles.panel}>
                  <div className={styles.panelLayout}>
                    <List itemLayout="horizontal" pagination={false}>
                      {/* <PopupSelector
                        wrapperClassName={classNames(
                          `ant-list-item`,
                          `p-0 block`,
                          styles.listItemClickable,
                        )}
                        title={VocabBankSettings.ShowTranslation.label}
                        options={showTranslationOptions}
                        defaultValue={showTranslationOptionActive?.value}
                        onChange={handleVocabBankItemChange('ShowTranslation')}
                      >
                        <List.Item>
                          <List.Item.Meta
                            title={VocabBankSettings.ShowTranslation.label}
                          />
                          <div className={styles.listItemTrailing}>
                            <div className={styles.label}>
                              {showTranslationOptionActive?.label}
                            </div>
                            <div className={styles.listArrow}>
                              <CaretRightFilled />
                            </div>
                          </div>
                        </List.Item>
                      </PopupSelector> */}
                      <PopupSelector
                        wrapperClassName={classNames(
                          `ant-list-item`,
                          `p-0 block`,
                          styles.listItemClickable,
                        )}
                        title={formDefn.vocabularyTrainerMode.label}
                        options={formDefn.vocabularyTrainerMode.options}
                        defaultValue={
                          userSetting?.[formDefn.vocabularyTrainerMode.key]
                        }
                        onChange={handleSpeakingExerciseItemChange(
                          formDefn.vocabularyTrainerMode.key,
                        )}
                      >
                        <List.Item>
                          <List.Item.Meta
                            title={formDefn.vocabularyTrainerMode.label}
                          />
                          <div className={styles.listItemTrailing}>
                            <div className={styles.label}>
                              {formDefn.vocabularyTrainerMode.options.find(
                                (option) =>
                                  userSetting?.[
                                    formDefn.vocabularyTrainerMode.key
                                  ] === option.value,
                              )?.label || placeholder}
                            </div>
                            <div className={styles.listArrow}>
                              <CaretRightFilled />
                            </div>
                          </div>
                        </List.Item>
                      </PopupSelector>
                      <List.Item
                        className={styles.listItemClickable}
                        onClick={handleVocabBankPronunciation}
                      >
                        <List.Item.Meta
                          title={VocabBankSettings.AutoPronunciation.label}
                        />
                        <div className={styles.listItemTrailing}>
                          <div className={styles.label}>
                            {Object.entries(vocabBankPronunciationDefn).every(
                              ([k, v]) =>
                                autoPronunciationOptionsActive?.includes(
                                  v.name,
                                ),
                            )
                              ? `All`
                              : Object.entries(
                                    vocabBankPronunciationDefn,
                                  ).every(
                                    ([k, v]) =>
                                      !autoPronunciationOptionsActive?.includes(
                                        v.name,
                                      ),
                                  )
                                ? `OFF`
                                : 'Partial'}
                          </div>
                          <div className={styles.listArrow}>
                            <CaretRightFilled />
                          </div>
                        </div>
                      </List.Item>
                      <List.Item
                        className={styles.listItemClickable}
                        onClick={handleVocabBankSession}
                      >
                        <List.Item.Meta
                          title={VocabBankSettings.PracticeSessionSetup.label}
                        />
                        <div className={styles.listItemTrailing}>
                          <div className={styles.label}>
                            {practiceWordsOptionActive?.label}
                          </div>
                          <div className={styles.listArrow}>
                            <CaretRightFilled />
                          </div>
                        </div>
                      </List.Item>
                      {/* <List.Item
                      className={styles.listItemClickable}
                      onClick={handleVocabBankTask}
                    >
                      <List.Item.Meta
                        title={VocabBankSettings.PracticeQuizTypes.label}
                      />
                      <div className={styles.listItemTrailing}>
                        <div className={styles.label}>
                          {Object.entries(vocabBankTaskDefn).every(([k, v]) =>
                            practiceTasksOptionsActive?.includes(v.name),
                          )
                            ? `All`
                            : Object.entries(vocabBankTaskDefn).every(
                                  ([k, v]) =>
                                    !practiceTasksOptionsActive?.includes(
                                      v.name,
                                    ),
                                )
                              ? `None`
                              : 'Partial'}
                        </div>
                        <div className={styles.listArrow}>
                          <CaretRightFilled />
                        </div>
                      </div>
                    </List.Item> */}
                      <PopupSelector
                        wrapperClassName={classNames(
                          `ant-list-item`,
                          `p-0 block`,
                          styles.listItemClickable,
                        )}
                        title={VocabBankSettings.AutoStartAnswering.label}
                        options={SettingPracticeAutoStartAnsweringOptions}
                        defaultValue={autoStartAnsweringOptionActive?.value}
                        onChange={handleVocabBankItemChange(
                          'AutoStartAnswering',
                        )}
                      >
                        <List.Item>
                          <List.Item.Meta
                            title={VocabBankSettings.AutoStartAnswering.label}
                          />
                          <div className={styles.listItemTrailing}>
                            <div className={styles.label}>
                              {autoStartAnsweringOptionActive?.label}
                            </div>
                            <div className={styles.listArrow}>
                              <CaretRightFilled />
                            </div>
                          </div>
                        </List.Item>
                      </PopupSelector>
                    </List>
                  </div>
                </div>
              </div>
              {/* <PreviewControlVisible>
          <Space className={styles.formButtons} size={`middle`}>
            <button
              className={stylesButton['btn-primary']}
              type="button"
              onClick={handleFormSubmit}
              disabled={isLoadingSetUserSetting}
            >
              Save
            </button>
            <button
                className={stylesButton['btn-outlined']}
                type="button"
                onClick={handleFormReset}
                disabled={false}
              >
                Reset
              </button>
          </Space>
        </PreviewControlVisible> */}
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}

Settings.getLayout = (page: ReactElement) => {
  return (
    <StudentLayout>
      <Head>
        <title>
          {APP_TITLE} - {PAGE_TITLE}
        </title>
      </Head>
      {page}
    </StudentLayout>
  )
}

export default Settings
