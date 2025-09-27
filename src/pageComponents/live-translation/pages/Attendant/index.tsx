import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Button, Typography, Space, Select, Tag, Tooltip, message } from 'antd'
import { useSelector, useDispatch } from 'react-redux'
import {
  UserOutlined,
  TranslationOutlined,
  CheckCircleOutlined,
  DisconnectOutlined,
  LoadingOutlined,
  ClearOutlined,
  CloseOutlined,
  LeftOutlined,
} from '@ant-design/icons'
import styles from './index.module.scss'
import {
  selectLiveTranslation,
  liveTranslationActions,
  Message,
} from '../../slice'
import AttendantsModal from '../../components/AttendantsModal'
import MessagesBox from '../../components/MessagesBox'
import RoomCard from '../../components/RoomCard'
import {
  translationLanguageDefault,
  translationLanguages,
} from '../../constants'
import { useLatest } from 'react-use'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import {
  useCallGetListRoom,
  useCallGetRoom,
} from '~/api/call/studentPlatform/callRoomApi'
import { format } from 'date-fns'
import useBreakpoints from '~/hooks/useBreakpoints'

const { Text } = Typography

const optionsTranslationLanguages = [
  {
    value: ``,
    label: `Don't show translation`,
  },
  ...Object.values(translationLanguages).map((option) => {
    return {
      value: option.value,
      label: [option.label, option.description ? `(${option.description})` : '']
        .filter((v) => v)
        .join(' '),
    }
  }),
]
export interface AttendantPageProps {
  // props to pass to page
}

export default function AttendantPage(props: AttendantPageProps) {
  const {} = props
  const dispatch = useDispatch()
  const breakPoints = useBreakpoints()
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const reconnectAttemptsRef = useRef(0)
  const maxReconnectAttempts = 3
  const reconnectDelay = 10000 // 10 seconds
  const [isAttendantsModalOpen, setIsAttendantsModalOpen] = useState(false)
  const [titleMargins, setTitleMargins] = useState({ left: 0, right: 0 })
  const [connectionStatus, setConnectionStatus] = useState<
    'disconnected' | 'connecting' | 'connected'
  >('disconnected')

  // Refs for measuring action area widths
  const leftActionsRef = useRef<HTMLDivElement>(null)
  const rightActionsRef = useRef<HTMLDivElement>(null)
  const [selectedLanguage, setSelectedLanguage] = useState<string>(
    translationLanguageDefault,
  )

  const { call: callGetListRoom, isLoading: isLoadingGetListRoom } =
    useCallGetListRoom()
  const { call: callGetRoom, isLoading: isLoadingGetRoom } = useCallGetRoom()

  const isContinuouslyFetchRoomsRef = useRef(false)
  const continuouslyFetchRoomsTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const continuouslyFetchRoomsDelay = 10000 // 10 seconds

  const isContinuouslyFetchRoomInfoRef = useRef(false)
  const continuouslyFetchRoomInfoTimeoutRef = useRef<NodeJS.Timeout | null>(
    null,
  )
  const continuouslyFetchRoomInfoDelay = 10000 // 10 seconds

  const { userInfo, isLoadAppDataDone } = useSelector(selectAppStudentPlatform)
  const userId = userInfo?.id

  // Get state from Redux store
  const {
    roomState,
    messages,
    attendedStudentIds,
    invitedStudentIds,
    rooms,
    selectedRoomId,
  } = useSelector(selectLiveTranslation)

  // Calculate dynamic margins for title
  const calculateTitleMargins = useCallback(() => {
    const leftWidth = leftActionsRef.current?.offsetWidth || 0
    const rightWidth = rightActionsRef.current?.offsetWidth || 0

    setTitleMargins({
      left: leftWidth + 16, // Add some padding
      right: rightWidth + 16, // Add some padding
    })
  }, [])

  // Recalculate margins when room state changes
  useEffect(() => {
    calculateTitleMargins()
  }, [roomState, calculateTitleMargins])

  // Use ResizeObserver to watch action areas for size changes
  useEffect(() => {
    const resizeObserver = new ResizeObserver(() => {
      calculateTitleMargins()
    })

    // Observe both action areas
    if (leftActionsRef.current) {
      resizeObserver.observe(leftActionsRef.current)
    }
    if (rightActionsRef.current) {
      resizeObserver.observe(rightActionsRef.current)
    }

    return () => {
      resizeObserver.disconnect()
    }
  }, [calculateTitleMargins])

  const latestMessages = useLatest(messages)
  const latestSelectedRoomId = useLatest(selectedRoomId)

  // Calculate counts from Redux state
  const attendantsCount = attendedStudentIds.length
  const invitedCount = invitedStudentIds.length

  const latestFetchRooms = useRef<(() => Promise<void>) | null>(null)
  const latestFetchRoomInfo = useRef<(() => Promise<void>) | null>(null)

  const handleExit = () => {
    exitRoom()
  }

  const handleClearMessages = () => {
    dispatch(liveTranslationActions.setMessages([]))
  }

  const handleSelectRoom = async (roomId: string) => {
    const msgKey = Date.now().toString()
    try {
      const reqData = { roomId }
      const result = await callGetRoom(reqData)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode || !data?.roomId) {
        throw new Error(error?.message)
      }
      dispatch(liveTranslationActions.updateRoom(data))
      dispatch(liveTranslationActions.selectRoom(roomId))
    } catch (error: any) {
      console.error('handleSelectRoom err', error)
      message.error({
        // content: error?.message || `Request failed`,
        content: `Room not exist`,
        key: msgKey,
      })
      fetchRooms()
    }
  }

  // WebSocket connection management for attendant with reconnection
  const connectWebSocket = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return // Already connected
    }

    // Clear any existing reconnect timeout
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = null
    }

    const selectedRoomId = latestSelectedRoomId.current
    const wsBaseUrl = process.env.NEXT_PUBLIC_WS_ROOM_URL
    const wsUrl = wsBaseUrl + `?userId=${userId}&roomId=${selectedRoomId}`
    if (!wsBaseUrl) {
      throw new Error('NEXT_PUBLIC_WS_ROOM_URL is not set')
    }
    try {
      const ws = new WebSocket(wsUrl)

      ws.onopen = () => {
        console.log('WebSocket connected for attendant')
        setConnectionStatus('connected')
        reconnectAttemptsRef.current = 0 // Reset reconnect attempts on successful connection

        // // Send initial connection message
        // ws.send(
        //   JSON.stringify({
        //     type: 'attendant_connected',
        //     timestamp: new Date().toISOString(),
        //   }),
        // )
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          console.log('Received live translation data:', data)

          // Handle different message types
          if (data.type === 'chat') {
            const newMessage = JSON.parse(data.msg)
            if (newMessage.roomId !== latestSelectedRoomId.current) {
              console.log(
                `message from other room, roomId: ${newMessage.roomId}`,
              )
              return
            }
            const messages = latestMessages.current
            const message = messages.find(
              (message) => message.id === newMessage.messageId,
            )
            // console.log(
            //   message,
            //   newMessage.messageId,
            //   message ? 'message found update' : 'message not found add',
            // )
            if (message) {
              dispatch(
                liveTranslationActions.updateMessage({
                  id: message.id,
                  message: {
                    originalText: newMessage.content,
                    translationText: newMessage.translation || {},
                    from: 'host', // WebSocket messages are from host
                  },
                }),
              )
            } else {
              dispatch(
                liveTranslationActions.addMessage({
                  id: newMessage.messageId,
                  time: data.ts
                    ? format(new Date(data.ts), `yyyy-MM-dd'T'HH:mm:ss`)
                    : format(new Date(), `yyyy-MM-dd'T'HH:mm:ss`),
                  originalText: newMessage.content,
                  translationText: newMessage.translation || {},
                  from: 'host', // WebSocket messages are from host
                }),
              )
            }
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
        }
      }

      ws.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason)
        setConnectionStatus('disconnected')
        wsRef.current = null
      }

      ws.onerror = (error) => {
        console.error('WebSocket error:', error)
      }

      wsRef.current = ws
    } catch (error) {
      console.error('Failed to connect WebSocket:', error)
      setConnectionStatus('disconnected')
    }
  }, [userId, latestSelectedRoomId, latestMessages, dispatch])

  const disconnectWebSocket = useCallback((reconnect = false) => {
    // Clear any pending reconnect attempts
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = null
    }

    // Reset reconnect attempts counter
    reconnectAttemptsRef.current = 0
    setConnectionStatus('disconnected')

    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
      console.log('WebSocket disconnected')
    }
  }, [])

  // Manual reconnect function that resets attempts and reconnects
  const manualReconnect = useCallback(() => {
    // Reset reconnection attempts counter
    reconnectAttemptsRef.current = 0

    // Clear any existing reconnect timeout
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = null
    }

    // Disconnect current connection if exists
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }

    // Set status to connecting
    setConnectionStatus('connecting')

    // Start fresh connection
    connectWebSocket()
  }, [connectWebSocket])

  const exitRoom = useCallback(() => {
    // Clear session state but preserve room list
    dispatch(liveTranslationActions.clearSessionState())

    // Disconnect WebSocket
    disconnectWebSocket()

    console.log('Attendant exit - session state cleared, room list preserved')

    // Navigate away or show exit confirmation
    // You can add navigation logic here if needed
  }, [dispatch, disconnectWebSocket])

  const startTimerContinuouslyFetchRooms = useCallback(() => {
    if (!isContinuouslyFetchRoomsRef.current) {
      return
    }
    continuouslyFetchRoomsTimeoutRef.current = setTimeout(() => {
      if (typeof latestFetchRooms.current === 'function') {
        latestFetchRooms.current()
      }
    }, continuouslyFetchRoomsDelay)
  }, [latestFetchRooms])

  const stopTimerContinuouslyFetchRooms = useCallback(() => {
    if (continuouslyFetchRoomsTimeoutRef.current) {
      clearTimeout(continuouslyFetchRoomsTimeoutRef.current)
      continuouslyFetchRoomsTimeoutRef.current = null
    }
  }, [])

  const fetchRooms = useCallback(async () => {
    try {
      const result = await callGetListRoom(null)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      dispatch(liveTranslationActions.setRooms(data ?? []))

      if (isContinuouslyFetchRoomsRef.current) {
        latestFetchRooms.current = fetchRooms
        startTimerContinuouslyFetchRooms()
      }
    } catch (err: any) {
      console.log('fetchRooms err', err)
    }
  }, [callGetListRoom, dispatch, startTimerContinuouslyFetchRooms])

  const startTimerContinuouslyFetchRoomInfo = useCallback(() => {
    if (!isContinuouslyFetchRoomInfoRef.current) {
      return
    }
    continuouslyFetchRoomInfoTimeoutRef.current = setTimeout(() => {
      if (typeof latestFetchRoomInfo.current === 'function') {
        latestFetchRoomInfo.current()
      }
    }, continuouslyFetchRoomInfoDelay)
  }, [latestFetchRoomInfo])

  const stopTimerContinuouslyFetchRoomInfo = useCallback(() => {
    if (continuouslyFetchRoomInfoTimeoutRef.current) {
      clearTimeout(continuouslyFetchRoomInfoTimeoutRef.current)
      continuouslyFetchRoomInfoTimeoutRef.current = null
    }
  }, [])

  const fetchRoomInfo = useCallback(async () => {
    if (!selectedRoomId) {
      return
    }
    try {
      const reqData = { roomId: selectedRoomId }
      const result = await callGetRoom(reqData)
      console.log('callGetRoom', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode || !data?.roomId) {
        throw new Error(error?.message)
      }

      if (isContinuouslyFetchRoomInfoRef.current) {
        latestFetchRoomInfo.current = fetchRoomInfo
        startTimerContinuouslyFetchRoomInfo()
      }
    } catch (err: any) {
      console.log('fetchRoomInfo err', err)
      message.info({
        content: `Room closed`,
        // key: msgKey,
      })
      exitRoom()
    }
  }, [
    selectedRoomId,
    callGetRoom,
    startTimerContinuouslyFetchRoomInfo,
    exitRoom,
  ])

  // Connect WebSocket when room is active
  useEffect(() => {
    if (roomState === 'active') {
      connectWebSocket()
    } else {
      disconnectWebSocket()
    }

    // Cleanup on unmount
    return () => {
      disconnectWebSocket()
    }
  }, [roomState, connectWebSocket, disconnectWebSocket])

  // Handle WebSocket reconnection logic
  useEffect(() => {
    if (connectionStatus === 'disconnected' && roomState === 'active') {
      // Only attempt reconnection if room is still active
      if (reconnectAttemptsRef.current < maxReconnectAttempts) {
        reconnectAttemptsRef.current++
        console.log(
          `Attempting reconnection... (${reconnectAttemptsRef.current}/${maxReconnectAttempts})`,
        )

        reconnectTimeoutRef.current = setTimeout(() => {
          connectWebSocket()
        }, reconnectDelay * reconnectAttemptsRef.current)
      } else {
        console.error(
          'Max reconnection attempts reached. Please check your connection.',
        )
      }
    }
  }, [
    connectionStatus,
    roomState,
    connectWebSocket,
    maxReconnectAttempts,
    reconnectDelay,
  ])

  // Handle component unmount for student - clear room list
  useEffect(() => {
    return () => {
      // Clear room list on component unmount
      dispatch(liveTranslationActions.clearState())

      disconnectWebSocket()
      console.log('Attendant component unmounted - room list cleared')
    }
  }, [dispatch, disconnectWebSocket])

  // Fetch rooms
  useEffect(() => {
    if (!isLoadAppDataDone) {
      return
    }
    if (roomState === 'active') {
      return
    }
    isContinuouslyFetchRoomsRef.current = true
    fetchRooms()
  }, [dispatch, isLoadAppDataDone, fetchRooms, roomState])

  // Clean up fetch rooms timer
  useEffect(() => {
    if (roomState === 'active') {
      stopTimerContinuouslyFetchRooms()
      isContinuouslyFetchRoomsRef.current = false
      latestFetchRooms.current = null
    }
  }, [roomState, stopTimerContinuouslyFetchRooms])

  // Clean up fetch rooms timer
  useEffect(() => {
    return () => {
      stopTimerContinuouslyFetchRooms()
      isContinuouslyFetchRoomsRef.current = false
      latestFetchRooms.current = null
    }
  }, [stopTimerContinuouslyFetchRooms])

  // // only for test
  // useEffect(() => {
  //   dispatch(liveTranslationActions.setRoomState('active'))
  //   dispatch(
  //     liveTranslationActions.setMessages([
  //       {
  //         id: Date.now().toString(),
  //         time: new Date().toLocaleTimeString(),
  //         originalText: 'Test message',
  //         translationText: {
  //           [translationLanguages['zh-CN'].value]: '测试消息',
  //           [translationLanguages['zh-HK'].value]: '測試消息',
  //         },
  //         from: 'system',
  //       },
  //       {
  //         id: Date.now().toString(),
  //         time: new Date().toLocaleTimeString(),
  //         originalText: 'Test message 2',
  //         translationText: {
  //           [translationLanguages['zh-CN'].value]: '测试消息 2',
  //           [translationLanguages['zh-HK'].value]: '測試消息 2',
  //         },
  //         from: 'host',
  //       },
  //     ]),
  //   )
  // }, [dispatch])

  // Fetch room info
  useEffect(() => {
    if (!isLoadAppDataDone) {
      return
    }
    if (roomState === 'inactive') {
      return
    }
    isContinuouslyFetchRoomInfoRef.current = true
    fetchRoomInfo()
  }, [dispatch, isLoadAppDataDone, fetchRoomInfo, roomState])

  // Clean up fetch room info timer
  useEffect(() => {
    if (roomState === 'inactive') {
      stopTimerContinuouslyFetchRoomInfo()
      isContinuouslyFetchRoomInfoRef.current = false
      latestFetchRoomInfo.current = null
    }
  }, [roomState, stopTimerContinuouslyFetchRoomInfo])

  // Clean up fetch room info timer
  useEffect(() => {
    return () => {
      stopTimerContinuouslyFetchRoomInfo()
      isContinuouslyFetchRoomInfoRef.current = false
      latestFetchRoomInfo.current = null
    }
  }, [stopTimerContinuouslyFetchRoomInfo])

  return (
    <div className={styles.page}>
      <div className={styles.pageBg}></div>
      <div className={styles.pageContainer}>
        <div className={styles.layout}>
          {/* Header */}
          <div className={styles.header}>
            <div className={styles.headerContent}>
              {/* Left Actions - Absolute positioned */}
              <div ref={leftActionsRef} className={styles.headerLeftActions}>
                {roomState === 'active' && (
                  <Tooltip
                    title={
                      <div className={styles.exitTooltip}>
                        <span>Exit room</span>
                      </div>
                    }
                    placement="bottom"
                  >
                    <Button
                      type="text"
                      shape="circle"
                      icon={<LeftOutlined />}
                      onClick={handleExit}
                      className={styles.exitButton}
                      aria-label="Exit room"
                    ></Button>
                  </Tooltip>
                )}
              </div>

              {/* Center Title - Dynamic margins */}
              <div
                className={styles.titleContainer}
                style={{
                  marginLeft: titleMargins.left,
                  marginRight: titleMargins.right,
                }}
              >
                <Tooltip
                  title={
                    roomState === 'active' && (
                      <div className={styles.connectionTooltip}>
                        <span>
                          {connectionStatus === 'connected' && 'Attending'}
                          {connectionStatus === 'connecting' && 'Connecting'}
                          {connectionStatus === 'disconnected' &&
                            'Disconnected'}
                        </span>
                      </div>
                    )
                  }
                  placement="bottom"
                >
                  <Text className={styles.title}>
                    {selectedRoomId && roomState === 'active'
                      ? rooms.find((room) => room.roomId === selectedRoomId)
                          ?.roomName || 'Live Translation'
                      : 'Live Translation'}
                    {roomState === 'active' && (
                      <span
                        className={`${styles.connectionDot} ${
                          connectionStatus === 'connected'
                            ? styles.connectedDot
                            : connectionStatus === 'connecting'
                              ? styles.connectingDot
                              : styles.disconnectedDot
                        }`}
                      ></span>
                    )}
                  </Text>
                </Tooltip>
              </div>

              {/* Right Actions - Absolute positioned */}
              <div ref={rightActionsRef} className={styles.headerRightActions}>
                {/* Empty for now, but can be populated with other actions */}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className={styles.main}>
            {roomState === 'inactive' ? (
              <div className={styles.inactiveContent}>
                {rooms.length > 0 ? (
                  <div className={styles.roomSelection}>
                    <div className={styles.roomGrid}>
                      {rooms.map((room) => (
                        <RoomCard
                          key={room.roomId}
                          room={room}
                          onClick={handleSelectRoom}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  <Text className={styles.waitingText}>
                    Waiting for the host to create a room...
                  </Text>
                )}
              </div>
            ) : (
              <div className={styles.activeContent}>
                {messages.length === 0 && (
                  <div className={styles.placeholderText}>
                    Host is not saying anything yet
                  </div>
                )}
                <MessagesBox
                  isHost={false}
                  selectedTranslationLanguage={selectedLanguage}
                />
              </div>
            )}
            <LoadingOverlay
              isLoading={
                roomState === 'inactive' &&
                // isLoadingGetListRoom ||
                isLoadingGetRoom
              }
            />
            <LoadingOverlay
              isLoading={
                roomState === 'active' && connectionStatus === 'connecting'
              }
              content={<div>Connecting...</div>}
            />
          </div>

          {/* Footer - Only show when room is active */}
          {roomState === 'active' && (
            <div className={styles.footer}>
              <div className={styles.footerLeft}>
                <Space align="center">
                  {!breakPoints.isMobile && (
                    <Text className={styles.languageLabel}>
                      Translation Language:
                    </Text>
                  )}
                  <Select
                    value={selectedLanguage}
                    onChange={setSelectedLanguage}
                    className={styles.languageSelector}
                    size="small"
                  >
                    {optionsTranslationLanguages.map((language) => (
                      <Select.Option
                        key={language.value}
                        value={language.value}
                      >
                        {language.label}
                      </Select.Option>
                    ))}
                  </Select>
                </Space>
              </div>
              <div className={styles.footerRight}>
                <Tooltip
                  title={
                    <div className={styles.clearMessagesTooltip}>
                      <span>Clear messages</span>
                    </div>
                  }
                  placement="top"
                >
                  <Button
                    type="text"
                    shape="circle"
                    icon={<ClearOutlined />}
                    onClick={handleClearMessages}
                    className={styles.clearMessagesButton}
                    aria-label="Clear messages"
                  ></Button>
                </Tooltip>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Attendants Modal */}
      <AttendantsModal
        isOpen={isAttendantsModalOpen}
        onClose={() => setIsAttendantsModalOpen(false)}
        isHost={false}
      />
    </div>
  )
}
