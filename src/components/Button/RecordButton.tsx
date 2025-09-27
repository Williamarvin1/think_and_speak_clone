import { useMemo } from 'react'
import styles from './RecordButton.module.scss'
import { RecordIcon } from '~/assets/icons/RecordIcon'
import { Flex } from 'antd'
import stylesButton from '~/styles/components/button.module.scss'
import classNames from 'classnames'
import { formatRecordingDuration } from '~/utils/utils'
import { recordingDurationMaxMs } from '~/constant/speakExercise'

interface RecordButtonProps {
  className?: string
  isRecording: boolean
  disabled: boolean
  recordingDuration: number
  onRecordClick?: () => void
}

const RecordButton: React.FC<RecordButtonProps> = ({
  className,
  isRecording = false,
  disabled,
  recordingDuration,
  onRecordClick,
}) => {
  const recordingDurationSec = recordingDuration / 1000
  const recordingDurationFormatMin = Math.floor(recordingDurationSec / 60)
  const recordingDurationFormatSec = Math.floor(recordingDurationSec % 60)
  const textRecordingDuration = `${recordingDurationFormatMin}:${recordingDurationFormatSec.toString().padStart(2, '0')}`

  const restRecordingDuration = recordingDurationMaxMs - recordingDuration
  const textRestRecordingDuration = formatRecordingDuration(
    restRecordingDuration,
  )
  const textMaxRecordingDuration = formatRecordingDuration(
    recordingDurationMaxMs,
  )

  return (
    <button
      className={classNames(stylesButton['btn-primary'], className)}
      onClick={onRecordClick}
      data-record={isRecording}
      disabled={disabled}
    >
      <Flex
        justify={isRecording ? 'space-between' : 'center'}
        align="center"
        gap={10}
      >
        <Flex justify="center" align="center" gap={10}>
          <RecordIcon></RecordIcon>
          {isRecording && (
            <span>
              {textRecordingDuration}/{textMaxRecordingDuration}
            </span>
          )}
        </Flex>
        <span>{isRecording ? 'Stop' : 'Tap to Speak'}</span>
      </Flex>
    </button>
  )
}

export default RecordButton
