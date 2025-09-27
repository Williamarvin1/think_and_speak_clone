import { useState, useRef, useEffect, useCallback } from 'react'

type AudioChunk = ArrayBuffer

interface AudioStreamControls {
  appendChunk: (data: AudioChunk) => void
  stop: () => void
  isPlaying: boolean
  bufferedCount: number
}

export default function useAudioStream(): AudioStreamControls {
  const [isPlaying, setIsPlaying] = useState(false)
  const [bufferedCount, setBufferedCount] = useState(0)

  const audioContextRef = useRef<AudioContext>()
  const queueRef = useRef<AudioBuffer[]>([])
  const isProcessingRef = useRef(false)
  // 新增：跟踪所有活动音频源
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([])

  // 初始化音频上下文
  useEffect(() => {
    audioContextRef.current = new ((window.AudioContext ||
      (window as any).webkitAudioContext) as typeof AudioContext)()
    return () => {
      // 组件卸载时关闭所有资源
      activeSourcesRef.current.forEach((source) => source.disconnect())
      audioContextRef.current?.close()
    }
  }, [])

  // 核心播放逻辑
  const processQueue = useCallback(async () => {
    if (
      !audioContextRef.current ||
      isProcessingRef.current ||
      queueRef.current.length === 0
    )
      return

    isProcessingRef.current = true
    setIsPlaying(true)

    try {
      while (queueRef.current.length > 0) {
        const buffer = queueRef.current.shift()!
        setBufferedCount((prev) => prev - 1)

        await new Promise<void>((resolve) => {
          const source = audioContextRef.current!.createBufferSource()
          source.buffer = buffer
          source.connect(audioContextRef.current!.destination)

          // 记录活动音频源
          activeSourcesRef.current.push(source)

          source.start(0)
          source.onended = () => {
            // 播放结束后移除
            activeSourcesRef.current = activeSourcesRef.current.filter(
              (s) => s !== source,
            )
            resolve()
          }
        })
      }
    } finally {
      isProcessingRef.current = false
      setIsPlaying(false)
    }
  }, [])

  // 添加音频分片
  const appendChunk = useCallback(
    async (data: AudioChunk) => {
      if (!audioContextRef.current) return

      try {
        const buffer = await audioContextRef.current.decodeAudioData(data)
        queueRef.current.push(buffer)
        setBufferedCount((prev) => prev + 1)

        if (!isProcessingRef.current) {
          processQueue()
        }
      } catch (error) {
        console.error('音频解码失败:', error)
      }
    },
    [processQueue],
  )

  // 停止播放
  const stop = useCallback(() => {
    // 立即停止所有音频源
    activeSourcesRef.current.forEach((source) => {
      try {
        source.stop(0) // 立即停止播放
        source.disconnect() // 断开音频节点
      } catch (e) {
        console.warn('停止音频源时发生错误:', e)
      }
    })
    activeSourcesRef.current = []

    // 清空队列和状态
    queueRef.current = []
    setBufferedCount(0)
    isProcessingRef.current = false // 中断 processQueue 循环
    setIsPlaying(false)
  }, [])

  return {
    appendChunk,
    stop,
    isPlaying,
    bufferedCount,
  }
}
