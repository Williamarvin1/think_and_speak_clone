import {} from 'react'
import styles from './ChatWelcome.module.scss'
import imgConversationExample from '~/assets/images/conversation-example.svg'
import { Flex } from 'antd'
import Image from 'next/image'

export interface ChatWelcomeProps {}

const ChatWelcome = ({}: ChatWelcomeProps) => {
  return (
    <div className={styles.chatWelcomeContainer}>
      <div className={styles.chatWelcome}>
        <Flex align="center" gap={32}>
          <Image width={170} height={96} src={imgConversationExample} alt="" />
          <div className={styles.welcomeText}>
            {`Start conversing with a teacher!`}
          </div>
        </Flex>
      </div>
    </div>
  )
}

export default ChatWelcome
