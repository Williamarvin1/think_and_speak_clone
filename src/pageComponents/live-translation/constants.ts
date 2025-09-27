export const PAGE_TITLE = 'Live Translation'

export type SupportedLanguage = {
  [k: string]: any
  value: string
  label: string
  description?: string
  source?: boolean
}

export const supportedLanguages: { [k: string]: SupportedLanguage } = {
  en: {
    value: 'en-US',
    label: 'English',
    source: true,
  },
  'zh-CN': {
    value: 'zh-Hans',
    label: '简体中文',
    description: 'Simplified Chinese',
  },
  'zh-HK': {
    value: 'zh-Hant',
    label: '繁体中文',
    description: 'Traditional Chinese',
  },
}

export const translationLanguages = Object.fromEntries(
  Object.entries(supportedLanguages).filter(
    ([_, language]) => !language.source,
  ),
)

export const translationLanguageDefault = translationLanguages['zh-HK'].value

export const originalLanguage = Object.values(supportedLanguages).find(
  (language) => language.source,
)?.value
