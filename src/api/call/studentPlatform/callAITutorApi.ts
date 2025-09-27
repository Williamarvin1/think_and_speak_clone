import { useCallback, useState } from 'react'
import { aiTutorApi } from '~/api/api-ai-tutor'
import { ApiResponse } from '../type'
import { callApi } from '../utils'
import { ApiError } from '~/api/api-error'
import { useDispatch } from 'react-redux'
import { objectToFormData, wait } from '~/utils/utils'
import { chatAIActions } from '~/redux/chatAI/slice'
import store from '~/redux/store'
import { userAction } from '~/redux/user/userSlice'

const fetchAITutor = (
  url: string | URL | globalThis.Request,
  options?: RequestInit | { [k: string]: any },
): Promise<Response> => {
  const input = (aiTutorApi.config?.baseUrl || '') + url
  const init = options ?? {}
  const token = store.getState().user.tokenStudentPlatform
  if (false !== init?.headers?.authorization && token) {
    const bearer = `Bearer ${token}`
    if (!init?.headers) {
      init.headers = {}
    }
    init.headers.authorization = bearer
  }

  return fetch(input, init).then((response) => {
    if (false !== options?.headers?.authorization && 401 === response.status) {
      store.dispatch(userAction.logoutStudentPlatform({ redirect: true }))
    }
    return response
  })
}

export type ChatTextToTextRequest = {
  message: string
  session_id?: string
  new_conversation: boolean
}

export type ChatTextToTextResponse = ApiResponse<{
  sessionId?: string | null
}> & {
  response?: Response
}

export const apiPathChatTextToText = `/text_to_text/chat`

export const useCallChatTextToText = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ChatTextToTextResponse | null>(null)
  const dispatch = useDispatch()

  const call = useCallback(async (data: ChatTextToTextRequest) => {
    return await callApi(async () => {
      // const response = await aiTutorApi.post<ChatTextToTextResponse>(
      //   apiPathChatTextToText,
      //   {
      //     body: data,
      //   },
      // )
      const response = await fetchAITutor(apiPathChatTextToText, {
        method: 'post',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      // setData(response.body ?? null)
      // return response

      const isNewConversation = data['new_conversation']

      const result: ChatTextToTextResponse = {
        response,
        statusCode: 200,
        data: {},
        error: null,
      }
      let respData = null
      if (!response.ok) {
        result['statusCode'] = response.status
        try {
          respData = await response.json()
        } catch (err: any) {}
        result['error'] = respData?.detail || response.statusText
        return result
      }
      if (isNewConversation) {
        const newSessionId = response.headers.get('X-Session-Id')
        console.log('newSessionId', newSessionId)
        if (newSessionId) {
          result['data']['sessionId'] = newSessionId
          dispatch(chatAIActions.setState({ roomId: newSessionId }))
        }
      }
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ChatCancelTextToTextRequest = {
  session_id: string
}

export type ChatCancelTextToTextResponse = ApiResponse<{
  status: 'cancelled' | string
  session_id: string
} | null> & {
  response?: Response
}

export const useCallChatCancelTextToText = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ChatCancelTextToTextResponse | null>(null)

  const call = useCallback(async (data: ChatCancelTextToTextRequest) => {
    return await callApi(async () => {
      // const result = await aiTutorApi.post<ChatCancelTextToTextResponse>(
      //   `/text_to_text/cancel/${data.session_id}`,
      // )
      const response = await fetchAITutor(
        `/text_to_text/cancel/${data.session_id}`,
        {
          method: 'post',
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      // setData(result ?? null)
      // return result

      const result: ChatCancelTextToTextResponse = {
        response,
        statusCode: 200,
        data: null,
        error: null,
      }
      let respData = null
      try {
        respData = await response.json()
        result['data'] = respData
      } catch (err: any) {
        result['statusCode'] = 500
        return result
      }
      result['error'] = respData?.detail || response.statusText
      if (!response.ok) {
        result['statusCode'] = response.status
      }
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

// export type ChatSpeechToTextRequest = {
//   file: Blob
// }
export type ChatSpeechToTextRequest = FormData

export type ChatSpeechToTextResponse = ApiResponse<{
  sessionId?: string | null
  recognizeText?: string | null
}> & {
  response?: Response
}

export const apiPathChatSpeechToText = `/speech_to_chat/process_directly`

export const useCallChatSpeechToText = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ChatSpeechToTextResponse | null>(null)
  const dispatch = useDispatch()

  const call = useCallback(async (data: ChatSpeechToTextRequest) => {
    return await callApi(async () => {
      // const result = await aiTutorApi.post<ChatSpeechToTextResponse>(
      //   apiPathChatSpeechToText,
      //   {
      //     type: 'multipart/form-data',
      //     body: data,
      //   },
      // )
      const response = await fetchAITutor(apiPathChatSpeechToText, {
        method: 'post',
        // headers: {
        //   'Content-Type': 'multipart/form-data',
        // },
        body: data,
      })

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      // setData((await response.json()) ?? null)
      // return response

      const isNewConversation = 'true' === data.get('new_conversation')

      const result: ChatSpeechToTextResponse = {
        response,
        statusCode: 200,
        data: {},
        error: null,
      }
      let respData = null
      if (!response.ok) {
        result['statusCode'] = response.status
        try {
          respData = await response.json()
        } catch (err: any) {}
        result['error'] = respData?.detail || response.statusText
        return result
      }
      if (isNewConversation) {
        const newSessionId = response.headers.get('X-Session-Id')
        console.log('newSessionId', newSessionId)
        if (newSessionId) {
          result['data']['sessionId'] = newSessionId
          dispatch(chatAIActions.setState({ roomId: newSessionId }))
        }
      }
      result['data']['recognizeText'] = decodeURIComponent(
        response.headers.get('X-Recognize-Text') || '',
      )
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ChatCancelSpeechToTextRequest = {
  session_id: string
}

export type ChatCancelSpeechToTextResponse = ApiResponse<{
  status: 'cancelled' | string
  session_id: string
} | null> & {
  response?: Response
}

export const useCallChatCancelSpeechToText = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ChatCancelSpeechToTextResponse | null>(null)

  const call = useCallback(async (data: ChatCancelSpeechToTextRequest) => {
    return await callApi(async () => {
      const response = await fetchAITutor(
        `/speech_to_chat/cancel/${data.session_id}`,
        {
          method: 'post',
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      // setData(result ?? null)
      // return result

      const result: ChatCancelSpeechToTextResponse = {
        response,
        statusCode: 200,
        data: null,
        error: null,
      }
      let respData = null
      try {
        respData = await response.json()
        result['data'] = respData
      } catch (err: any) {
        result['statusCode'] = 500
        return result
      }
      result['error'] = respData?.detail || response.statusText
      if (!response.ok) {
        result['statusCode'] = response.status
      }
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ChatTextToSpeechRequest = {
  message: string
  session_id?: string
  new_conversation: boolean
}

export type ChatTextToSpeechResponse = ApiResponse<{
  sessionId?: string | null
}> & {
  response?: Response
}

export const ChatTextToSpeechEventType = {
  Text: 'text',
  Audio: 'sentence-audio',
} as const

export type ChatTextToSpeechEventDataText = {
  text_index: number
  text: string
}

export type ChatTextToSpeechEventDataAudio = {
  audio_index: number
  text: string
  audio: {
    audio: string
    format: string
    text: string
    timing_unit: 'milliseconds'
    word_boundaries: {
      text: string
      offset: number
      duration: number
    }[]
  }
}

export const apiPathChatTextToSpeech = `/text_to_speech/chat`

export const useCallChatTextToSpeech = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ChatTextToSpeechResponse | null>(null)
  const dispatch = useDispatch()

  const call = useCallback(async (data: ChatTextToSpeechRequest) => {
    return await callApi(async () => {
      const response = await fetchAITutor(apiPathChatTextToSpeech, {
        method: 'post',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      // setData((await response.json()) ?? null)
      // return response

      const isNewConversation = data['new_conversation']

      const result: ChatTextToSpeechResponse = {
        response,
        statusCode: 200,
        data: {},
        error: null,
      }
      let respData = null
      if (!response.ok) {
        result['statusCode'] = response.status
        try {
          respData = await response.json()
        } catch (err: any) {}
        result['error'] = respData?.detail || response.statusText
        return result
      }
      if (isNewConversation) {
        const newSessionId = response.headers.get('X-Session-Id')
        console.log('newSessionId', newSessionId)
        if (newSessionId) {
          result['data']['sessionId'] = newSessionId
          dispatch(chatAIActions.setState({ roomId: newSessionId }))
        }
      }
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ChatCancelTextToSpeechRequest = {
  session_id: string
}

export type ChatCancelTextToSpeechResponse = ApiResponse<{
  status: 'cancelled' | string
  session_id: string
} | null> & {
  response?: Response
}

export const useCallChatCancelTextToSpeech = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ChatCancelTextToSpeechResponse | null>(null)

  const call = useCallback(async (data: ChatCancelTextToSpeechRequest) => {
    return await callApi(async () => {
      const response = await fetchAITutor(
        `/text_to_speech/cancel/${data.session_id}`,
        {
          method: 'post',
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      // setData(result ?? null)
      // return result

      const result: ChatCancelTextToSpeechResponse = {
        response,
        statusCode: 200,
        data: null,
        error: null,
      }
      let respData = null
      try {
        respData = await response.json()
        result['data'] = respData
      } catch (err: any) {
        result['statusCode'] = 500
        return result
      }
      result['error'] = respData?.detail || response.statusText
      if (!response.ok) {
        result['statusCode'] = response.status
      }
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ChatSpeechToSpeechRequest = FormData

export type ChatSpeechToSpeechResponse = ApiResponse<{
  sessionId?: string | null
  recognizeText?: string | null
}> & {
  response?: Response
}

export const apiPathChatSpeechToSpeech = `/speech_to_speech/chat`

export const useCallChatSpeechToSpeech = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ChatSpeechToSpeechResponse | null>(null)
  const dispatch = useDispatch()

  const call = useCallback(async (data: ChatSpeechToSpeechRequest) => {
    return await callApi(async () => {
      const response = await fetchAITutor(apiPathChatSpeechToSpeech, {
        method: 'post',
        // headers: {
        //   'Content-Type': 'multipart/form-data',
        // },
        body: data,
      })

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      // setData((await response.json()) ?? null)
      // return response

      const isNewConversation = 'true' === data.get('new_conversation')

      const result: ChatSpeechToSpeechResponse = {
        response,
        statusCode: 200,
        data: {},
        error: null,
      }
      let respData = null
      if (!response.ok) {
        result['statusCode'] = response.status
        try {
          respData = await response.json()
        } catch (err: any) {}
        result['error'] = respData?.detail || response.statusText
        return result
      }
      if (isNewConversation) {
        const newSessionId = response.headers.get('X-Session-Id')
        console.log('newSessionId', newSessionId)
        if (newSessionId) {
          result['data']['sessionId'] = newSessionId
          dispatch(chatAIActions.setState({ roomId: newSessionId }))
        }
      }
      result['data']['recognizeText'] = decodeURIComponent(
        response.headers.get('X-Recognize-Text') || '',
      )
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ChatCancelSpeechToSpeechRequest = {
  session_id: string
}

export type ChatCancelSpeechToSpeechResponse = ApiResponse<{
  status: 'cancelled' | string
  session_id: string
} | null> & {
  response?: Response
}

export const useCallChatCancelSpeechToSpeech = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ChatCancelSpeechToSpeechResponse | null>(
    null,
  )

  const call = useCallback(async (data: ChatCancelSpeechToSpeechRequest) => {
    return await callApi(async () => {
      const response = await fetchAITutor(
        `/speech_to_speech/cancel/${data.session_id}`,
        {
          method: 'post',
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      // setData(result ?? null)
      // return result

      const result: ChatCancelSpeechToSpeechResponse = {
        response,
        statusCode: 200,
        data: null,
        error: null,
      }
      let respData = null
      try {
        respData = await response.json()
        result['data'] = respData
      } catch (err: any) {
        result['statusCode'] = 500
        return result
      }
      result['error'] = respData?.detail || response.statusText
      if (!response.ok) {
        result['statusCode'] = response.status
      }
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ChatTextToTextRAGRequest = {
  message: string
  session_id?: string
  new_conversation: boolean
}

export type ChatTextToTextRAGResponse = ApiResponse<{
  sessionId?: string | null
}> & {
  response?: Response
}

export const apiPathChatTextToTextRAG = `/rag/text_to_text/chat`

export const useCallChatTextToTextRAG = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ChatTextToTextRAGResponse | null>(null)
  const dispatch = useDispatch()

  const call = useCallback(async (data: ChatTextToTextRAGRequest) => {
    return await callApi(async () => {
      const response = await fetchAITutor(apiPathChatTextToTextRAG, {
        method: 'post',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      // setData(response.body ?? null)
      // return response

      const isNewConversation = data['new_conversation']

      const result: ChatTextToTextRAGResponse = {
        response,
        statusCode: 200,
        data: {},
        error: null,
      }
      let respData = null
      if (!response.ok) {
        result['statusCode'] = response.status
        try {
          respData = await response.json()
        } catch (err: any) {}
        result['error'] = respData?.detail || response.statusText
        return result
      }
      if (isNewConversation) {
        const newSessionId = response.headers.get('X-Session-Id')
        console.log('newSessionId', newSessionId)
        if (newSessionId) {
          result['data']['sessionId'] = newSessionId
          dispatch(chatAIActions.setState({ roomId: newSessionId }))
        }
      }
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ChatCancelTextToTextRAGRequest = {
  session_id: string
}

export type ChatCancelTextToTextRAGResponse = ApiResponse<{
  status: 'cancelled' | string
  session_id: string
} | null> & {
  response?: Response
}

export const useCallChatCancelTextToTextRAG = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ChatCancelTextToTextRAGResponse | null>(null)

  const call = useCallback(async (data: ChatCancelTextToTextRAGRequest) => {
    return await callApi(async () => {
      const response = await fetchAITutor(
        `/rag/text_to_text/cancel/${data.session_id}`,
        {
          method: 'post',
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      // setData(result ?? null)
      // return result

      const result: ChatCancelTextToTextRAGResponse = {
        response,
        statusCode: 200,
        data: null,
        error: null,
      }
      let respData = null
      try {
        respData = await response.json()
        result['data'] = respData
      } catch (err: any) {
        result['statusCode'] = 500
        return result
      }
      result['error'] = respData?.detail || response.statusText
      if (!response.ok) {
        result['statusCode'] = response.status
      }
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ChatTextToSpeechRAGRequest = {
  message: string
  session_id?: string
  new_conversation: boolean
}

export type ChatTextToSpeechRAGResponse = ApiResponse<{
  sessionId?: string | null
}> & {
  response?: Response
}

export const apiPathChatTextToSpeechRAG = `/rag/text_to_speech/chat`

export const useCallChatTextToSpeechRAG = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ChatTextToSpeechRAGResponse | null>(null)
  const dispatch = useDispatch()

  const call = useCallback(async (data: ChatTextToSpeechRAGRequest) => {
    return await callApi(async () => {
      const response = await fetchAITutor(apiPathChatTextToSpeechRAG, {
        method: 'post',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      // setData((await response.json()) ?? null)
      // return response

      const isNewConversation = data['new_conversation']

      const result: ChatTextToSpeechRAGResponse = {
        response,
        statusCode: 200,
        data: {},
        error: null,
      }
      let respData = null
      if (!response.ok) {
        result['statusCode'] = response.status
        try {
          respData = await response.json()
        } catch (err: any) {}
        result['error'] = respData?.detail || response.statusText
        return result
      }
      if (isNewConversation) {
        const newSessionId = response.headers.get('X-Session-Id')
        console.log('newSessionId', newSessionId)
        if (newSessionId) {
          result['data']['sessionId'] = newSessionId
          dispatch(chatAIActions.setState({ roomId: newSessionId }))
        }
      }
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ChatCancelTextToSpeechRAGRequest = {
  session_id: string
}

export type ChatCancelTextToSpeechRAGResponse = ApiResponse<{
  status: 'cancelled' | string
  session_id: string
} | null> & {
  response?: Response
}

export const useCallChatCancelTextToSpeechRAG = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ChatCancelTextToSpeechRAGResponse | null>(
    null,
  )

  const call = useCallback(async (data: ChatCancelTextToSpeechRAGRequest) => {
    return await callApi(async () => {
      const response = await fetchAITutor(
        `/rag/text_to_speech/cancel/${data.session_id}`,
        {
          method: 'post',
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      // setData(result ?? null)
      // return result

      const result: ChatCancelTextToSpeechRAGResponse = {
        response,
        statusCode: 200,
        data: null,
        error: null,
      }
      let respData = null
      try {
        respData = await response.json()
        result['data'] = respData
      } catch (err: any) {
        result['statusCode'] = 500
        return result
      }
      result['error'] = respData?.detail || response.statusText
      if (!response.ok) {
        result['statusCode'] = response.status
      }
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ChatSpeechToSpeechRAGRequest = FormData

export type ChatSpeechToSpeechRAGResponse = ApiResponse<{
  sessionId?: string | null
  recognizeText?: string | null
}> & {
  response?: Response
}

export const apiPathChatSpeechToSpeechRAG = `/rag/speech_to_speech/chat`

export const useCallChatSpeechToSpeechRAG = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ChatSpeechToSpeechRAGResponse | null>(null)
  const dispatch = useDispatch()

  const call = useCallback(async (data: ChatSpeechToSpeechRAGRequest) => {
    return await callApi(async () => {
      const response = await fetchAITutor(apiPathChatSpeechToSpeechRAG, {
        method: 'post',
        // headers: {
        //   'Content-Type': 'multipart/form-data',
        // },
        body: data,
      })

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      // setData((await response.json()) ?? null)
      // return response

      const isNewConversation = 'true' === data.get('new_conversation')

      const result: ChatSpeechToSpeechRAGResponse = {
        response,
        statusCode: 200,
        data: {},
        error: null,
      }
      let respData = null
      if (!response.ok) {
        result['statusCode'] = response.status
        try {
          respData = await response.json()
        } catch (err: any) {}
        result['error'] = respData?.detail || response.statusText
        return result
      }
      if (isNewConversation) {
        const newSessionId = response.headers.get('X-Session-Id')
        console.log('newSessionId', newSessionId)
        if (newSessionId) {
          result['data']['sessionId'] = newSessionId
          dispatch(chatAIActions.setState({ roomId: newSessionId }))
        }
      }
      result['data']['recognizeText'] = decodeURIComponent(
        response.headers.get('X-Recognize-Text') || '',
      )
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}

export type ChatCancelSpeechToSpeechRAGRequest = {
  session_id: string
}

export type ChatCancelSpeechToSpeechRAGResponse = ApiResponse<{
  status: 'cancelled' | string
  session_id: string
} | null> & {
  response?: Response
}

export const useCallChatCancelSpeechToSpeechRAG = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState<ChatCancelSpeechToSpeechRAGResponse | null>(
    null,
  )

  const call = useCallback(async (data: ChatCancelSpeechToSpeechRAGRequest) => {
    return await callApi(async () => {
      const response = await fetchAITutor(
        `/rag/speech_to_speech/cancel/${data.session_id}`,
        {
          method: 'post',
        },
      )

      // await wait(1500)
      // const result = {
      //   statusCode: 200,
      //   error: null,
      //   data: wordList,
      // }

      // setData(result ?? null)
      // return result

      const result: ChatCancelSpeechToSpeechRAGResponse = {
        response,
        statusCode: 200,
        data: null,
        error: null,
      }
      let respData = null
      try {
        respData = await response.json()
        result['data'] = respData
      } catch (err: any) {
        result['statusCode'] = 500
        return result
      }
      result['error'] = respData?.detail || response.statusText
      if (!response.ok) {
        result['statusCode'] = response.status
      }
      return result
    }, setIsLoading)
  }, [])

  return { call, isLoading, data }
}
