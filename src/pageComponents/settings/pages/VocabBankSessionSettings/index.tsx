import React, { useEffect, useState } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { useRouter } from 'next/router'
import { CaretLeftFilled, CheckOutlined } from '@ant-design/icons'
import { Form, FormProps, List, message, Switch } from 'antd'
import { vocabBankSessionDefn } from '../../constants'
import { useVocabBankSettings } from '../../utils'
import classNames from 'classnames'
import {
  appStudentPlatformActions,
  selectAppStudentPlatform,
} from '~/redux/appStudentPlatform/slice'
import { useDispatch, useSelector } from 'react-redux'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import {
  useCallGetUserSetting,
  useCallSetUserSetting,
} from '~/api/call/studentPlatform/callSettingsApi'

export interface VocabBankSessionSettingsPageProps {}

export default function VocabBankSessionSettingsPage(
  props: VocabBankSessionSettingsPageProps,
) {
  const {} = props

  const router = useRouter()
  const [form] = Form.useForm()
  const dispatch = useDispatch()

  const { call: callGetUserSetting, isLoading: isLoadingGetUserSetting } =
    useCallGetUserSetting()
  const { call: callSetUserSetting, isLoading: isLoadingSetUserSetting } =
    useCallSetUserSetting()

  const { userSetting } = useSelector(selectAppStudentPlatform)
  const { vocabBankSettings, setVocabBankSettings } = useVocabBankSettings()
  // const practiceWords = (
  //   vocabBankSettings?.PracticeSessionSetup as { [key: string]: any }
  // )?.[vocabBankSessionDefn.practiceWords.name]
  const practiceWords =
    userSetting?.[vocabBankSessionDefn.practiceWords.dataKey]

  const formDefn = vocabBankSessionDefn

  const isDisabled = false

  const handleBack = () => {
    router.back()
  }

  const handleFormFieldsChange: FormProps['onFieldsChange'] = (
    changedFields,
    allFields,
  ) => {
    console.log('handleFormFieldsChange', changedFields, allFields)
  }

  const handleFormValuesChange: FormProps['onValuesChange'] = (
    changedValues,
    values,
  ) => {
    console.log('handleFormValuesChange', changedValues, values)
    // update settings
    if (!vocabBankSettings) {
      return
    }
    setVocabBankSettings({
      ...vocabBankSettings,
      PracticeSessionSetup: {
        ...(typeof vocabBankSettings.PracticeSessionSetup === 'object' &&
        vocabBankSettings.PracticeSessionSetup !== null
          ? vocabBankSettings.PracticeSessionSetup
          : {}),
        ...changedValues,
      },
    })
  }

  const handleFormFieldSelectionChange = async (
    name: any,
    option: (typeof formDefn.practiceWords.options)[number],
  ) => {
    console.log('handleFormFieldSelectionChange', name, option.value, option)
    const { value } = option
    // const practiceSessionSetup = vocabBankSettings?.PracticeSessionSetup
    // if (
    //   practiceSessionSetup &&
    //   typeof practiceSessionSetup === 'object' &&
    //   name in practiceSessionSetup &&
    //   value === (practiceSessionSetup as Record<string, any>)[name]
    // ) {
    //   return
    // }

    // setVocabBankSettings({
    //   ...vocabBankSettings,
    //   PracticeSessionSetup: {
    //     ...(typeof vocabBankSettings.PracticeSessionSetup === 'object' &&
    //     vocabBankSettings.PracticeSessionSetup !== null
    //       ? vocabBankSettings.PracticeSessionSetup
    //       : {}),
    //     [name]: value,
    //   },
    // })

    const msgKey = Date.now().toString()
    try {
      const reqData = {
        ...(userSetting ?? {}),
        [vocabBankSessionDefn.practiceWords.dataKey]: value,
      }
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

  useEffect(() => {
    const formValues = vocabBankSettings?.['PracticeSessionSetup']
    if (!formValues) {
      return
    }
    form.setFieldsValue(formValues)
  }, [vocabBankSettings, form])

  return (
    <div className={styles.page}>
      {/* <div className={styles.pageBg}></div> */}
      <LoadingOverlay
        isLoading={isLoadingGetUserSetting || isLoadingSetUserSetting}
      />
      <div className={styles.pageContainer}>
        <div className={styles.layout}>
          <div className={styles.header}>
            <button
              className={stylesButton['btn-outlined']}
              onClick={handleBack}
            >
              <div className={`flex items-center gap-3`}>
                <CaretLeftFilled style={{ fontSize: 32, color: '#a3cef3' }} />
                <div>Back</div>
              </div>
            </button>
          </div>
          <div className={styles.main}>
            <div className={styles.pageMain}>
              <div className={styles.layout}>
                <div className={styles.header}>
                  <div
                    className={styles.pageTitle}
                  >{`Practice Session Setup`}</div>
                  <div className={``}>
                    {`Control how many words you learn and whether to include review.`}
                  </div>
                </div>
                <div className={styles.main}>
                  <Form
                    className={styles.form}
                    form={form}
                    onFieldsChange={handleFormFieldsChange}
                    onValuesChange={handleFormValuesChange}
                  >
                    <div className={`flex flex-col gap-4`}>
                      <div className={styles.panel}>
                        <List itemLayout="horizontal" pagination={false}>
                          <List.Item
                            key={formDefn.practiceWords.name}
                            actions={[]}
                          >
                            <List.Item.Meta
                              title={formDefn.practiceWords.label}
                              description={formDefn.practiceWords.description}
                            />
                          </List.Item>
                          {formDefn.practiceWords.options
                            .filter((option) =>
                              isDisabled ? option.default : true,
                            )
                            .map((option) => {
                              return (
                                <List.Item
                                  key={option.value}
                                  className={classNames(
                                    styles.listItemClickable,
                                    {
                                      [styles.listItemDisabled]: isDisabled,
                                    },
                                  )}
                                  actions={
                                    practiceWords === option.value
                                      ? [
                                          <div
                                            key={`checked`}
                                            className={styles.listItemCheckIcon}
                                          >
                                            <CheckOutlined />
                                          </div>,
                                        ]
                                      : []
                                  }
                                  onClick={
                                    isDisabled
                                      ? undefined
                                      : () =>
                                          handleFormFieldSelectionChange(
                                            formDefn.practiceWords.name,
                                            option,
                                          )
                                  }
                                >
                                  <List.Item.Meta title={option.label} />
                                </List.Item>
                              )
                            })}
                        </List>
                      </div>
                      {/* <div className={styles.panel}>
                        <List itemLayout="horizontal" pagination={false}>
                          <List.Item
                            key={formDefn.includeWordsFromPreviousPractice.name}
                            actions={[
                              <Form.Item
                                key={
                                  formDefn.includeWordsFromPreviousPractice.name
                                }
                                name={
                                  formDefn.includeWordsFromPreviousPractice.name
                                }
                                noStyle
                                rules={[]}
                              >
                                <Switch
                                  checkedChildren={`ON`}
                                  unCheckedChildren={`OFF`}
                                />
                              </Form.Item>,
                            ]}
                          >
                            <List.Item.Meta
                              title={
                                formDefn.includeWordsFromPreviousPractice.label
                              }
                              description={
                                formDefn.includeWordsFromPreviousPractice
                                  .description
                              }
                            />
                          </List.Item>
                        </List>
                      </div> */}
                    </div>
                  </Form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
