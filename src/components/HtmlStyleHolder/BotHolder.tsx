import styled from 'styled-components'
import styles from './BotHolder.module.scss'
import { ReactNode } from 'react'

interface BotHolderProps {
  content: ReactNode
}

const BotHolder: React.FC<BotHolderProps> = ({ content }) => {
  return <div className={styles.BotHolder}>{content}</div>
}

export default BotHolder
