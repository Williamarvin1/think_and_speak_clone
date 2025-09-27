import { FC, useCallback, useEffect, useState } from 'react'
import { Flex, Modal, Form, Input, message } from 'antd'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { useDispatch, useSelector } from 'react-redux'
import { scriptsAction, selectScripts } from '~/redux/scripts/slice'
import { useCallAddScript } from '~/api/call/studentPlatform/callScriptsApi'

interface Props {}

const AddDialog: FC<Props> = ({}) => {
  const dispatch = useDispatch()

  const { callAddScript, isLoading: isLoadingAddScript } = useCallAddScript()

  const [form] = Form.useForm()

  const { open } = useSelector(selectScripts).addScriptDialog

  const [formValuesDefault, setFormValuesDefault] = useState({})

  const resetForm = useCallback(() => {
    form.resetFields()
  }, [form])

  useEffect(() => {
    if (open) {
      setFormValuesDefault({})
      resetForm()
    }
  }, [open, resetForm])

  const handleDialogConfirm = useCallback(async () => {
    const msgKey = Date.now().toString()
    const formValues = form.getFieldsValue()
    // console.log('formValues', formValues)
    try {
      await form.validateFields()
    } catch (errorInfo: any) {
      // console.log('form err', errorInfo)
      // message.info(errorInfo?.errorFields?.[0]?.errors?.[0])
      return
    }
    const { name, script } = formValues
    const reqData = { name, script }
    message.loading({ content: `Adding script`, key: msgKey, duration: 0 })
    const result = await callAddScript(reqData)
    const { data, statusCode, error } = result ?? {}
    message.destroy(msgKey)
    if (200 !== statusCode) {
      message.error({
        content: error?.message || `Request failed`,
        key: msgKey,
      })
      return
    }
    message.success({ content: `Add script successfully`, key: msgKey })
    dispatch(scriptsAction.toggleAddScriptDialog(false))
    dispatch(scriptsAction.setRefreshScriptList(true))
  }, [callAddScript, dispatch, form])

  const handleDialogCancel = () => {
    dispatch(scriptsAction.toggleAddScriptDialog(false))
  }

  return (
    <Modal
      className={styles.dialog}
      open={open}
      centered={true}
      closable={false}
      keyboard={false}
      mask={true}
      footer={null}
      title={null}
    >
      <div className={styles.dialogBody}>
        <Flex className={styles.dialogContentMain} vertical={true} gap={32}>
          <div className={styles.title}>{'Input your Scripts'}</div>
          <Form
            form={form}
            initialValues={formValuesDefault}
            className={styles.form}
            layout="vertical"
            requiredMark={false}
          >
            <Form.Item
              name="name"
              label="Name"
              // validateStatus=""
              // hasFeedback={false}
              // help={false}
              rules={[{ required: true }, { max: 50, type: 'string' }]}
            >
              <Input
                placeholder={'Enter your script name'}
                maxLength={50}
                showCount={true}
                autoComplete="off"
              />
            </Form.Item>
            <Form.Item
              name="script"
              label="Script"
              // validateStatus=""
              // hasFeedback={false}
              // help={false}
              rules={[{ required: true }, { max: 5000, type: 'string' }]}
            >
              <Input.TextArea
                placeholder={'Enter your scripts here'}
                maxLength={5000}
                autoComplete="off"
                showCount={true}
                style={{ height: 256, resize: 'none' }}
              />
            </Form.Item>
          </Form>
          <Flex
            className={styles.dialogContentFooter}
            align="center"
            justify="center"
            gap={20}
          >
            <button
              className={stylesButton['btn-secondary']}
              onClick={handleDialogCancel}
              style={{ width: '240px' }}
              disabled={isLoadingAddScript}
            >
              <span>{'Cancel'}</span>
            </button>
            <button
              className={stylesButton['btn-primary']}
              onClick={handleDialogConfirm}
              style={{ width: '240px' }}
              disabled={isLoadingAddScript}
            >
              <span>{'Add'}</span>
            </button>
          </Flex>
        </Flex>
      </div>
    </Modal>
  )
}

export default AddDialog
