export const PAGE_TITLE = 'Vocabulary Trainer'

export const RoutePatterns = {
  categoryList: '/vocabulary-trainer',
  categoryDetail: '/vocabulary-trainer/[id]',
  library: '/vocabulary-trainer/library',
  practice: '/vocabulary-trainer/[id]/levels/[levelId]/practice',
} as const

export const WORD_PRACTICE_AUDIO_AUTOPLAY_DELAY_MS = 2 * 1000
export const WORD_PRACTICE_AUTO_START_DELAY_MS = 3 * 1000
export const WORD_PRACTICE_ANSWERING_MAX_DURATION_MS = 10 * 1000
export const WORD_PRACTICE_RECORD_AUDIO_SILENCE_TIMEOUT_MS = 1 * 1000
export const WORD_PRACTICE_RETRY_DELAY_MS = 3 * 1000
export const WORD_PRACTICE_GO_NEXT_DELAY_MS = 2 * 1000
export const WORD_PRACTICE_ATTEMPT_MAX = 5

export const SENTENCE_PICKING_PRACTICE_AUTO_START_DELAY_MS = 3 * 1000
3 * 1000
export const SENTENCE_PICKING_PRACTICE_ANSWERING_MAX_DURATION_MS = 20 * 1000
export const SENTENCE_PICKING_PRACTICE_RECORD_AUDIO_SILENCE_TIMEOUT_MS =
  1 * 1000
export const SENTENCE_PICKING_PRACTICE_RETRY_DELAY_MS = 3 * 1000
export const SENTENCE_PICKING_PRACTICE_GO_NEXT_DELAY_MS = 2 * 1000
export const SENTENCE_PICKING_PRACTICE_ATTEMPT_MAX = 3

export const WORD_SPELLING_PRACTICE_AUTO_START_DELAY_MS = 3 * 1000
export const WORD_SPELLING_PRACTICE_ANSWERING_MAX_DURATION_MS = 20 * 1000
export const WORD_SPELLING_PRACTICE_RECORD_AUDIO_SILENCE_TIMEOUT_MS = 1 * 1000
export const WORD_SPELLING_PRACTICE_RETRY_DELAY_MS = 3 * 1000
export const WORD_SPELLING_PRACTICE_GO_NEXT_DELAY_MS = 2 * 1000
export const WORD_SPELLING_PRACTICE_ATTEMPT_MAX = 3

export const SentencePickingPractices = {
  WordUsage: {
    key: 'WordUsage',
    // recordAudioMaxDurationMs:
    //   SENTENCE_PICKING_PRACTICE_ANSWERING_MAX_DURATION_MS,
    apiKey: 'usage',
  },
  WordSpelling1: {
    key: 'WordSpelling1',
    // recordAudioMaxDurationMs:
    //   SENTENCE_PICKING_PRACTICE_ANSWERING_MAX_DURATION_MS,
    apiKey: 'spelling',
  },
  WordSpelling2: {
    key: 'WordSpelling2',
    // recordAudioMaxDurationMs:
    //   SENTENCE_PICKING_PRACTICE_ANSWERING_MAX_DURATION_MS,
    apiKey: 'spelling',
  },
} as const

export type SentencePickingPracticeKeys =
  (typeof SentencePickingPractices)[keyof typeof SentencePickingPractices]['key']

export const Tasks = {
  WordPronunciation: { taskKey: 'task_1', taskId: 1, order: 1 },
  [SentencePickingPractices.WordUsage.key]: {
    taskKey: 'task_4',
    taskId: 4,
    order: 2,
  },
  [SentencePickingPractices.WordSpelling1.key]: {
    taskKey: 'task_2',
    taskId: 2,
    order: 3,
  },
  [SentencePickingPractices.WordSpelling2.key]: {
    taskKey: 'task_3',
    taskId: 3,
    order: 4,
  },
  WordDictation: { taskKey: 'task_5', taskId: 5, order: 5 },
} as const

export type TaskStatusPassed = 'Pass'
export type TaskStatusFailed = 'Fail'

export const TaskStatus = {
  Passed: 'Pass',
  Failed: 'Fail',
  Skipped: 'Skip',
} as const

export const SidePanelScoreDefn = {
  Fluency: { dataKey: 'FluencyScore', label: 'Fluency', order: 1 },
  Accuracy: { dataKey: 'AccuracyScore', label: 'Accuracy', order: 2 },
  Completeness: {
    dataKey: 'CompletenessScore',
    label: 'Completeness',
    order: 3,
  },
  Intonation: { dataKey: 'ProsodyScore', label: 'Intonation', order: 4 },
} as const

export const sidePanelScoreDefns = Object.entries(SidePanelScoreDefn)
  .map(([k, v]) => {
    return {
      ...v,
      key: k,
    }
  })
  .toSorted((a, b) => a.order - b.order)

export const WordPronunciationTaskInfoDefn = {
  Definition: {
    dataKey: 'explanations',
    dataItemKeyPrefix: 'explanation',
    label: 'Definition',
    order: 1,
  },
  ExampleSentence: {
    dataKey: 'exampleSentences',
    dataItemKeyPrefix: 'exampleSentence',
    label: 'Example Sentence',
    order: 2,
  },
  AdditionalInfo: {
    dataKey: 'addInfo',
    dataItemKeyPrefix: 'addInfo',
    label: 'Additional Info',
    order: 3,
  },
} as const

export const wordPronunciationTaskInfoDefns = Object.entries(
  WordPronunciationTaskInfoDefn,
)
  .map(([k, v]) => {
    return {
      ...v,
      key: k,
    }
  })
  .toSorted((a, b) => a.order - b.order)

export const SettingPracticeAutoStartAnswering = {
  Active: {
    value: true,
    label: 'Auto-Start Answering',
    order: 2,
  },
  Inactive: {
    value: false,
    label: 'Manual Answering (Click to Start)',
    order: 1,
    default: true,
  },
} as const

export const SettingPracticeAutoStartAnsweringOptions = Object.entries(
  SettingPracticeAutoStartAnswering,
)
  .map(([k, v]) => {
    return {
      ...v,
      key: k,
    }
  })
  .toSorted((a, b) => a.order - b.order)

export const RoundResultScoreDefn = {
  Fluency: { dataKey: 'fluency', label: 'Fluency', order: 1 },
  Accuracy: { dataKey: 'accuracy', label: 'Accuracy', order: 2 },
  Completeness: {
    dataKey: 'completeness',
    label: 'Completeness',
    order: 3,
  },
  Intonation: { dataKey: 'intonation', label: 'Intonation', order: 4 },
} as const

export const roundResultScoreDefns = Object.entries(RoundResultScoreDefn)
  .map(([k, v]) => {
    return {
      ...v,
      key: k,
    }
  })
  .toSorted((a, b) => a.order - b.order)

export const categoryType = {
  Free: 'Free',
  Premium: 'Premium',
}
