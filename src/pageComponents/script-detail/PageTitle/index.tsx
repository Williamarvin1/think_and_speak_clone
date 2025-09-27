import React from 'react'
import styles from './index.module.scss'
import { useSelector } from 'react-redux'
import { selectScripts, scriptsAction } from '~/redux/scripts/slice'

interface Props {}

export default function PageTitle({}: Props) {
  const { scriptDetailInfo } = useSelector(selectScripts)

  return (
    <div className={`${styles.pageTitle}`}>
      <div className={styles.textTitle}>{scriptDetailInfo?.name}</div>
    </div>
  )
}
