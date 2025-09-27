import React, { useState, useEffect } from 'react'
import SelectorDialog, { SelectorDialogProps } from '../SelectorDialog'
import classNames from 'classnames'
import { useAudio } from 'react-use'
import { PauseCircleOutlined, PlayCircleOutlined } from '@ant-design/icons'
import { message, Tooltip } from 'antd'

export interface PopupSelectorWithAudioTryoutProps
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

export default function PopupSelectorWithAudioTryout(
  props: PopupSelectorWithAudioTryoutProps,
) {
  const {
    wrapperClassName,
    children,
    disabled,
    onChange,
    options,
    ...restProps
  } = props

  const [isOpenDialog, setIsOpenDialog] = useState(false)

  const [playingOption, setPlayingOption] = useState<
    SelectorDialogProps['options'][number] | null
  >(null)
  const playingAudioUrl = playingOption?.audioUrl
  const [audio, state, controls, ref] = useAudio({
    src: playingAudioUrl || '',
    autoPlay: false,
  })
  const handleAudioTryout = (value: string) => {
    console.log('handleAudioTryout', value, state)
    if (playingOption?.value === value) {
      if (state.playing) {
        controls.pause()
      } else {
        controls.seek(0)
        controls.play()?.catch((err: any) => {
          const msgKey = 'audioPlayBackError'
          message.error({ content: `Audio playback failed`, key: msgKey })
        })
      }
    } else {
      setPlayingOption(
        () => options.find((option) => option.value === value) || null,
      )
    }
  }
  useEffect(() => {
    if (playingAudioUrl) {
      controls.seek(0)
      controls.play()?.catch((err: any) => {
        const msgKey = 'audioPlayBackError'
        message.error({ content: `Audio playback failed`, key: msgKey })
      })
    }
  }, [playingAudioUrl])
  useEffect(() => {
    if (!isOpenDialog) {
      controls?.pause()
      setPlayingOption(null)
    }
  }, [isOpenDialog])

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

  const optionsWithAudioTryout = options.map((option) => {
    const { audioUrl, label, ...rest } = option
    return {
      ...option,
      label: (
        <div className={`flex gap-3 items-center`}>
          {label}
          {audioUrl && (
            <Tooltip title={state.playing ? 'Stop' : 'Play'}>
              <div
                className={`text-[24px] text-[#3695e5] cursor-pointer`}
                onClick={(e) => {
                  e.stopPropagation()
                  handleAudioTryout(option.value)
                }}
              >
                {state.playing && playingOption?.value === option.value ? (
                  <PauseCircleOutlined />
                ) : (
                  <PlayCircleOutlined />
                )}
              </div>
            </Tooltip>
          )}
        </div>
      ),
    }
  })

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
        options={optionsWithAudioTryout}
        onCancel={handleCancel}
        onSubmit={handleSubmit}
      />
      {audio}
    </>
  )
}
