import React, { useCallback, useEffect, useMemo, useState } from 'react'
import styles from './index.module.scss'
import { useSelector } from 'react-redux'
import { useDispatch } from 'react-redux'
import { cmsUserActions, selectCmsUser } from '~/redux/cmsUser/slice'
import { Button, DatePicker, Form, message, Modal } from 'antd'
import {
  EditUserCourseOperation,
  useCallEditUserCourse,
} from '~/api/call/adminPlatform/callUserApi'
import dayjs from 'dayjs'

interface Props {}

export default function UpdateCourseExpireDialog({}: Props) {
  const dispatch = useDispatch()

  const [form] = Form.useForm()

  const { show, user, course } = useSelector(selectCmsUser).updateCourseExpire

  const { call, isLoading } = useCallEditUserCourse()

  const hydrateData = () => {}

  const resetForm = useCallback(() => {
    form.resetFields()
  }, [form])

  const hydrateForm = useCallback(() => {
    form.setFieldsValue({
      expiryDate: course?.expiryDate,
    })
  }, [form, course])

  const submitForm = async () => {
    const msgKey = Date.now()
    const formValues = form.getFieldsValue()
    console.log('submitForm', formValues)
    try {
      await form.validateFields()
    } catch (err) {
      console.log('validateFields err', err)
      return
    }
    try {
      const { expiryDate } = formValues
      const reqData = {
        userId: user?.id,
        courseId: course?.id,
        operation: EditUserCourseOperation.SetExpiryDate,
        expiryDate,
      }
      message.loading({
        key: msgKey,
        content: `Updating expiry date`,
        duration: 0,
      })
      // @ts-ignore
      const result = await call(reqData)
      // console.log('call', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      message.success({ key: msgKey, content: `Update expiry date succeed` })
      dispatch(cmsUserActions.setUpdateCourseExpireProps({ show: false }))
      dispatch(
        cmsUserActions.setEditCoursesProps({ reloadListUserCourse: true }),
      )
    } catch (err: any) {
      console.log('submitForm err', err)
      message.error({
        key: msgKey,
        content: err?.message || `Request failed`,
      })
    }
  }

  const handleOk = () => {
    submitForm()
  }

  const handleCancel = () => {
    dispatch(
      cmsUserActions.setUpdateCourseExpireProps({
        show: false,
      }),
    )
  }

  useEffect(() => {
    if (show) {
      hydrateData()
      resetForm()
      hydrateForm()
    }
  }, [hydrateForm, resetForm, show])

  return (
    <Modal
      open={show}
      title="Update expiry date"
      okText="Submit"
      okButtonProps={{ loading: isLoading }}
      onOk={handleOk}
      cancelText="Cancel"
      cancelButtonProps={{ disabled: isLoading }}
      onCancel={handleCancel}
      closable={!isLoading}
      forceRender
    >
      <div className={`py-4`}>
        <Form form={form} layout="vertical">
          <Form.Item
            name="expiryDate"
            label={
              <div>
                {`This will set the expiry date for `}
                <b>{course?.name}</b>
                {` as:`}
              </div>
            }
            normalize={(value, prevValue, allValues) =>
              value ? value.format(`YYYY-MM-DDTHH:mm:ss`) : null
            }
            getValueProps={(value) => ({ value: value ? dayjs(value) : null })}
            rules={[{ required: true, type: 'date' }]}
          >
            <DatePicker
              className={`w-full`}
              format="YYYY-MM-DD"
              inputReadOnly={true}
            />
          </Form.Item>
          <div>
            {`User will no longer have access to this course past this date.`}
          </div>
        </Form>
      </div>
    </Modal>
  )
}
