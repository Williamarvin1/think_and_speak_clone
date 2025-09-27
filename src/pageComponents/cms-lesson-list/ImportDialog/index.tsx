import React, { useCallback, useEffect, useMemo, useState } from 'react'
import styles from './index.module.scss'
import { useSelector } from 'react-redux'
import { useDispatch } from 'react-redux'
import { cmsLessonActions, selectCmsLesson } from '~/redux/cmsLesson/slice'
import {
  Button,
  Collapse,
  Form,
  List,
  message,
  Modal,
  Space,
  Typography,
  Upload,
  UploadFile,
} from 'antd'
import {
  ApiResponseImportLessons,
  useCallGenerateLessonTemplate,
  useCallImportLessons,
} from '~/api/call/adminPlatform/callLessonApi'
import { InboxOutlined } from '@ant-design/icons'
import { UploadProps } from 'antd/lib'
import { CollapsibleType } from 'antd/lib/collapse/CollapsePanel'
import { adminPlatformApi } from '~/api/api-admin-platform'

const allowedExtensions = ['.xlsx', '.xls', '.csv']

interface Props {}

export default function ImportDialog({}: Props) {
  const dispatch = useDispatch()

  const [form] = Form.useForm()

  const { show } = useSelector(selectCmsLesson).import

  const { call: callImportLessons, isLoading: isLoadingImportLessons } =
    useCallImportLessons()
  const {
    call: callGenerateLessonTemplate,
    isLoading: isLoadingGenerateLessonTemplate,
  } = useCallGenerateLessonTemplate()

  const [fileList, setFileList] = useState<UploadFile[]>([])
  const [resultImport, setResultImport] = useState<
    ApiResponseImportLessons['data'] | null
  >(null)
  const isImportSuccess = !!resultImport

  const hydrateData = () => {}

  const resetForm = useCallback(() => {
    form.resetFields()
    setFileList([])
    setResultImport(null)
  }, [form])

  const hydrateForm = () => {}

  const submitForm = async () => {
    const msgKey = Date.now().toString()
    const formValues = form.getFieldsValue()
    // console.log('submitForm', formValues)
    try {
      await form.validateFields()
    } catch (err) {
      // console.log('validateFields err', err)
      return
    }

    const reqData = {
      file: formValues.file?.[0]?.originFileObj,
    }
    message.loading({
      key: msgKey,
      duration: 0,
      content: `Importing and processing lessons`,
    })
    const result = await callImportLessons(reqData)
    // console.log('callImportLessons', reqData, result)
    const { statusCode, data, error } = result ?? {}
    if (!data) {
      message.error({
        key: msgKey,
        content: error?.message || `Import lessons failed`,
      })
      return
    }
    message.success({ key: msgKey, content: `Import lessons completed` })
    setResultImport(data)
  }

  const handleOk = () => {
    submitForm()
  }

  const handleCancel = () => {
    dispatch(
      cmsLessonActions.setImportProps({
        show: false,
      }),
    )
    if (isImportSuccess) {
      dispatch(cmsLessonActions.setReloadList(true))
    }
  }

  useEffect(() => {
    if (show) {
      hydrateData()
      resetForm()
      hydrateForm()
    }
  }, [resetForm, show])

  const handleFormItemUploadChange: UploadProps['onChange'] = (info) => {
    // console.log('handleFormItemUploadChange', info)
    setFileList(info.fileList)
  }

  const handleDownloadTemplate = async () => {
    // const reqId = Date.now().toString()
    // try {
    //   const reqData = null
    //   const result = await callGenerateLessonTemplate()
    //   console.log('callGenerateLessonTemplate', reqData, result)
    //   // const { statusCode, data, error } = result ?? {}
    //   if (!result) {
    //     throw new Error(`Download template failed`)
    //   }
    // } catch (err: any) {
    //   message.error({ key: reqId, content: err.message })
    // }
    window.open(
      adminPlatformApi.config?.baseUrl + `/content/manager/genTemplate`,
    )
  }

  const collapseDefaultActiveKeys = useMemo(() => {
    return Object.entries(resultImport || {})
      .filter(([k, v]) => v?.length > 0)
      .map(([k]) => k)
  }, [resultImport])
  const collapseItems = useMemo(() => {
    return [
      {
        key: 'info',
        label: `Created ${(resultImport?.info || []).length} lessons`,
        collapsible:
          (resultImport?.info || []).length > 0
            ? 'header'
            : ('disabled' as CollapsibleType),
        children: (
          <List
            dataSource={resultImport?.info || []}
            renderItem={(item) => (
              <List.Item>
                <Typography.Text>{item}</Typography.Text>
              </List.Item>
            )}
          />
        ),
      },
      {
        key: 'warn',
        label: `Updated ${(resultImport?.warn || []).length} lessons`,
        collapsible:
          (resultImport?.warn || []).length > 0
            ? 'header'
            : ('disabled' as CollapsibleType),
        children: (
          <List
            dataSource={resultImport?.warn || []}
            renderItem={(item) => (
              <List.Item>
                <Typography.Text>{item}</Typography.Text>
              </List.Item>
            )}
          />
        ),
      },
      {
        key: 'error',
        label: `Occurs ${(resultImport?.error || []).length} errors`,
        collapsible:
          (resultImport?.error || []).length > 0
            ? 'header'
            : ('disabled' as CollapsibleType),
        children: (
          <List
            dataSource={resultImport?.error || []}
            renderItem={(item) => (
              <List.Item>
                <Typography.Text>{item}</Typography.Text>
              </List.Item>
            )}
          />
        ),
      },
    ]
  }, [resultImport])

  return (
    <Modal
      open={show}
      title="Import lessons"
      okText="Submit"
      okButtonProps={{ loading: isLoadingImportLessons }}
      onOk={handleOk}
      cancelText="Cancel"
      cancelButtonProps={{ disabled: isLoadingImportLessons }}
      onCancel={handleCancel}
      footer={(_, { OkBtn, CancelBtn }) => {
        if (!isImportSuccess) {
          return (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )
        }
        return (
          <>
            <Button onClick={handleCancel}>Close</Button>
          </>
        )
      }}
      closable={!isLoadingImportLessons}
      forceRender
    >
      <div className={`flex flex-col gap-4 pt-4`}>
        <Space>
          <Button
            className={`px-0`}
            type="link"
            onClick={handleDownloadTemplate}
          >
            Download template
          </Button>
        </Space>
        <Form form={form} className={`${isImportSuccess ? 'hidden' : ''}`}>
          <Form.Item
            name="file"
            valuePropName="fileList"
            getValueFromEvent={(value) =>
              Array.isArray(value) ? value : value?.fileList
            }
            required
            rules={[
              {
                validator: (rule, value, callback) => {
                  if (!value || 0 === value.length) {
                    return Promise.reject(new Error(`Please upload a file`))
                  }
                  if (value.length > 1) {
                    return Promise.reject(new Error(`Only one file is allowed`))
                  }
                  // const fileType = value[0]?.type
                  // if (!fileType.startsWith('text/csv')) {
                  //   return Promise.reject(
                  //     new Error(`Only .csv files are allowed`),
                  //   )
                  // }
                  const fileExtension = value[0].name
                    .slice(value[0].name.lastIndexOf('.'))
                    .toLowerCase()
                  if (!allowedExtensions.includes(fileExtension)) {
                    return Promise.reject(
                      new Error(
                        `Only ${allowedExtensions.join(', ')} files are allowed`,
                      ),
                    )
                  }
                  return Promise.resolve()
                },
              },
            ]}
          >
            <Upload.Dragger
              accept={allowedExtensions.join(', ')}
              maxCount={1}
              fileList={fileList}
              beforeUpload={() => false}
              onChange={handleFormItemUploadChange}
              disabled={isLoadingImportLessons}
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p className="ant-upload-text">
                Click or drag file to this area to upload
              </p>
              <p className="ant-upload-hint">Excel file with lesson data</p>
            </Upload.Dragger>
          </Form.Item>
        </Form>
        {isImportSuccess && (
          <Collapse
            collapsible={'header'}
            defaultActiveKey={collapseDefaultActiveKeys}
            items={collapseItems}
          />
        )}
      </div>
    </Modal>
  )
}
