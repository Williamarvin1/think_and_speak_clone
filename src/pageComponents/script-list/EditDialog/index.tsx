import { FC, useState, useEffect, useCallback } from 'react'
import { Flex, Modal, Form, Input, message } from 'antd'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { useDispatch, useSelector } from 'react-redux'
import {
  scriptsAction,
  selectScripts,
  initialState,
} from '~/redux/scripts/slice'
import {
  useCallEditScript,
  useCallGetInfoScript,
} from '~/api/call/studentPlatform/callScriptsApi'

interface Props {}

const EditDialog: FC<Props> = ({}) => {
  const dispatch = useDispatch()

  const { callGetInfoScript, isLoading: isLoadingGetInfo } =
    useCallGetInfoScript()
  const { callEditScript, isLoading: isLoadingEdit } = useCallEditScript()

  const [form] = Form.useForm()

  const { editScriptDialog } = useSelector(selectScripts)
  const { open, dataId, dataObj } = editScriptDialog

  const [isDataFetched, setIsDataFetched] = useState(false)
  const [formValuesDefault, setFormValuesDefault] = useState({})

  const resetForm = useCallback(() => {
    form.resetFields()
  }, [form])

  const fetchDataObj = useCallback(async () => {
    if (!dataId) return

    try {
      const reqData = {
        userScriptId: dataId,
        ...initialState.scriptDetailPracticeSorting,
      }
      const result = await callGetInfoScript(reqData)
      // console.log('callGetInfoScript', reqData, result)
      setIsDataFetched(true)
      const { data, statusCode, error } = result ?? {}
      if (!data) {
        message.info(error?.message || `Request failed`)
        return
      }
      dispatch(scriptsAction.setEditScriptDialogDataObj(data))
      setFormValuesDefault({
        name: data.name,
        script: data.script,
      })
      resetForm()
    } catch (err) {
      message.error(`Failed to fetch script data.`)
    }
  }, [callGetInfoScript, dataId, dispatch, resetForm])

  useEffect(() => {
    if (open) {
      setFormValuesDefault({})
      resetForm()
      if (dataId && !isDataFetched) {
        fetchDataObj()
      }
    } else {
      setIsDataFetched(false)
    }
  }, [open, dataId, isDataFetched, resetForm, fetchDataObj])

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
    const reqData = { id: dataObj?.id, name, script }
    message.loading({ content: `Editing script`, key: msgKey, duration: 0 })
    const result = await callEditScript(reqData)
    // console.log('callEditScript', reqData, result)
    const { data, statusCode, error } = result ?? {}
    message.destroy()
    if (200 !== statusCode) {
      message.error({
        content: error?.message || `Request failed`,
        key: msgKey,
      })
      return
    }
    message.success({ content: `Edit script successfully`, key: msgKey })
    dispatch(scriptsAction.toggleEditScriptDialog(false))
    dispatch(scriptsAction.setRefreshScriptList(true))
  }, [callEditScript, dispatch, form, dataObj])

  const handleDialogCancel = () => {
    dispatch(scriptsAction.toggleEditScriptDialog(false))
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
          <div className={styles.title}>{'Edit your Scripts'}</div>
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
          <div className={`text-center`}>
            If you edit script, previous practice records of this script will be
            clear.
          </div>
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
              disabled={isLoadingGetInfo || isLoadingEdit}
            >
              <span>{'Cancel'}</span>
            </button>
            <button
              className={stylesButton['btn-primary']}
              onClick={handleDialogConfirm}
              style={{ width: '240px' }}
              disabled={isLoadingGetInfo || isLoadingEdit}
            >
              <span>{'Submit'}</span>
            </button>
          </Flex>
        </Flex>
      </div>
    </Modal>
  )
}

export default EditDialog
