import React, { useRef, useEffect, useCallback, useState } from 'react'
import {
  Button,
  Switch,
  Typography,
  Space,
  message,
  Tag,
  Tooltip,
  TreeProps,
  TreeDataNode,
} from 'antd'
import { useSelector, useDispatch } from 'react-redux'
import {
  PlayCircleOutlined,
  UserOutlined,
  CloseOutlined,
  CheckCircleOutlined,
  LoadingOutlined,
  DisconnectOutlined,
  ClearOutlined,
  LeftOutlined,
} from '@ant-design/icons'
import * as SpeechSDK from 'microsoft-cognitiveservices-speech-sdk'
import styles from './index.module.scss'
import {
  selectLiveTranslation,
  liveTranslationActions,
  Message,
  SchoolGroup,
  Attendant,
} from '../../slice'
import AttendantsModal from '../../components/AttendantsModal'
import MessagesBox from '../../components/MessagesBox'
import RoomCard from '../../components/RoomCard'
import CreateRoomModal from '../../components/CreateRoomModal'
import { originalLanguage, translationLanguages } from '../../constants'
import {
  getTokenResponse,
  getTokenResponseDataDecrypted,
  useCallGetToken,
} from '~/api/call/studentPlatform/callAzureApi'
import { useLatest } from 'react-use'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import {
  useCallDeleteRoom,
  useCallAddRoomMembers,
  useCallGetListRoom,
  useCallGetRoom,
  useCallGetListMembersInRoom,
} from '~/api/call/studentPlatform/callRoomApi'
import {
  GetListUserSimpleRequest,
  useCallGetListUserSimple,
} from '~/api/call/studentPlatform/callUserApi'
import { SortOrder } from '~/api/call/type'
import { Role } from '~/constant/user'
import { format } from 'date-fns'
import {
  isAccountAdmin,
  isAccountTeacher,
  isAccountSchool,
  isAccountStudent,
} from '~/pageComponents/user/utils'
import useBreakpoints from '~/hooks/useBreakpoints'
import {
  decryptFromServer,
  genKeyPair,
  uint8ArrayToString,
} from '~/utils/encryption'
import { useRollbar } from '@rollbar/react'

const { Text } = Typography

const anonymousSchoolKey = 'Unassigned School'

// Speech recognition types and constants
type LanguageCode = string

interface TranscriptLine {
  id: string
  isFinal: boolean
  original: string
  translations: Record<LanguageCode, string>
}

const DEFAULT_RECO_LANG: LanguageCode = originalLanguage ?? 'en-US'
const DEFAULT_TARGETS: LanguageCode[] = Object.values(translationLanguages).map(
  (language) => language.value,
)

function uid() {
  return Math.random().toString(36).slice(2)
}

export interface HostPageProps {
  // props to pass to page
}

export default function HostPage(props: HostPageProps) {
  const {} = props
  const rollbar = useRollbar()
  const dispatch = useDispatch()
  const breakpoints = useBreakpoints()
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const reconnectAttemptsRef = useRef(0)
  const maxReconnectAttempts = 3
  const reconnectDelay = 10000 // 10 seconds

  const { call: callGetToken, isLoading: isLoadingGetToken } = useCallGetToken()
  const { call: callDeleteRoom, isLoading: isLoadingDeleteRoom } =
    useCallDeleteRoom()
  const { call: callAddRoomMembers, isLoading: isLoadingAddRoomMembers } =
    useCallAddRoomMembers()
  const { call: callGetListRoom, isLoading: isLoadingGetListRoom } =
    useCallGetListRoom()
  const { call: callGetListUser, isLoading: isLoadingGetListUser } =
    useCallGetListUserSimple()
  const { call: callGetRoom, isLoading: isLoadingGetRoom } = useCallGetRoom()
  const {
    call: callGetListMembersInRoom,
    isLoading: isLoadingGetListMembersInRoom,
  } = useCallGetListMembersInRoom()

  const [tokenData, setTokenData] =
    useState<getTokenResponseDataDecrypted | null>(null)

  const isContinuouslyFetchRoomsRef = useRef(false)
  const continuouslyFetchRoomsTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const continuouslyFetchRoomsDelay = 10000 // 10 seconds

  const isContinuouslyFetchAttendantsRef = useRef(false)
  const continuouslyFetchAttendantsTimeoutRef = useRef<NodeJS.Timeout | null>(
    null,
  )
  const continuouslyFetchAttendantsDelay = 10000 // 10 seconds

  const { userInfoFull: userInfo, isLoadAppDataDone } = useSelector(
    selectAppStudentPlatform,
  )
  const userId = userInfo?.id

  // Get state from Redux store
  const {
    roomState,
    schoolGroups,
    attendedStudentIds,
    invitedStudentIds,
    isLiveTranslationOn,
    messages,
    rooms,
    selectedRoomId,
  } = useSelector(selectLiveTranslation)

  // Local state for UI
  const [isAttendantsPopupOpen, setIsAttendantsPopupOpen] =
    React.useState(false)
  const [isCreateRoomModalOpen, setIsCreateRoomModalOpen] = useState(false)
  const [titleMargins, setTitleMargins] = useState({ left: 0, right: 0 })

  // Refs for measuring action area widths
  const leftActionsRef = useRef<HTMLDivElement>(null)
  const rightActionsRef = useRef<HTMLDivElement>(null)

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

  const [connectionStatus, setConnectionStatus] = useState<
    'disconnected' | 'connecting' | 'connected'
  >('disconnected')
  const [initialMessagesAdded, setInitialMessagesAdded] = useState(false)

  // Speech recognition state
  const [recognizing, setRecognizing] = useState(false)
  const [recoLang, setRecoLang] = useState<LanguageCode>(DEFAULT_RECO_LANG)
  const [targets, setTargets] = useState<LanguageCode[]>(DEFAULT_TARGETS)
  const [partial, setPartial] = useState<TranscriptLine | null>(null)
  const [lines, setLines] = useState<TranscriptLine[]>([])
  const recognizerRef = useRef<SpeechSDK.TranslationRecognizer | null>(null)

  const latestTokenData = useLatest(tokenData)
  const latestIsRecognizing = useLatest(recognizing)
  const latestMessages = useLatest(messages)
  const latestSelectedRoomId = useLatest(selectedRoomId)
  const latestFetchRooms = useRef<(() => Promise<void>) | null>(null)
  const latestFetchAttendants = useRef<(() => Promise<void>) | null>(null)

  // Calculate counts from Redux state
  const attendantsCount = attendedStudentIds.length
  const invitedCount = invitedStudentIds.length

  // WebSocket connection management with reconnection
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
        console.log('WebSocket connected for live translation')
        setConnectionStatus('connected')
        reconnectAttemptsRef.current = 0 // Reset reconnect attempts on successful connection

        // // Send initial connection message
        // ws.send(
        //   JSON.stringify({
        //     type: 'host_connected',
        //     timestamp: new Date().toISOString(),
        //   }),
        // )
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          console.log('Received live translation data:', data)

          // // Handle different message types
          // if (data.type === 'translation') {
          //   const message: Message = {
          //     id: data.id,
          //     time: new Date().toLocaleTimeString(),
          //     originalText: data.originalText,
          //     translationText: data.translations || {},
          //     from: 'host', // WebSocket messages are from host
          //   }
          //   dispatch(liveTranslationActions.addMessage(message))
          // }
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
        setConnectionStatus('disconnected')
      }

      wsRef.current = ws
    } catch (error) {
      console.error('Failed to connect WebSocket:', error)
      setConnectionStatus('disconnected')
    }
  }, [userId, latestSelectedRoomId])

  const disconnectWebSocket = useCallback(() => {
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

  // Speech recognition functions
  const fetchSpeechToken = useCallback(async () => {
    const msgKey = Date.now().toString()
    try {
      const { publicKeyPem, keyId, privateKey } = await genKeyPair()
      const reqData = { keyId: publicKeyPem }
      const result = await callGetToken(reqData)
      console.log('callGetToken', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode || !data) {
        throw new Error(error?.message)
      }
      const decryptedData = await decryptFromServer(privateKey, data.result)
      const accessToken = uint8ArrayToString(decryptedData)
      console.log('decryptedData', decryptedData, accessToken)
      return {
        accessToken,
        region: data.region,
      }
    } catch (error: any) {
      console.error('fetchSpeechToken err', error)
      message.error({
        content: error?.message || `Request failed`,
        key: msgKey,
      })
    }
  }, [callGetToken])

  const stopSpeechRecognition = useCallback(() => {
    setRecognizing(false)
    if (recognizerRef.current) {
      recognizerRef.current.stopContinuousRecognitionAsync(() => {
        console.log('Speech recognition stopContinuousRecognitionAsync')
        recognizerRef.current?.close()
        recognizerRef.current = null
      })
    }
    dispatch(liveTranslationActions.setLiveTranslationOn(false))
  }, [dispatch])

  const startSpeechRecognition = useCallback(async () => {
    const recognizing = latestIsRecognizing.current
    if (recognizing) {
      return
    }
    // setPartial(null)
    // setLines([])

    try {
      let dataSpeechToken = latestTokenData.current
      if (!dataSpeechToken) {
        dataSpeechToken = (await fetchSpeechToken()) ?? null
        setTokenData(dataSpeechToken)
      }

      const { accessToken, region } =
        dataSpeechToken as unknown as getTokenResponseDataDecrypted
      const config = SpeechSDK.SpeechTranslationConfig.fromAuthorizationToken(
        accessToken,
        region,
      )
      config.speechRecognitionLanguage = recoLang
      // Add target languages for translation output
      targets.forEach((t) => config.addTargetLanguage(t))
      // Enable punctuation etc. (optional)
      config.setProperty(
        SpeechSDK.PropertyId.SpeechServiceResponse_PostProcessingOption,
        'TrueText',
      )

      const audio = SpeechSDK.AudioConfig.fromDefaultMicrophoneInput()
      const recognizer = new SpeechSDK.TranslationRecognizer(config, audio)
      recognizerRef.current = recognizer

      // Partial (intermediate) results
      recognizer.recognizing = (_s, e) => {
        console.log(
          'Speech recognition recognizing',
          e,
          e?.result?.translations,
        )
        const intermediate = e.result?.text ?? ''
        const map: Record<LanguageCode, string> = {}
        const translations = Object.fromEntries(
          // @ts-ignore
          e?.result?.translations?.privMap?.privKeys?.map(
            (key: string, index: number) => {
              return [
                key,
                // @ts-ignore
                e?.result?.translations?.privMap?.privValues?.[index],
              ]
            },
          ) ?? [],
        )
        Object.values(translationLanguages).forEach((language) => {
          map[language.value] = translations[language.value] ?? ''
        })
        // setPartial({
        //   id: '__partial__',
        //   isFinal: false,
        //   original: intermediate,
        //   translations: map,
        // })

        const messages = latestMessages.current
        const recognizingMessageIndex = messages.findLastIndex(
          (message) => message.recognizing,
        )
        const recognizingMessage = messages[recognizingMessageIndex]
        const newMessage = recognizingMessage
          ? {
              ...recognizingMessage,
              originalText: intermediate,
              translationText: map,
              recognizing: true,
            }
          : {
              id: Date.now().toString(),
              time: format(new Date(), `yyyy-MM-dd'T'HH:mm:ss`),
              originalText: intermediate,
              translationText: map,
              from: 'host',
              recognizing: true,
            }
        if (recognizingMessage) {
          dispatch(
            liveTranslationActions.updateMessage({
              id: recognizingMessage.id,
              message: newMessage as Message,
            }),
          )
        } else {
          dispatch(liveTranslationActions.addMessage(newMessage as Message))
        }

        if (
          wsRef.current?.readyState === WebSocket.OPEN &&
          latestIsRecognizing.current
        ) {
          wsRef.current.send(
            JSON.stringify({
              type: 'Chat',
              roomId: selectedRoomId,
              senderId: userId,
              senderName: null,
              messageId: newMessage.id,
              content: intermediate,
              translation: map,
            }),
          )
        }
      }

      // Final results
      recognizer.recognized = (_s, e) => {
        console.log('Speech recognition recognized', e, e?.result?.translations)
        if (
          e?.result?.reason === SpeechSDK.ResultReason.TranslatedSpeech ||
          e?.result?.reason === SpeechSDK.ResultReason.RecognizedSpeech
        ) {
          const original = e?.result?.text ?? ''
          const map: Record<LanguageCode, string> = {}
          const translations = Object.fromEntries(
            // @ts-ignore
            e?.result?.translations?.privMap?.privKeys?.map(
              (key: string, index: number) => {
                return [
                  key,
                  // @ts-ignore
                  e?.result?.translations?.privMap?.privValues?.[index],
                ]
              },
            ) ?? [],
          )
          Object.values(translationLanguages).forEach((language) => {
            map[language.value] = translations[language.value] ?? ''
          })
          // setLines((prev) => [
          //   ...prev,
          //   { id: uid(), isFinal: true, original, translations: map },
          // ])
          // setPartial(null)

          if (!original) {
            return
          }

          const messages = latestMessages.current
          const recognizingMessageIndex = messages.findLastIndex(
            (message) => message.recognizing,
          )
          const recognizingMessage = messages[recognizingMessageIndex]
          const newMessage = recognizingMessage
            ? {
                ...recognizingMessage,
                originalText: original,
                translationText: map,
                recognizing: false,
              }
            : {
                id: Date.now().toString(),
                time: format(new Date(), `yyyy-MM-dd'T'HH:mm:ss`),
                originalText: original,
                translationText: map,
                from: 'host',
                recognizing: false,
              }
          if (recognizingMessage) {
            dispatch(
              liveTranslationActions.updateMessage({
                id: recognizingMessage.id,
                message: newMessage as Message,
              }),
            )
          } else {
            dispatch(liveTranslationActions.addMessage(newMessage as Message))
          }

          // Send to WebSocket if connected and live translation is on
          if (
            wsRef.current?.readyState === WebSocket.OPEN &&
            latestIsRecognizing.current
          ) {
            wsRef.current.send(
              JSON.stringify({
                type: 'Chat',
                roomId: selectedRoomId,
                senderId: userId,
                senderName: null,
                messageId: newMessage.id,
                content: original,
                translation: map,
              }),
            )
          }
        }
      }

      recognizer.canceled = (_s, e) => {
        console.warn('Speech recognition canceled', e.errorDetails)
        stopSpeechRecognition()
      }

      recognizer.sessionStopped = () => {
        console.log('Speech recognition sessionStopped')
        stopSpeechRecognition()
      }

      recognizer.startContinuousRecognitionAsync(
        () => {
          console.log('Speech recognition startContinuousRecognitionAsync')
          setRecognizing(true)
        },
        (err) => {
          console.error('Speech recognition error:', err)
          stopSpeechRecognition()
        },
      )
    } catch (error: any) {
      console.error('Failed to start speech recognition:', error)
      message.error({
        content: `Failed to start speech recognition`,
      })
      rollbar.error(error)
    }
  }, [
    latestIsRecognizing,
    latestTokenData,
    recoLang,
    targets,
    fetchSpeechToken,
    latestMessages,
    dispatch,
    selectedRoomId,
    userId,
    stopSpeechRecognition,
    rollbar,
  ])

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
      console.log('callGetListRoom', null, result)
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

  const startTimerContinuouslyFetchAttendants = useCallback(() => {
    if (!isContinuouslyFetchAttendantsRef.current) {
      return
    }
    continuouslyFetchAttendantsTimeoutRef.current = setTimeout(() => {
      if (typeof latestFetchAttendants.current === 'function') {
        latestFetchAttendants.current()
      }
    }, continuouslyFetchAttendantsDelay)
  }, [latestFetchAttendants])

  const stopTimerContinuouslyFetchAttendants = useCallback(() => {
    if (continuouslyFetchAttendantsTimeoutRef.current) {
      clearTimeout(continuouslyFetchAttendantsTimeoutRef.current)
      continuouslyFetchAttendantsTimeoutRef.current = null
    }
  }, [])

  const fetchAttendants = useCallback(async () => {
    const selectedRoomId = latestSelectedRoomId.current
    if (!selectedRoomId) {
      return
    }
    try {
      const reqData = { roomId: selectedRoomId }
      const result = await callGetListMembersInRoom(reqData)
      console.log('callGetListMembersInRoom', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      dispatch(
        liveTranslationActions.addToInvitedStudents(
          data
            ?.filter((v: any) => v.id !== userId)
            ?.map((v: any) => v.id?.toString()) ?? [],
        ),
      )
      // TODO:

      if (isContinuouslyFetchAttendantsRef.current) {
        latestFetchAttendants.current = fetchAttendants
        startTimerContinuouslyFetchAttendants()
      }
    } catch (err: any) {
      console.log('fetchAttendants err', err)
    }
  }, [
    callGetListMembersInRoom,
    startTimerContinuouslyFetchAttendants,
    latestSelectedRoomId,
    dispatch,
    userId,
  ])

  // Handle WebSocket connection based on room state
  useEffect(() => {
    if (roomState === 'active') {
      connectWebSocket()
    } else {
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

  // Add initial messages when room becomes active (only once per room session)
  useEffect(() => {
    if (
      roomState === 'active' &&
      connectionStatus === 'connected' &&
      !initialMessagesAdded
    ) {
      const initialMessages: Message[] = [
        {
          id: Date.now().toString(),
          time: format(new Date(), `yyyy-MM-dd'T'HH:mm:ss`),
          originalText:
            'Room started! Welcome to the live translation session.',
          translationText: {
            'zh-CN': '房间已启动！欢迎来到实时翻译会话。',
            'zh-HK': '房間已啟動！歡迎來到實時翻譯會話。',
          },
          from: 'system',
        },
        {
          id: (Date.now() + 1).toString(),
          time: format(new Date(), `yyyy-MM-dd'T'HH:mm:ss`),
          originalText: 'Now you can invite students to join the session.',
          translationText: {
            'zh-CN': '现在可以邀请学生加入会话。',
            'zh-HK': '現在可以邀請學生加入會話。',
          },
          from: 'system',
        },
      ]
      dispatch(liveTranslationActions.setMessages(initialMessages))
      setInitialMessagesAdded(true)
    }
  }, [roomState, connectionStatus, initialMessagesAdded, dispatch])

  // Reset initial messages flag when room becomes inactive
  useEffect(() => {
    if (roomState === 'inactive') {
      setInitialMessagesAdded(false)
    }
  }, [roomState])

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

  // Fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      // if (!dataId) return
      const msgKey = Date.now().toString()
      try {
        const reqData: GetListUserSimpleRequest = {
          pageNum: 1,
          pageSize: 10000,
          sort: {
            sortField: 'id',
            sortOrder: SortOrder.DESC,
          },
          role: Role.Common,
        }
        const result = await callGetListUser(reqData)
        console.log('callGetListUser', reqData, result)
        const { data, statusCode, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }

        const isAccountAdminUser = userInfo?.roles?.some((role) =>
          isAccountAdmin({
            role: role,
          }),
        )
        const isAccountTeacherUser = userInfo?.roles?.some((role) =>
          isAccountTeacher({
            role: role,
          }),
        )
        const isAccountSchoolUser = userInfo?.roles?.some((role) =>
          isAccountSchool({
            role: role,
          }),
        )

        const treeData: SchoolGroup[] = []
        const anonymousSchoolNode: SchoolGroup = {
          schoolId: anonymousSchoolKey,
          schoolName: 'Unassigned School',
          students: [],
        }
        if (isAccountAdminUser || isAccountTeacherUser || isAccountSchoolUser) {
          data.records?.forEach((user) => {
            const isUserStudent = isAccountStudent({ role: user.role })
            if (!isUserStudent) {
              return
            }
            // if (isAccountSchoolUser && user.schoolId !== userInfo?.schoolId) {
            //   return
            // }
            // if (
            //   isAccountTeacherUser &&
            //   (user.schoolId !== userInfo?.schoolId ||
            //     user.schoolClassId !== userInfo?.schoolClassId)
            // ) {
            //   return
            // }
            if (isAccountTeacherUser && user.schoolId !== userInfo?.schoolId) {
              return
            }
            const userNode: Attendant = {
              // id: `${
              //   'number' === typeof user.schoolId
              //     ? user.schoolId
              //     : anonymousSchoolNode.schoolId
              // }-${user.id}`,
              id: user.id?.toString(),
              name: [
                [user.firstName, user.lastName].filter((v) => v).join(' '),
                `${user.email || user.refEmail ? `(${user.email || user.refEmail})` : ''}`,
              ].join(' '),
            }
            const schoolIndex = treeData.findIndex(
              (v) => v.schoolId == user.schoolId,
            )
            if (schoolIndex === -1) {
              if (user.schoolId) {
                treeData.push({
                  schoolId: user.schoolId.toString(),
                  schoolName: user.schoolName,
                  students: [userNode],
                })
              } else {
                anonymousSchoolNode.students?.push(userNode)
              }
            } else {
              treeData[schoolIndex].students?.push(userNode)
            }
          })
        }
        if ((anonymousSchoolNode.students?.length as number) > 0) {
          treeData.push(anonymousSchoolNode)
        }
        // treeData.forEach((v) => {
        //   v.title = `${v.title} (${v.children?.length || 0})`
        // })
        console.log('fetchUsers', data?.records, treeData)

        dispatch(liveTranslationActions.setSchoolGroups(treeData))
      } catch (error: any) {
        console.log('fetchUsers err', error)
        message.error({
          content: error.message || 'Request failed',
          key: msgKey,
        })
      }
    }

    if (!isLoadAppDataDone) {
      return
    }
    fetchUsers()
  }, [isLoadAppDataDone, callGetListUser, dispatch, userInfo])

  // Handle component unmount for teacher - clear store state
  useEffect(() => {
    return () => {
      // Clear store state when teacher component unmounts
      dispatch(liveTranslationActions.clearState())

      disconnectWebSocket()
      stopSpeechRecognition()
      console.log('Teacher component unmounting - store state cleared')
    }
  }, [dispatch, disconnectWebSocket, stopSpeechRecognition])

  // Handle speech recognition based on live translation toggle
  useEffect(() => {
    if (isLiveTranslationOn && roomState === 'active') {
      startSpeechRecognition()
    } else {
      stopSpeechRecognition()
    }
  }, [
    isLiveTranslationOn,
    roomState,
    startSpeechRecognition,
    stopSpeechRecognition,
  ])

  useEffect(() => {
    if (isLoadAppDataDone && roomState === 'active') {
      dispatch(liveTranslationActions.setLiveTranslationOn(true))
    }
  }, [isLoadAppDataDone, roomState, dispatch])

  // Fetch rooms
  useEffect(() => {
    if (isLoadAppDataDone || roomState === 'inactive') {
      isContinuouslyFetchRoomsRef.current = true
      fetchRooms()
    }
  }, [isLoadAppDataDone, fetchRooms, roomState])

  // Fetch attendants
  useEffect(() => {
    if (roomState === 'active' && selectedRoomId) {
      // isContinuouslyFetchAttendantsRef.current = true
      fetchAttendants()
    }
  }, [roomState, selectedRoomId, fetchAttendants])

  // // Clean up fetch attendants timer
  // useEffect(() => {
  //   if (roomState === 'inactive') {
  //     stopTimerContinuouslyFetchAttendants()
  //     isContinuouslyFetchAttendantsRef.current = false
  //     latestFetchAttendants.current = null
  //   }
  // }, [roomState, stopTimerContinuouslyFetchAttendants])

  // // Clean up fetch attendants timer
  // useEffect(() => {
  //   return () => {
  //     stopTimerContinuouslyFetchAttendants()
  //     isContinuouslyFetchAttendantsRef.current = false
  //     latestFetchAttendants.current = null
  //   }
  // }, [stopTimerContinuouslyFetchAttendants])

  const handleStartRoom = () => {
    setIsCreateRoomModalOpen(true)
  }

  const handleCreateRoomAfterOk = (
    roomId: string,
    roomName: string,
    studentIds: string[],
  ) => {
    // Add the new room to the rooms list
    dispatch(liveTranslationActions.setRooms([...rooms, { roomId, roomName }]))
    // Select the newly created room
    dispatch(liveTranslationActions.selectRoom(roomId))
    // Add the students to the room
    dispatch(liveTranslationActions.addToInvitedStudents(studentIds))
    // Set room state to active
    dispatch(liveTranslationActions.setRoomState('active'))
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

  const handleToggleLiveTranslation = () => {
    dispatch(liveTranslationActions.setLiveTranslationOn(!isLiveTranslationOn))
  }

  const addMessage = (message: Message) => {
    dispatch(liveTranslationActions.addMessage(message))
  }

  // Create sticky messages for speech recognition
  const stickyMessages = !!recognizing
    ? [
        {
          id: 'speech-recognition',
          originalText: 'Waiting for speech recognition...',
          translationText: {},
          from: 'system' as const,
          position: 'bottom' as const,
        },
      ]
    : []

  const handleExit = () => {
    // Clear session state but preserve room list
    dispatch(liveTranslationActions.clearSessionState())

    // Disconnect WebSocket
    disconnectWebSocket()

    console.log('Teacher exit - session state cleared, room list preserved')

    // Navigate away or show exit confirmation
    // You can add navigation logic here if needed
  }

  const handleClearMessages = () => {
    // Clear only messages, keep other state
    dispatch(liveTranslationActions.setMessages([]))
    console.log('Messages cleared')
  }

  const handleEnd = async () => {
    const msgKey = Date.now().toString()
    if (!selectedRoomId) {
      return
    }
    try {
      const reqData = { roomId: selectedRoomId }
      const result = await callDeleteRoom(reqData)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      handleExit()
    } catch (error: any) {
      console.error('handleEnd err', error)
      message.error({
        content: error?.message || `Request failed`,
        key: msgKey,
      })
    }
  }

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
                          {connectionStatus === 'connected' && 'Hosting'}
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
                {roomState === 'active' && (
                  <Tooltip
                    title={
                      <div className={styles.endRoomTooltip}>
                        <span>Close room</span>
                      </div>
                    }
                    placement="bottom"
                  >
                    <Button
                      type="text"
                      shape="circle"
                      icon={<CloseOutlined />}
                      onClick={handleEnd}
                      className={styles.endRoomButton}
                      aria-label="Close room"
                    ></Button>
                  </Tooltip>
                )}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className={styles.main}>
            {roomState === 'inactive' ? (
              <div className={styles.inactiveContent}>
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
                  <Button
                    type="primary"
                    shape="round"
                    size="large"
                    onClick={handleStartRoom}
                    className={styles.startButton}
                  >
                    Create Room
                  </Button>
                </div>
              </div>
            ) : (
              <div className={styles.activeContent}>
                <MessagesBox isHost={true} stickyMessages={stickyMessages} />
              </div>
            )}
            <LoadingOverlay
              isLoading={
                isLoadingGetToken ||
                isLoadingGetListUser ||
                isLoadingDeleteRoom ||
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
                <Button
                  type="default"
                  shape="round"
                  size={breakpoints.isMobile ? 'small' : 'middle'}
                  icon={<UserOutlined />}
                  onClick={() => setIsAttendantsPopupOpen(true)}
                  className={styles.attendantsButton}
                >
                  {/* {breakpoints.isMobile
                    ? `${attendantsCount}`
                    : `Attendants (${attendantsCount})`} */}
                </Button>
              </div>
              <div className={styles.footerCenter}>
                <Space align="center" size="middle">
                  <Switch
                    checked={isLiveTranslationOn}
                    onChange={handleToggleLiveTranslation}
                    className={styles.liveTranslationSwitch}
                    checkedChildren={`Live Translation On`}
                    unCheckedChildren={`Live Translation Off`}
                  />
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
        isOpen={isAttendantsPopupOpen}
        onClose={() => setIsAttendantsPopupOpen(false)}
        isHost={true}
      />

      {/* Create Room Modal */}
      <CreateRoomModal
        isOpen={isCreateRoomModalOpen}
        onClose={() => setIsCreateRoomModalOpen(false)}
        onAfterOk={handleCreateRoomAfterOk}
      />
    </div>
  )
}
