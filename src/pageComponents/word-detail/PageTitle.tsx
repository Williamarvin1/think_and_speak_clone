import React from 'react'
import styles from './PageTitle.module.scss'
import { useSelector } from 'react-redux'
import { selectWords } from '~/redux/words/slice'
import { capitalize } from 'lodash'

interface Props {}

export default function PageTitle({}: Props) {
  const { wordDetailInfo } = useSelector(selectWords)

  return (
    <div className={`${styles.pageTitle}`}>
      <div className={styles.textWord}>
        {capitalize(wordDetailInfo?.vocabulary)}
      </div>
      <div className={styles.textType}>
        {capitalize(wordDetailInfo?.partOfSpeech)}
      </div>
    </div>
  )
}
