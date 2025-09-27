import { useCallback, useEffect, useState } from 'react'
import styles from './index.module.scss'
import { Alert, Card, Form, Input, message, Modal, Typography } from 'antd'
import { useDispatch } from 'react-redux'
import { useSelector } from 'react-redux'
import { cmsLessonActions, selectCmsLesson } from '~/redux/cmsLesson/slice'
import {
  useCallGenLessonUrl,
  useCallPublishLLesson,
} from '~/api/call/adminPlatform/callLessonApi'

interface Props {
  onAfterComplete?: () => any
  onAfterCancel?: () => any
}

export default function PublishDialog({
  onAfterComplete,
  onAfterCancel,
}: Props) {
  const dispatch = useDispatch()

  const [form] = Form.useForm()

  const { show, dataId, dataObj } = useSelector(selectCmsLesson).publish

  const { call: callGenLessonUrl, isLoading: isLoadingGenLessonUrl } =
    useCallGenLessonUrl()
  const { call: callPublishLesson, isLoading: isLoadingPublishLesson } =
    useCallPublishLLesson()

  const [lessonUrl, setLessonUrl] = useState('')

  const fetchGenLessonUrl = useCallback(async () => {
    if (!dataId) return
    try {
      const reqData = { contentId: dataId }
      const result = await callGenLessonUrl(reqData)
      // console.log('callGenLessonUrl', reqData, result)
      const { data, statusCode, error } = result ?? {}
      if (200 !== statusCode || !data) {
        throw new Error(error?.message || 'Failed to generate lesson URL')
      }
      setLessonUrl(data)
    } catch (error: any) {
      message.error(error.message || 'An unexpected error occurred')
    }
  }, [callGenLessonUrl, dataId])

  const fetchPublishLesson = useCallback(async () => {
    const msgKey = Date.now().toString()
    const formValues = form.getFieldsValue()
    const reqData = {
      contentId: dataObj?.id,
      refContentId: formValues?.refContentId,
    }
    message.loading({ content: `Publishing lesson`, key: msgKey, duration: 0 })
    const result = await callPublishLesson(reqData)
    // console.log('callPublishLesson', reqData, result)
    const { data, statusCode, error } = result ?? {}
    message.destroy(msgKey)
    if (200 !== statusCode) {
      message.error({
        content: error?.message || `Request failed`,
        key: msgKey,
      })
      return
    }
    message.success({ content: `Publish lesson successfully`, key: msgKey })
    dispatch(
      cmsLessonActions.setPublishProps({
        show: false,
      }),
    )
    if ('function' === typeof onAfterComplete) {
      onAfterComplete()
    }
  }, [callPublishLesson, dataObj?.id, dispatch, form, onAfterComplete])

  const hydrateData = useCallback(() => {
    fetchGenLessonUrl()
  }, [fetchGenLessonUrl])

  const resetForm = useCallback(() => {
    form.resetFields()
    setLessonUrl('')
  }, [form])

  const hydrateForm = useCallback(() => {}, [])

  const submitForm = useCallback(async () => {
    const formValues = form.getFieldsValue()
    // console.log('handleOk', formValues)
    try {
      await form.validateFields()
    } catch (err) {
      // console.log('validateFields', err)
      return
    }
    fetchPublishLesson()
  }, [fetchPublishLesson, form])

  const handleCancel = () => {
    // console.log('handleCancel')
    dispatch(
      cmsLessonActions.setPublishProps({
        show: false,
      }),
    )
    if ('function' === typeof onAfterCancel) {
      onAfterCancel()
    }
  }

  const handleOk = async () => {
    submitForm()
  }

  useEffect(() => {
    if (show) {
      hydrateData()
      resetForm()
      hydrateForm()
    }
  }, [show, hydrateData, resetForm, hydrateForm])

  return (
    <Modal
      open={show}
      title="Publish lesson"
      closable={!isLoadingPublishLesson}
      okText="Publish"
      okButtonProps={{ loading: isLoadingPublishLesson }}
      onOk={handleOk}
      cancelText="Cancel"
      cancelButtonProps={{ disabled: isLoadingPublishLesson }}
      onCancel={handleCancel}
      forceRender
    >
      <div className={`flex flex-col gap-6 py-3`}>
        <Alert
          type="info"
          description="Create a lesson on Thinkific with the Lesson URL below. Get the Thinkific Lesson ID and fill on the form."
        />
        <Form
          form={form}
          layout="horizontal"
          labelCol={{ span: 8 }}
          wrapperCol={{ span: 16 }}
          disabled={isLoadingPublishLesson}
        >
          <Form.Item label="Lesson Name">
            <span className="ant-form-text">{dataObj?.name}</span>
          </Form.Item>
          <Form.Item label="Lesson URL">
            <Card className={`bg-gray-50`}>
              {lessonUrl && (
                <Typography.Text copyable={true}>{lessonUrl}</Typography.Text>
              )}
            </Card>
          </Form.Item>
          <Form.Item
            name="refContentId"
            label="Thinkific Lesson ID"
            rules={[
              { required: true, message: '${label} is required' },
              {
                max: 50,
                type: 'string',
                message: '${label} must be up to ${max} characters',
              },
            ]}
          >
            <Input
              placeholder="Thinkific Lesson ID"
              maxLength={50}
              autoComplete="off"
            />
          </Form.Item>
        </Form>
      </div>
    </Modal>
  )
}
