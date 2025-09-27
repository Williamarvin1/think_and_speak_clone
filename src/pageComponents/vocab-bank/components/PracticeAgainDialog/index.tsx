import { FC } from 'react'
import { Button, Flex, message, Modal } from 'antd'
import styles from './index.module.scss'
import imgConfirmCover from '~/assets/images/vocab-trainer/pic_practice_again.png'
import Image from 'next/image'
import stylesButton from '~/styles/components/button.module.scss'
import { selectVocabBank, vocabBankActions } from '../../slice'
import { useDispatch, useSelector } from 'react-redux'
import { useCallStartNewRound } from '~/api/call/studentPlatform/callVocabBankApi'

export interface PracticeAgainDialogProps {
  afterCancel?: Function
  afterConfirm?: Function
}

const PracticeAgainDialog: FC<PracticeAgainDialogProps> = (props) => {
  const { afterCancel, afterConfirm } = props

  const dispatch = useDispatch()

  const { call, isLoading } = useCallStartNewRound()

  const { levelPracticeAgainProps } = useSelector(selectVocabBank)
  const { open, dataId, dataObj } = levelPracticeAgainProps

  const handleCancel = () => {
    dispatch(vocabBankActions.setLevelPracticeAgainProps({ open: false }))
    afterCancel?.()
  }

  const handleConfirm = async () => {
    const msgKey = Date.now()
    try {
      const reqData = {
        vocabBankId: dataObj?.vocabBankId,
        vocabBankLevelId: dataObj?.id,
      }
      const result = await call(reqData)
      console.log('call', reqData, result)
      const { statusCode, error, data } = result || {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      message.success({ content: `Start new round success`, key: msgKey })
      handleCancel()
      afterConfirm?.()
    } catch (err: any) {
      console.log(`call err`, err)
      message.destroy(msgKey)
      message.error({
        content: err?.message || `Request failed`,
        key: msgKey,
      })
    }
  }

  return (
    <Modal
      className={styles.practiceAgainDialog}
      open={open}
      centered={true}
      closable={false}
      keyboard={false}
      mask={true}
      footer={null}
      title={null}
    >
      <div className={styles.practiceAgainDialogBody}>
        <div className={styles.coverImageWrapper}>
          <Image
            // width={512}
            // height={512}
            src={imgConfirmCover}
            alt=""
            priority={false}
          />
        </div>
        <div className={styles.dialogContentMain}>
          <div className={styles.practiceAgainTitle}>
            {`Reviewing the Past`}
            <br />
            {`Helps You Learn the New!`}
          </div>
          <div className={``}>
            {`Dear student, practicing again will help you reinforce your knowledge and achieve better results! Please note that `}
            <span
              className={`text-[#FD7A24]`}
            >{`your previous exercise score will be refreshed and overwritten.`}</span>
          </div>
        </div>
        <Flex
          className={styles.dialogContentFooter}
          align="center"
          justify="center"
          gap={20}
        >
          <button
            className={stylesButton['btn-secondary']}
            onClick={handleCancel}
            style={{ width: '160px' }}
          >
            <span>{'Cancel'}</span>
          </button>
          <button
            className={stylesButton['btn-primary']}
            onClick={handleConfirm}
            style={{ width: '160px' }}
          >
            <span>{'Confirm'}</span>
          </button>
        </Flex>
      </div>
    </Modal>
  )
}
export default PracticeAgainDialog
