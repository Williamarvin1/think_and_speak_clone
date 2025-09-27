import React from 'react'
import styles from './index.module.scss'
import PageTitle from '../PageTitle'

interface Props {}

export default function PageHeader({}: Props) {
  return (
    <div className={`${styles.pageHeader}`}>
      <div className={`${styles.pageHeaderMain}`}>
        <PageTitle />
      </div>
    </div>
  )
}
