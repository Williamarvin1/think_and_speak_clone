import React, { useEffect, useState } from 'react'
import { Modal } from 'antd'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { CheckOutlined } from '@ant-design/icons'
import classNames from 'classnames'

export interface SelectorDialogProps {
  open: boolean
  defaultValue?: any
  options: {
    [k: string]: any
    value: any
    label: any
  }[]
  title?: string
  description?: string
  loading?: boolean
  onCancel?: Function
  onSubmit?: (
    value: SelectorDialogProps['options'][number]['value'],
    option: SelectorDialogProps['options'][number] | null,
  ) => any
}

const SelectorDialog = (props: SelectorDialogProps) => {
  const {
    open,
    defaultValue,
    options,
    title,
    description,
    loading,
    onCancel,
    onSubmit,
    ...restProps
  } = props

  const [value, setValue] = useState(defaultValue)

  const handleOptionClick = (
    option: SelectorDialogProps['options'][number],
  ) => {
    setValue(option.value)
  }

  const handleCancel = () => {
    onCancel?.()
  }

  const handleSubmit = () => {
    onSubmit?.(value, options.find((option) => value === option.value) || null)
  }

  useEffect(() => {
    if (open) {
      setValue(defaultValue ?? null)
    }
  }, [open, defaultValue])

  return (
    <Modal
      className={styles.dialog}
      open={open}
      loading={loading}
      centered={true}
      closable={false}
      keyboard={true}
      maskClosable={true}
      mask={true}
      footer={null}
      title={null}
      destroyOnClose
      onCancel={handleCancel}
    >
      <div className={styles.dialogBody}>
        <div className={styles.layout}>
          <div className={styles.header}>
            {title && <div className={styles.title}>{title}</div>}
            {description && (
              <div className={styles.description}>{description}</div>
            )}
          </div>
          <div className={styles.main}>
            <div className={styles.options}>
              {options.map((option) => {
                const isChecked = value === option.value
                return (
                  <div
                    key={option.value}
                    className={classNames(styles.item, {
                      [styles.checked]: isChecked,
                    })}
                    onClick={() => handleOptionClick(option)}
                  >
                    <div className={styles.main}>{option.label}</div>
                    {isChecked && (
                      <div className={styles.checkedIcon}>
                        <CheckOutlined />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
          <div className={styles.footer}>
            <div className={styles.layout}>
              <button
                className={stylesButton['btn-secondary']}
                onClick={handleCancel}
                style={{ width: '240px' }}
                disabled={loading}
              >
                <span>{'Cancel'}</span>
              </button>
              <button
                className={stylesButton['btn-primary']}
                onClick={handleSubmit}
                style={{ width: '240px' }}
                disabled={loading}
              >
                <span>{'Save'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  )
}

export default SelectorDialog
