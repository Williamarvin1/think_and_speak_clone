import React from 'react'
import styles from './index.module.scss'
import { Segmented } from 'antd'
import { moduleSwitchOptions } from '../../constant'

export interface ModuleSwitchProps {
  value: string
  onChange: (value: string) => void
}

const ModuleSwitch: React.FC<ModuleSwitchProps> = (props) => {
  const { value, onChange } = props

  return (
    <div className={styles.root}>
      <Segmented
        options={moduleSwitchOptions}
        value={value}
        onChange={onChange}
      />
    </div>
  )
}

export default ModuleSwitch
