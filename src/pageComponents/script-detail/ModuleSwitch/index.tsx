import React from 'react'
import styles from './index.module.scss'
import { Segmented } from 'antd'
import classNames from 'classnames'

export interface ModuleSwitchProps {
  className?: string
  value: string
  options: { label: string; value: string }[]
  onChange: (value: string) => void
}

const ModuleSwitch: React.FC<ModuleSwitchProps> = (props) => {
  const { value, options, onChange, className } = props

  return (
    <div className={classNames(styles.root, className)}>
      <Segmented options={options} value={value} onChange={onChange} />
    </div>
  )
}

export default ModuleSwitch
