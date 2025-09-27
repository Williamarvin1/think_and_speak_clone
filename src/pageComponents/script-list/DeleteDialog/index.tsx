import { FC } from 'react'
import { Button, Flex, message, Modal } from 'antd'
import styles from './index.module.scss'
import imgConfirmCover from '~/assets/images/confirm-cover.png'
import imgConfirmSign from '~/assets/icons/Warning.svg'
import Image from 'next/image'
import stylesButton from '~/styles/components/button.module.scss'
import { useDispatch, useSelector } from 'react-redux'
import { scriptsAction, selectScripts } from '~/redux/scripts/slice'
import { useCallDeleteScript } from '~/api/call/studentPlatform/callScriptsApi'

interface Props {}

const DeleteDialog: FC<Props> = ({}) => {
  const dispatch = useDispatch()

  const { callDeleteScript, isLoading: isLoadingDeleteScript } =
    useCallDeleteScript()

  const { open, dataObj } = useSelector(selectScripts).deleteScriptDialog

  const handleDialogConfirm = async () => {
    if (!dataObj) {
      return
    }
    const msgKey = Date.now().toString()
    const { id } = dataObj
    const reqData = { userScriptId: id }
    message.loading({ content: `Deleting script`, key: msgKey, duration: 0 })
    const result = await callDeleteScript(reqData)
    message.destroy(msgKey)
    const { data, statusCode, error } = result ?? {}
    if (200 !== statusCode) {
      message.error({
        content: error?.message || `Request failed`,
        key: msgKey,
      })
      return
    }
    message.success({ content: `Delete script successfully`, key: msgKey })
    dispatch(scriptsAction.toggleDeleteScriptDialog(false))
    dispatch(scriptsAction.setRefreshScriptList(true))
  }

  const handleDialogCancel = () => {
    dispatch(scriptsAction.toggleDeleteScriptDialog(false))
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
        <div className={styles.coverImageWrapper}>
          <Image
            width={315}
            height={315}
            src={imgConfirmCover}
            alt=""
            priority={false}
          />
          <div className={styles.warningImageWrapper}>
            <Image
              width={100}
              height={100}
              src={imgConfirmSign}
              alt=""
              priority={false}
            />
          </div>
        </div>
        <div className={styles.dialogContentMain}>
          <div className={styles.title}>
            {'Are You Sure to Delete this Script?'}
          </div>
          <div className={`text-center`}>
            <div>{`This script will be deleted immediately. You can’t redo this action.`}</div>
          </div>
        </div>
        <div className={styles.dialogContentFooter}>
          <button
            className={stylesButton['btn-primary']}
            onClick={handleDialogConfirm}
            disabled={isLoadingDeleteScript}
          >
            <span>{'Delete'}</span>
          </button>
          <button
            className={stylesButton['btn-secondary']}
            onClick={handleDialogCancel}
            disabled={isLoadingDeleteScript}
          >
            <span>{'Cancel'}</span>
          </button>
        </div>
      </div>
    </Modal>
  )
}
export default DeleteDialog
