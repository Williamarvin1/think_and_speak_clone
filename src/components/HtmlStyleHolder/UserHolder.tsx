import styled from 'styled-components'
import styles from './UserHolder.module.scss'
import { ReactNode } from 'react'

interface UserHolderProps {
  content: ReactNode | null
}

const BotHolder: React.FC<UserHolderProps> = ({ content }) => {
  return <div className={styles.UserHolder}>{content}</div>
}

export default BotHolder
