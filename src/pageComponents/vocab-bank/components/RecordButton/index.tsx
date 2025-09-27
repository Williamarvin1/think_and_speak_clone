import React from 'react'
import styles from './index.module.scss'
import { RecordIcon } from '~/assets/icons/RecordIcon'
import { Button } from 'antd'
import classNames from 'classnames'

export interface RecordButtonProps {
  isRecording?: boolean
  disabled?: boolean
  onClick?: Function
}

export default function RecordButton(props: RecordButtonProps) {
  const { isRecording, disabled, onClick } = props

  const clickable = 'function' === typeof onClick && !disabled

  return (
    <div className={styles.root}>
      <div
        className={classNames({
          [styles['outer-ring-1']]: true,
          [styles['animate']]: isRecording,
        })}
      ></div>
      <div
        className={classNames({
          [styles['outer-ring-2']]: true,
          [styles['animate']]: isRecording,
        })}
      ></div>
      <div
        className={classNames({
          [styles['outer-ring-3']]: true,
          [styles['animate']]: isRecording,
        })}
      ></div>
      <div
        className={classNames(styles.button, {
          [`cursor-pointer`]: clickable,
          [styles['animate']]: isRecording,
        })}
        onClick={() => onClick?.()}
      >
        <div className={`w-full h-full flex justify-center items-center`}>
          <RecordIcon className={styles.icon} />
        </div>
      </div>
    </div>
  )
}
