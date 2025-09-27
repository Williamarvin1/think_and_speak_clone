import { useState, useCallback } from 'react'
import { studentPlatformApi } from '~/api/api-student-platform'
import { ApiResponse, ListResponsePage } from '../type'
import { callApi } from '../utils'
import { useAppDispatch } from '~/hooks/use-redux'
import { objectToUrlParams, wait } from '~/utils/utils'

export type ApiRequestCreateRoom = {
  [k: string]: any
  memberIds?: any[]
  roomName?: string
  roomId?: string
}

export type ApiResponseCreateRoom = ApiResponse<ApiRequestCreateRoom>

export const useCallCreateRoom = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseCreateRoom['data'] | null>(null)

  const call = useCallback(async (data: ApiRequestCreateRoom) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ApiResponseCreateRoom>(
        `/api/chat/createRoom`,
        {
          body: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestGetListRoom = any

export type ApiResponseGetListRoomItem = {
  [k: string]: any
  roomId?: string
  roomName?: string
  createUserId?: number
  createTime?: string
  memberUserIds?: number[]
}

export type ApiResponseGetListRoom = ApiResponse<ApiResponseGetListRoomItem[]>

export const useCallGetListRoom = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseGetListRoom['data'] | null>(null)

  const call = useCallback(async (data: ApiRequestGetListRoom) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<ApiResponseGetListRoom>(
        `/api/chat/listRooms`,
        {
          param: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestGetRoom = {
  [k: string]: any
  roomId?: string
}

export type ApiResponseGetRoom = ApiResponse<ApiResponseGetListRoomItem>

export const useCallGetRoom = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseGetRoom['data'] | null>(null)

  const call = useCallback(async (data: ApiRequestGetRoom) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.get<ApiResponseGetRoom>(
        `/api/chat/getRoomInfo/${data.roomId}`,
        // {
        //   param: data,
        // },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestGetListMembersInRoom = {
  [k: string]: any
  roomId?: string
}

export type ApiResponseGetListMembersInRoom = ApiResponse<
  {
    [k: string]: any
    id?: number
  }[]
>

export const useCallGetListMembersInRoom = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<
    ApiResponseGetListMembersInRoom['data'] | null
  >(null)

  const call = useCallback(async (data: ApiRequestGetListMembersInRoom) => {
    const { roomId, ...rest } = data
    return await callApi(async () => {
      const result =
        await studentPlatformApi.get<ApiResponseGetListMembersInRoom>(
          `/api/chat/${roomId}/members`,
          {
            param: rest,
          },
        )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestAddRoomMembers = {
  [k: string]: any
  memberIds?: any[]
  roomId?: string
}

export type ApiResponseAddRoomMembers = ApiResponse<any>

export const useCallAddRoomMembers = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseAddRoomMembers['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestAddRoomMembers) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.post<ApiResponseAddRoomMembers>(
        `/api/chat/inviteMember`,
        {
          body: data,
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestRemoveRoomMembers = {
  [k: string]: any
  userId?: number
  roomId?: string
}

export type ApiResponseRemoveRoomMembers = ApiResponse<any>

export const useCallRemoveRoomMembers = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseRemoveRoomMembers['data'] | null>(
    null,
  )

  const call = useCallback(async (data: ApiRequestRemoveRoomMembers) => {
    return await callApi(async () => {
      const result =
        await studentPlatformApi.delete<ApiResponseRemoveRoomMembers>(
          `/api/chat/${data.roomId}/members/${data.userId}`,
        )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ApiRequestDeleteRoom = {
  [k: string]: any
  roomId?: string
}

export type ApiResponseDeleteRoom = ApiResponse<any>

export const useCallDeleteRoom = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ApiResponseDeleteRoom['data'] | null>(null)

  const call = useCallback(async (data: ApiRequestDeleteRoom) => {
    return await callApi(async () => {
      const result = await studentPlatformApi.delete<ApiResponseDeleteRoom>(
        `/api/chat/deleteRoom/${data.roomId}`,
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      setData(result?.data ?? null)
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}
