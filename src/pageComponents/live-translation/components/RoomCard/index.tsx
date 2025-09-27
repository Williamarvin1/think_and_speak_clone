import React from 'react'
import { Card } from 'antd'
import { Room } from '../../slice'
import styles from './index.module.scss'
import { parse, format } from 'date-fns'
import { UserOutlined } from '@ant-design/icons'

export interface RoomCardProps {
  room: Room
  onClick: (roomId: string) => void
}

export default function RoomCard({ room, onClick }: RoomCardProps) {
  const handleClick = () => {
    if (room.roomId) {
      onClick(room.roomId)
    }
  }

  const formatDate = (dateString: string) => {
    let dateStringFormatted = dateString
    try {
      dateStringFormatted = format(
        parse(dateString, `yyyy-MM-dd'T'HH:mm:ss.SSSSSSSSS`, new Date()),
        'yyyy-MM-dd HH:mm',
      )
    } catch (error) {
      console.error(error)
    }
    return dateStringFormatted
  }

  const attendantsCount = room.memberUserIds?.length || 0

  return (
    <Card
      hoverable
      className={styles.roomCard}
      onClick={handleClick}
      title={
        <div className={styles.roomHeader}>
          {room.createTime && (
            <div className={styles.roomDate}>{formatDate(room.createTime)}</div>
          )}
          {/* <div className={styles.roomAttendants}>
            <UserOutlined style={{ marginRight: 4 }} />
            {attendantsCount}
          </div> */}
        </div>
      }
    >
      <div className={styles.roomContent}>
        <h3 className={styles.roomName}>{room.roomName}</h3>
      </div>
    </Card>
  )
}
