import React from 'react'
import styles from './index.module.scss'
import classNames from 'classnames'

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  [k: string]: any
  className?: string
  type?: 'primary' | 'default'
  icon?: React.ReactNode
  children?: React.ReactNode
}

const Button = (props: ButtonProps) => {
  const { type = 'default', className, children, icon, ...restProps } = props

  const styleBtn = classNames(styles.btn, className, {
    [styles['btn-primary']]: type === 'primary',
  })

  return (
    <button className={styleBtn} {...restProps}>
      {icon ? (
        <div className={styles.layoutWithIcon}>
          {children}
          <span className={styles.icon}>{icon}</span>
        </div>
      ) : (
        children
      )}
    </button>
  )
}

export default Button
