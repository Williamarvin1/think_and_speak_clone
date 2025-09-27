import { NextRouter } from 'next/router'

export const wait = async (miniSecond: number) => {
  await new Promise((resolve) => {
    setTimeout(() => {
      resolve('')
    }, miniSecond)
  })
}

export const getQueryParamFromRouter = (router: NextRouter, key: string) => {
  // when init query will be empty so it is required to fetch from
  return (
    router.query[key] ||
    Object.fromEntries(
      new URLSearchParams(router.asPath.split('?').slice(1).join('')).entries(),
    )?.[key]
  )?.toString()
}

export const removeLeadingTrailingSlash = (str: string) => {
  // first or last split will be empty when it is slash
  // "/some/path/foo/bar///"" -> "some/path/foo/bar"
  return str
    .trim()
    .split('/')
    .filter((v) => v !== '')
    .join('/')
}

const units = ['bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
export function niceBytes(x: number | string) {
  let l = 0
  let n = Number(x) || 0

  while (n >= 1024 && ++l) {
    n = n / 1024
  }

  return n.toFixed(n < 10 && l > 0 ? 1 : 0) + ' ' + units[l]
}

export const sumOfNumberArray = (list: number[]) => {
  let sum = 0
  list.forEach((item) => (sum += item))
  return sum
}

export const validateEmailFormat = (email: string) => {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)
}

export const formatRecordingDuration = (milliseconds: number) => {
  const seconds = milliseconds / 1000
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

export function dataPaging<T>(
  listData: T[],
  option: { page: number; size: number },
): T[] {
  if (
    !option ||
    !Number.isInteger(option.page) ||
    !Number.isInteger(option.size)
  ) {
    return listData
  }

  var total = listData.length
  var indexMin = (option.page - 1) * option.size
  var indexMax = option.page * option.size - 1

  if (total === 0 || indexMin >= total) {
    return []
  }
  if (indexMax >= total) {
    indexMax = total - 1
  }
  return listData.slice(indexMin, indexMax + 1)
}

type FormValues = {
  [key: string]: number | string | string[] | number[] | null | undefined
}

export function getChangedFormData(
  oldData: FormValues,
  newData: FormValues,
): FormValues {
  const changedData: FormValues = {}
  Object.keys(newData).forEach((key) => {
    const oldValue = oldData[key]
    const newValue = newData[key]

    const isDifferent = (() => {
      if (undefined === oldValue || undefined === newValue) {
        return oldValue !== newValue
      }
      if (null === oldValue || null === newValue) {
        return oldValue !== newValue
      }
      if (Array.isArray(oldValue) && Array.isArray(newValue)) {
        return (
          oldValue.length !== newValue.length ||
          oldValue.some((val, index) => newValue[index] !== val)
        )
      }
      return oldValue !== newValue
    })()

    if (isDifferent) {
      changedData[key] = newValue
    }
  })
  return changedData
}

export function splitSentence(str: string) {
  return (str.match(/[a-zA-Z0-9']+|[^\s]/g) || []).filter(Boolean)
}

export function isWord(str: string) {
  return /^[a-zA-Z0-9']+$/.test(str)
}

export function isLeftQuote(str: string) {
  return /^["“‘]$/.test(str)
}

export function isRightQuote(str: string) {
  return /^["”’]$/.test(str)
}

export function isPossessive(str: string) {
  return /^’s|'s$/.test(str)
}

export function isSentencePunctuation(str: string) {
  return /^[,.!?]$/.test(str)
}

export function objectToFormData(
  obj: Record<string, any>,
  formData: FormData = new FormData(),
  parentKey: string = '',
): FormData {
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const value = obj[key]
      const fullKey = parentKey ? `${parentKey}[${key}]` : key

      if (value instanceof File || value instanceof Blob) {
        // 如果是文件或 Blob，直接添加到 FormData
        formData.append(fullKey, value)
      } else if (Array.isArray(value)) {
        // 如果是数组，递归处理每个元素
        value.forEach((item, index) => {
          const arrayKey = `${fullKey}[${index}]`
          if (typeof item === 'object' && item !== null) {
            objectToFormData(item, formData, arrayKey) // 递归处理嵌套对象
          } else {
            formData.append(arrayKey, item)
          }
        })
      } else if (typeof value === 'object' && value !== null) {
        // 如果是嵌套对象，递归处理
        objectToFormData(value, formData, fullKey)
      } else {
        // 其他类型（字符串、数字等），直接添加到 FormData
        formData.append(fullKey, value)
      }
    }
  }
  return formData
}

export function objectToUrlParams(
  obj: Record<string, any>,
  params: URLSearchParams = new URLSearchParams(),
  parentKey: string = '',
): URLSearchParams {
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const value = obj[key]
      const fullKey = parentKey ? `${parentKey}[${key}]` : key

      if (Array.isArray(value)) {
        // 处理数组，使用 index 标识
        value.forEach((item, index) => {
          const arrayKey = `${fullKey}[${index}]`
          if (typeof item === 'object' && item !== null) {
            objectToUrlParams(item, params, arrayKey) // 递归处理嵌套对象
          } else {
            params.append(arrayKey, String(item))
          }
        })
      } else if (typeof value === 'object' && value !== null) {
        // 处理嵌套对象
        objectToUrlParams(value, params, fullKey)
      } else if (value instanceof File || value instanceof Blob) {
        // 文件和 Blob 不能直接放入 URLSearchParams（可以 base64 编码处理）
        console.warn(`Skipping file/blob field: ${fullKey}`)
      } else {
        // 其他类型直接添加
        params.append(fullKey, String(value))
      }
    }
  }
  return params
}

export function objectToUrlParamsInDot(
  obj: Record<string, any>,
  params: URLSearchParams = new URLSearchParams(),
  parentKey: string = '',
): URLSearchParams {
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const value = obj[key]
      const fullKey = parentKey ? `${parentKey}.${key}` : key

      if (Array.isArray(value)) {
        // 处理数组，使用 index 标识
        value.forEach((item, index) => {
          const arrayKey = `${fullKey}[${index}]`
          if (typeof item === 'object' && item !== null) {
            objectToUrlParamsInDot(item, params, arrayKey) // 递归处理嵌套对象
          } else {
            params.append(arrayKey, String(item))
          }
        })
      } else if (typeof value === 'object' && value !== null) {
        // 处理嵌套对象
        objectToUrlParamsInDot(value, params, fullKey)
      } else if (value instanceof File || value instanceof Blob) {
        // 文件和 Blob 不能直接放入 URLSearchParams（可以 base64 编码处理）
        console.warn(`Skipping file/blob field: ${fullKey}`)
      } else if (
        (typeof value === 'object' && value === null) ||
        value === undefined
      ) {
        // ignore
      } else {
        // 其他类型直接添加
        params.append(fullKey, String(value))
      }
    }
  }
  return params
}

objectToUrlParamsInDot(
  { pageSize: 1, pageNum: 1, sort: { sortField: 'asd', sortOrder: 'ASC' } },
  new URLSearchParams(),
  '',
).toString()

// 解析单个事件的字段（如 data/id/event 等）
export function parseEvent(rawEvent: string) {
  const event: {
    data: string
    id: string | null
    event: string
  } = { data: '', id: null, event: 'message' }
  const eventData: string[] = []
  rawEvent.split('\n').forEach((line) => {
    if (line.startsWith('data: ')) {
      eventData.push(line.slice(6).trim())
    } else if (line.startsWith('id: ')) {
      event.id = line.slice(4).trim()
    } else if (line.startsWith('event: ')) {
      event.event = line.slice(7).trim()
    }
    // 忽略其他字段（如 retry:）
  })
  event.data = eventData.join('\n') // 合并多行 data
  return event
}

export function base64ToArrayBuffer(base64: string) {
  // 移除 Base64 可能包含的 Data URL 前缀（如 "data:audio/wav;base64,"）
  const cleanedBase64 = base64.replace(/^data:\w+\/\w+;base64,/, '')

  // 解码 Base64 为二进制字符串
  const binaryString = atob(cleanedBase64)

  // 将二进制字符串转为 Uint8Array
  const length = binaryString.length
  const uint8Array = new Uint8Array(length)
  for (let i = 0; i < length; i++) {
    uint8Array[i] = binaryString.charCodeAt(i)
  }

  return uint8Array.buffer // 返回 ArrayBuffer
}

export const validateChineseCharacters = (str: any) => {
  return /^[\u3400-\u4DBF\u4E00-\u9FFF]+$/.test(str)
}

export const formatMoney = (
  amount: number,
  options: Partial<Intl.NumberFormatOptions> = {
    style: 'currency',
    currency: 'HKD',
    minimumFractionDigits: 2,
  },
) => {
  return amount.toLocaleString('en-US', options)
}

export function splitIgnoreCases(str: string, separator: string) {
  return str
    .split(new RegExp(`${separator}`, 'i'))
    .reduce<string[]>((acc, v, i, arr) => {
      const indexStart = arr
        .slice(0, i + 1)
        .reduce(
          (acc, v, i, arr) => acc + v.length + (0 === i ? 0 : separator.length),
          0,
        )
      const indexEnd = indexStart + separator.length
      return [
        ...acc,
        ...[
          v,
          arr.length - 1 !== i ? str.slice(indexStart, indexEnd) : null,
        ].filter((v): v is string => v !== null),
      ]
    }, [])
}

export function splitWithSeparators(str: string, separators: string[]) {
  // 创建正则表达式，匹配分隔符
  const regex = new RegExp(`(${separators.map((s) => '\\' + s).join('|')})`)
  return str.split(regex).filter((item) => item.trim() !== '')
}

/**
 * 智能数字转字符串
 * 如果数字有小数部分，显示实际小数位（最多保留2位）
 * 如果数字是整数，保留一位小数
 * @author cursor-ai
 * @param {number} num - 要转换的数字
 * @returns {string} 转换后的字符串
 */
export function smartNumberToString(num: number) {
  if (typeof num !== 'number' || isNaN(num)) {
    return '0.0'
  }

  // 检查是否为整数
  if (Number.isInteger(num)) {
    return num.toFixed(1)
  }

  // 有小数部分，最多保留2位小数
  return num.toFixed(Math.min(2, (num.toString().split('.')[1] || '').length))
}
