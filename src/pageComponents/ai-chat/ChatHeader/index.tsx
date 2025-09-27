import React, { useCallback, useState } from 'react'
import styles from './index.module.scss'
import { useSelector } from 'react-redux'
import { chatAIActions, selectChatAI } from '~/redux/chatAI/slice'
import { useDispatch } from 'react-redux'
import { Select, Switch, SwitchProps } from 'antd'
import { Model } from '~/constant/aiChat'

const modelDict = {
  [Model.GPT]: { label: 'AI Tutor' },
  [Model.RAG]: { label: 'AI Debate Tutor (Beta)' },
}

interface Props {}

export default function ChatHeader({}: Props) {
  const dispatch = useDispatch()

  const {
    model,
    isSystemThinking,
    isSystemAnswering,
    isSystemAborting,
    isUserSending,
    isUserTransScripting,
  } = useSelector(selectChatAI)

  const isServerProcessing =
    isSystemThinking ||
    isSystemAnswering ||
    isSystemAborting ||
    isUserSending ||
    isUserTransScripting

  const handleSwitchModel: SwitchProps['onChange'] = (checked, e) => {
    dispatch(chatAIActions.switchModel(checked ? Model.RAG : Model.GPT))
    dispatch(chatAIActions.setState({ roomId: null }))
  }

  return (
    <div className={styles.chatHeader}>
      <div className={styles.titleWrapper}>
        <div className={styles.title}>{`Talk freely with your AI Tutor`}</div>
      </div>
      <div className={styles.switchWrapper}>
        {/* <Select variant="borderless" value={model} options={modelOptions} /> */}
        <Switch
          checkedChildren={modelDict[Model.RAG].label}
          unCheckedChildren={modelDict[Model.GPT].label}
          checked={Model.RAG === model}
          disabled={isServerProcessing}
          onChange={handleSwitchModel}
        />
      </div>
    </div>
  )
}
