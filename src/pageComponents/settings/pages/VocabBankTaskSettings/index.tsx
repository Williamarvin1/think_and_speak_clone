import React, { useEffect, useState } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { useRouter } from 'next/router'
import { CaretLeftFilled } from '@ant-design/icons'
import { Form, FormProps, List, message, Switch } from 'antd'
import { vocabBankTaskDefn } from '../../constants'
import { useVocabBankSettings } from '../../utils'

export interface VocabBankTaskSettingsPageProps {}

export default function VocabBankTaskSettingsPage(
  props: VocabBankTaskSettingsPageProps,
) {
  const {} = props

  const router = useRouter()
  const [form] = Form.useForm()

  const { vocabBankSettings, setVocabBankSettings } = useVocabBankSettings()

  const [formDefn] = useState(
    Object.entries(vocabBankTaskDefn).map(([k, v]) => ({
      ...v,
      key: k,
    })),
  )

  const handleBack = () => {
    router.back()
  }

  const handleFormFieldsChange: FormProps['onFieldsChange'] = (
    changedFields,
    allFields,
  ) => {
    // console.log('handleFormFieldsChange', changedFields, allFields)
  }

  const handleFormValuesChange: FormProps['onValuesChange'] = (
    changedValues,
    values,
  ) => {
    console.log('handleFormValuesChange', changedValues, values)
    const newValues = {
      ...values,
      ...changedValues,
    }
    if (Object.entries(newValues).every(([k, v]) => !v)) {
      message.info({ content: `Must enable at least one` })
      form.setFieldsValue(
        Object.fromEntries(
          Object.entries(changedValues).map(([k, v]) => [k, true]),
        ),
      )
      return
    }

    // update settings
    if (!vocabBankSettings) {
      return
    }
    setVocabBankSettings({
      ...vocabBankSettings,
      PracticeQuizTypes: {
        ...(typeof vocabBankSettings.PracticeQuizTypes === 'object' &&
        vocabBankSettings.PracticeQuizTypes !== null
          ? vocabBankSettings.PracticeQuizTypes
          : {}),
        ...changedValues,
      },
    })
  }

  useEffect(() => {
    const formValues = vocabBankSettings?.['PracticeQuizTypes']
    if (!formValues) {
      return
    }
    form.setFieldsValue(formValues)
  }, [vocabBankSettings, form])

  return (
    <div className={styles.page}>
      {/* <div className={styles.pageBg}></div> */}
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
                  >{`Practice Quiz Types`}</div>
                  <div className={``}>
                    {`Enable or disable different types of quiz exercises for your sessions.`}
                  </div>
                </div>
                <div className={styles.main}>
                  <div className={styles.panel}>
                    <Form
                      className={styles.form}
                      form={form}
                      onFieldsChange={handleFormFieldsChange}
                      onValuesChange={handleFormValuesChange}
                    >
                      <List itemLayout="horizontal" pagination={false}>
                        {formDefn.map((item) => {
                          return (
                            <List.Item
                              key={item.key}
                              actions={[
                                <Form.Item
                                  key={item.name}
                                  name={item.name}
                                  noStyle
                                  rules={[]}
                                >
                                  <Switch
                                    checkedChildren={`ON`}
                                    unCheckedChildren={`OFF`}
                                    // disabled={true}
                                  />
                                </Form.Item>,
                              ]}
                            >
                              <List.Item.Meta
                                title={item.label}
                                description={item.description}
                              />
                            </List.Item>
                          )
                        })}
                      </List>
                    </Form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
