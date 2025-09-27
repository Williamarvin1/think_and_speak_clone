export interface ErrorMapping {
  [key: string]: string
}

export type ErrorKey =
  | 'BROWSER_NOT_SUPPORT'
  | 'INSECURE_CONTEXT'
  | 'NO_MICROPHONE'
  | 'NOT_ALLOWED'
  | 'NOT_READABLE'
  | 'DEFAULT'

export async function checkMicrophone() {
  // 1. 检测浏览器支持性
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('BROWSER_NOT_SUPPORT')
  }

  // 2. 检测安全上下文
  if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
    throw new Error('INSECURE_CONTEXT')
  }

  // // 3. 检测物理设备存在性
  // const devices = await navigator.mediaDevices.enumerateDevices()
  // const hasMic = devices.some((d) => d.kind === 'audioinput')
  // if (!hasMic) throw new Error('NO_MICROPHONE')

  // 4. 尝试获取麦克风权限
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    return stream // 返回可用的流
  } catch (err) {
    throw new Error(mapMediaError(err as DOMException))
  }
}

export const errorMessages: ErrorMapping = {
  // BROWSER_NOT_SUPPORT: '浏览器不支持录音功能',
  // INSECURE_CONTEXT: '请在 HTTPS 或本地环境使用',
  // NO_MICROPHONE: '未找到麦克风设备',
  // NOT_ALLOWED: '麦克风权限被拒绝',
  // NOT_READABLE: '麦克风被其他程序占用',
  // DEFAULT: '无法访问麦克风',
  BROWSER_NOT_SUPPORT: 'Browser does not support recording',
  INSECURE_CONTEXT: 'Please use HTTPS or localhost',
  NO_MICROPHONE: 'No microphone device found',
  NOT_ALLOWED: 'Microphone permission denied',
  NOT_READABLE: 'Microphone is busy',
  DEFAULT: 'Failed to access microphone',
}

export function mapMediaError(error: DOMException): ErrorKey {
  const errorMap: Record<string, ErrorKey> = {
    NotAllowedError: 'NOT_ALLOWED',
    NotFoundError: 'NO_MICROPHONE',
    NotReadableError: 'NOT_READABLE',
  }
  return errorMap[error.name] || 'DEFAULT'
}

/**
 * 获取支持的音频格式
 */
export function getSupportedRecordingMimeTypes(): string[] {
  const types = [
    // 'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    // 'audio/ogg;codecs=opus',
    'audio/ogg',
    'audio/wav',
    'audio/aac',
    'audio/mpeg',
  ]

  return types.filter((type) => MediaRecorder.isTypeSupported(type))
}
