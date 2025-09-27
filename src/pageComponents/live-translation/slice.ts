import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import { ApiResponseGetListRoomItem } from '~/api/call/studentPlatform/callRoomApi'
import { AppState, AppThunk } from '~/redux/store'

export interface Attendant {
  [key: string]: any
  id?: string
  name?: string
}

export interface SchoolGroup {
  [key: string]: any
  schoolId?: string
  schoolName?: string
  // classes: ClassGroup[]
  students?: Attendant[]
}

export interface ClassGroup {
  [key: string]: any
  classId?: string
  className?: string
  students?: Attendant[]
}

export interface Message {
  [key: string]: any
  id: string
  time: string
  originalText: string
  translationText: Record<string, string> // Dictionary of language -> translation
  from: 'system' | 'host' // Message source
  recognizing?: boolean
}

export type Room = ApiResponseGetListRoomItem & {}

export interface LiveTranslationState {
  roomState: 'inactive' | 'active'
  messages: Message[]
  schoolGroups: SchoolGroup[]
  attendedStudentIds: string[]
  invitedStudentIds: string[]
  isLiveTranslationOn: boolean
  rooms: Room[]
  selectedRoomId: string | null
  [k: string]: any
}

export const initialState: LiveTranslationState = {
  roomState: 'inactive',
  messages: [],
  schoolGroups: [],
  attendedStudentIds: [],
  invitedStudentIds: [],
  isLiveTranslationOn: true,
  rooms: [],
  selectedRoomId: null,
}

const slice = createSlice({
  name: 'liveTranslation',
  initialState,
  reducers: {
    setState: (
      state: LiveTranslationState,
      action: PayloadAction<Partial<LiveTranslationState>>,
    ) => {
      Object.entries(action.payload).forEach(([k, v]) => {
        if (Object.hasOwn(state, k)) {
          state[k] = v
        }
      })
    },
    setRoomState: (
      state: LiveTranslationState,
      action: PayloadAction<'inactive' | 'active'>,
    ) => {
      state.roomState = action.payload
    },
    addMessage: (
      state: LiveTranslationState,
      action: PayloadAction<Message>,
    ) => {
      state.messages.push(action.payload)
    },
    setMessages: (
      state: LiveTranslationState,
      action: PayloadAction<Message[]>,
    ) => {
      state.messages = action.payload
    },
    setSchoolGroups: (
      state: LiveTranslationState,
      action: PayloadAction<SchoolGroup[]>,
    ) => {
      state.schoolGroups = action.payload
      // No need to update IDs arrays here - they are managed separately
    },
    updateMessage: (
      state: LiveTranslationState,
      action: PayloadAction<{ id: string; message: Partial<Message> }>,
    ) => {
      state.messages = state.messages.map((message) =>
        message.id === action.payload.id
          ? { ...message, ...action.payload.message }
          : message,
      )
    },
    updateSchoolGroups: (
      state: LiveTranslationState,
      action: PayloadAction<SchoolGroup[]>,
    ) => {
      state.schoolGroups = action.payload
      // No need to update IDs arrays here - they are managed separately
    },
    // Simple reducers to update the ID arrays directly
    addToInvitedStudents: (
      state: LiveTranslationState,
      action: PayloadAction<string[]>,
    ) => {
      const newIds = action.payload.filter(
        (id) => !state.invitedStudentIds.includes(id),
      )
      state.invitedStudentIds = [...state.invitedStudentIds, ...newIds]
    },
    addToAttendedStudents: (
      state: LiveTranslationState,
      action: PayloadAction<string[]>,
    ) => {
      const newIds = action.payload.filter(
        (id) => !state.attendedStudentIds.includes(id),
      )
      state.attendedStudentIds = [...state.attendedStudentIds, ...newIds]
    },
    removeFromInvitedStudents: (
      state: LiveTranslationState,
      action: PayloadAction<string[]>,
    ) => {
      state.invitedStudentIds = state.invitedStudentIds.filter(
        (id) => !action.payload.includes(id),
      )
    },
    removeFromAttendedStudents: (
      state: LiveTranslationState,
      action: PayloadAction<string[]>,
    ) => {
      state.attendedStudentIds = state.attendedStudentIds.filter(
        (id) => !action.payload.includes(id),
      )
    },
    setLiveTranslationOn: (
      state: LiveTranslationState,
      action: PayloadAction<boolean>,
    ) => {
      state.isLiveTranslationOn = action.payload
    },
    selectRoom: (
      state: LiveTranslationState,
      action: PayloadAction<string>,
    ) => {
      state.selectedRoomId = action.payload
      state.roomState = 'active'
    },
    setRooms: (state: LiveTranslationState, action: PayloadAction<Room[]>) => {
      state.rooms = action.payload
    },
    updateRoom: (state: LiveTranslationState, action: PayloadAction<Room>) => {
      state.rooms = state.rooms.map((room) =>
        room.roomId === action.payload.roomId ? action.payload : room,
      )
    },
  },
})

export const liveTranslationNamespace = slice.name

export const selectLiveTranslation = (state: AppState) =>
  state[liveTranslationNamespace]

export const clearState = (): AppThunk => (dispatch, getState) => {
  dispatch(slice.actions.setState(initialState))
}

export const clearSessionState = (): AppThunk => (dispatch, getState) => {
  const state = getState().liveTranslation
  dispatch(
    slice.actions.setState({
      ...initialState,
      rooms: state.rooms,
      schoolGroups: state.schoolGroups,
    }),
  )
}

export const liveTranslationActions = {
  ...slice.actions,
  clearState,
  clearSessionState,
}
export default slice.reducer
