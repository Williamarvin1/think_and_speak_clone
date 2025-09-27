import React, { useState } from 'react'
import SelectorDialog, { SelectorDialogProps } from '../SelectorDialog'
import classNames from 'classnames'
import { onChange } from 'react-toastify/dist/core/store'

export interface PopupSelectorProps
  extends Omit<SelectorDialogProps, 'open' | 'onSubmit' | 'onCancel'> {
  wrapperClassName?: string
  children: React.ReactNode
  disabled?: boolean
  onChange?: (
    value: SelectorDialogProps['options'][number]['value'],
    option: SelectorDialogProps['options'][number] | null,
    close: Function,
  ) => any
}

export default function PopupSelector(props: PopupSelectorProps) {
  const { wrapperClassName, children, disabled, onChange, ...restProps } = props

  const [isOpenDialog, setIsOpenDialog] = useState(false)

  const handleWrapperTrigger = () => {
    if (disabled) {
      return
    }
    setIsOpenDialog((prev) => !prev)
  }

  const handleCancel = () => {
    setIsOpenDialog(false)
  }

  const handleSubmit: SelectorDialogProps['onSubmit'] = (value, option) => {
    onChange?.(value, option, handleCancel)
  }

  return (
    <>
      <div
        className={classNames(wrapperClassName)}
        onClick={handleWrapperTrigger}
      >
        {children}
      </div>
      <SelectorDialog
        {...restProps}
        open={isOpenDialog}
        onCancel={handleCancel}
        onSubmit={handleSubmit}
      />
    </>
  )
}
