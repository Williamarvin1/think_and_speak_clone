import {} from 'react'
import styles from './ChatCover.module.scss'
import Image, { StaticImageData } from 'next/image'

export interface ChatCoverProps {
  bgColor?: string
  image: string | StaticImageData
}

const ChatCover = ({ bgColor, image }: ChatCoverProps) => {
  return (
    <div className={styles.chatCover} style={{ backgroundColor: bgColor }}>
      {/* <img src={image} alt="" /> */}
      <Image src={image} alt="" height={232} />
    </div>
  )
}

export default ChatCover
