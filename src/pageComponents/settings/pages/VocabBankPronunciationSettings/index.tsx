import React, { useState, useEffect } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { useRouter } from 'next/router'
import { CaretLeftFilled } from '@ant-design/icons'
import { Form, FormProps, List, Switch } from 'antd'
import {
  vocabBankPronunciationDefn,
  VocabBankSettingKey,
  VocabBankSettings,
} from '../../constants'
import { useVocabBankSettings } from '../../utils'

export interface VocabBankPronunciationSettingsPageProps {}

export default function VocabBankPronunciationSettingsPage(
  props: VocabBankPronunciationSettingsPageProps,
) {
  const {} = props

  const router = useRouter()
  const [form] = Form.useForm()

  const { vocabBankSettings, setVocabBankSettings } = useVocabBankSettings()

  const [formDefn] = useState(
    Object.entries(vocabBankPronunciationDefn).map(([k, v]) => ({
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
    // update settings
    if (!vocabBankSettings) {
      return
    }
    setVocabBankSettings({
      ...vocabBankSettings,
      AutoPronunciation: {
        ...(typeof vocabBankSettings.AutoPronunciation === 'object' &&
        vocabBankSettings.AutoPronunciation !== null
          ? vocabBankSettings.AutoPronunciation
          : {}),
        ...changedValues,
      },
    })
  }

  useEffect(() => {
    const formValues = vocabBankSettings?.['AutoPronunciation']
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
                  <div className={styles.pageTitle}>{`Auto Pronunciation`}</div>
                  <div
                    className={``}
                  >{`Choose which types of content should be automatically read aloud during practice.`}</div>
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
