import { capitalize } from 'lodash'
import { format, subDays, subMonths, subYears, subWeeks } from 'date-fns'
import { SortOrder } from '~/api/call/type'
import { PracticeWord } from '~/redux/words/type'
import { localeZhCN, localeEn, localeZhHK } from './speakExercise'

export const wordList = [
  {
    id: 13,
    userId: 1871027909176938500,
    vocabulary: 'morning',
    partOfSpeech: 'Noun',
    audioUrl: 'WordRecording/morning/d474a1af-ae28-41f4-880c-d122efab5470.wav',
    lastScore: 0,
    lastPractice: '2025-01-09T15:20:45',
    practiceCount: 0,
    contentIds: [1],
    practices: [],
    contents: [
      {
        id: 1,
        refId: 59975563,
        name: 'Speak Exercise (Sprint 1)',
      },
    ],
  },
  {
    id: 12,
    userId: 1871027909176938500,
    vocabulary: 'child',
    partOfSpeech: 'Noun',
    audioUrl: 'WordRecording/child/672c65c3-37ff-457d-9a1a-963218a6a33c.wav',
    lastScore: 0,
    lastPractice: '2025-01-09T15:20:43',
    practiceCount: 0,
    contentIds: [1],
    practices: [],
    contents: [
      {
        id: 1,
        refId: 59975563,
        name: 'Speak Exercise (Sprint 1)',
      },
    ],
  },
  {
    id: 11,
    userId: 1871027909176938500,
    vocabulary: 'park',
    partOfSpeech: 'Noun',
    audioUrl: 'WordRecording/park/bac6706a-af99-4a69-821f-9a6460a61b4b.wav',
    lastScore: 0,
    lastPractice: '2025-01-09T15:20:41',
    practiceCount: 0,
    contentIds: [1],
    practices: [],
    contents: [
      {
        id: 1,
        refId: 59975563,
        name: 'Speak Exercise (Sprint 1)',
      },
    ],
  },
  {
    id: 10,
    userId: 1871027909176938500,
    vocabulary: 'lake',
    partOfSpeech: 'Noun',
    audioUrl: 'WordRecording/lake/7ece7bd9-7d59-4221-b025-a0abf007463e.wav',
    lastScore: 0,
    lastPractice: '2025-01-09T15:20:40',
    practiceCount: 0,
    contentIds: [1],
    practices: [],
    contents: [
      {
        id: 1,
        refId: 59975563,
        name: 'Speak Exercise (Sprint 1)',
      },
    ],
  },
  {
    id: 9,
    userId: 1871027909176938500,
    vocabulary: 'serene',
    partOfSpeech: 'Adjective',
    audioUrl: 'WordRecording/serene/788591e1-3909-49bb-9b93-f8720c074f9c.wav',
    lastScore: 0,
    lastPractice: '2025-01-09T15:20:38',
    practiceCount: 0,
    contentIds: [1],
    practices: [],
    contents: [
      {
        id: 1,
        refId: 59975563,
        name: 'Speak Exercise (Sprint 1)',
      },
    ],
  },
  {
    id: 8,
    userId: 1871027909176938500,
    vocabulary: 'when',
    partOfSpeech: 'Adverb',
    audioUrl: 'WordRecording/when/ace7218b-1aee-4007-bf0b-2aff6ea2c4a6.wav',
    lastScore: 0,
    lastPractice: '2025-01-09T15:20:36',
    practiceCount: 0,
    contentIds: [1],
    practices: [],
    contents: [
      {
        id: 1,
        refId: 59975563,
        name: 'Speak Exercise (Sprint 1)',
      },
    ],
  },
  {
    id: 7,
    userId: 1871027909176938500,
    vocabulary: 'playing',
    partOfSpeech: 'Verb',
    audioUrl: 'WordRecording/playing/75ac6614-d75e-4e27-85ad-aaa1627a5407.wav',
    lastScore: 0,
    lastPractice: '2025-01-09T15:20:34',
    practiceCount: 0,
    contentIds: [1],
    practices: [],
    contents: [
      {
        id: 1,
        refId: 59975563,
        name: 'Speak Exercise (Sprint 1)',
      },
    ],
  },
  {
    id: 6,
    userId: 1871027909176938500,
    vocabulary: 'was',
    partOfSpeech: 'Verb',
    audioUrl: 'WordRecording/was/3b3c89b7-cad6-45e5-a20b-c5353779e4b2.wav',
    lastScore: 0,
    lastPractice: '2025-01-09T15:20:33',
    practiceCount: 0,
    contentIds: [1],
    practices: [],
    contents: [
      {
        id: 1,
        refId: 59975563,
        name: 'Speak Exercise (Sprint 1)',
      },
    ],
  },
  {
    id: 5,
    userId: 1871027909176938500,
    vocabulary: 'in',
    partOfSpeech: 'Adposition',
    audioUrl: 'WordRecording/in/cdb24513-40c8-4436-94a0-02b068cb358d.wav',
    lastScore: 0,
    lastPractice: '2025-01-09T15:20:31',
    practiceCount: 0,
    contentIds: [1],
    practices: [],
    contents: [
      {
        id: 1,
        refId: 59975563,
        name: 'Speak Exercise (Sprint 1)',
      },
    ],
  },
  {
    id: 4,
    userId: 1871027909176938500,
    vocabulary: 'the',
    partOfSpeech: 'Determiner',
    audioUrl: 'WordRecording/the/79c01fa0-a6b4-4187-87bf-d47f215fa04a.wav',
    lastScore: 0,
    lastPractice: '2025-01-09T15:20:29',
    practiceCount: 0,
    contentIds: [1],
    practices: [],
    contents: [
      {
        id: 1,
        refId: 59975563,
        name: 'Speak Exercise (Sprint 1)',
      },
    ],
  },
]

export const wordDetail = {
  id: 13,
  userId: 1871027909176938500,
  vocabulary: 'morning',
  partOfSpeech: 'Noun',
  audioUrl:
    'https://speaking-exercise.s3.ap-southeast-1.amazonaws.com/WordRecording/morning/d474a1af-ae28-41f4-880c-d122efab5470.wav?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20250109T072917Z&X-Amz-SignedHeaders=host&X-Amz-Credential=AKIATBRPQDEOA7T7PA6O%2F20250109%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Expires=3600&X-Amz-Signature=59823275d1b4d417bf5325bc3ab6aad67128fdd38a3885ad67a2cb3b2957ca47',
  lastScore: 0,
  lastPractice: '2025-01-09T15:20:45',
  practiceCount: 0,
  contentIds: [1],
  practices: [],
  contents: [
    {
      id: 1,
      refId: 59975563,
      name: 'Speak Exercise (Sprint 1)',
    },
  ],
}

export const PART_OF_SPEECH = {
  VERB: {
    value: 'verb',
    label: '動詞',
    labelI18N: {
      [localeZhHK]: '動詞',
      [localeZhCN]: '动词',
    },
  },
  NOUN: {
    value: 'noun',
    label: '名詞',
    labelI18N: {
      [localeZhHK]: '名詞',
      [localeZhCN]: '名词',
    },
  },
  ADJECTIVE: {
    value: 'adjective',
    label: '形容詞',
    labelI18N: {
      [localeZhHK]: '形容詞',
      [localeZhCN]: '形容词',
    },
  },
  ADVERB: {
    value: 'adverb',
    label: '副詞',
    labelI18N: {
      [localeZhHK]: '副詞',
      [localeZhCN]: '副词',
    },
  },
}

const dateCurrent = new Date()
const formatDate = `yyyy-MM-dd'T'HH:mm:ss`
const dateCurrentText = format(dateCurrent, formatDate)
export const optionsWordListFilterFormTime = [
  {
    label: '1 Week',
    data: {
      startDate: format(subWeeks(dateCurrent, 1), formatDate),
      endDate: dateCurrentText,
    },
  },
  {
    label: '2 Weeks',
    data: {
      startDate: format(subWeeks(dateCurrent, 2), formatDate),
      endDate: dateCurrentText,
    },
  },
  {
    label: '1 Month',
    data: {
      startDate: format(subMonths(dateCurrent, 1), formatDate),
      endDate: dateCurrentText,
    },
  },
  {
    label: '3 Months',
    data: {
      startDate: format(subMonths(dateCurrent, 3), formatDate),
      endDate: dateCurrentText,
    },
  },
  {
    label: 'Half Year',
    data: {
      startDate: format(subMonths(dateCurrent, 6), formatDate),
      endDate: dateCurrentText,
    },
  },
  {
    label: 'More Than Half Year',
    data: {
      startDate: null,
      endDate: format(subMonths(dateCurrent, 6), formatDate),
    },
  },
]

export const optionsWordListFilterFormScore = [
  { label: '> 80', data: { minScore: 80, maxScore: 100 } },
  { label: '61 - 80', data: { minScore: 60, maxScore: 80 } },
  { label: '51 - 60', data: { minScore: 50, maxScore: 60 } },
  { label: '31 - 50', data: { minScore: 30, maxScore: 50 } },
  { label: '< 30', data: { minScore: -1, maxScore: 30 } },
]

export const optionsWordListFilterFormCategory = Object.values(
  PART_OF_SPEECH,
).map(({ value }) => ({
  value: capitalize(value),
  label: capitalize(value),
}))

export const optionsWordListSorting = [
  {
    label: 'Newest',
    sort: { sortField: 'createTime', sortOrder: SortOrder.DESC },
  },
  {
    label: 'Oldest',
    sort: { sortField: 'createTime', sortOrder: SortOrder.ASC },
  },
]

export const optionsWordDetailPracticeListSorting = [
  {
    label: 'Newest',
    sort: { sortField: 'practiceTime', sortOrder: SortOrder.DESC },
  },
  {
    label: 'Oldest',
    sort: { sortField: 'practiceTime', sortOrder: SortOrder.ASC },
  },
]

export const WORD_TYPE_ARCHIVED = 'archived'
export const WORD_TYPE_ARCHIVED_SCORE_MIN = 80

export const WORD_COLLECT_SCORE_MAX = 50

export const listDataTouring: Partial<PracticeWord>[] = [
  {
    id: 21,
    createTime: '2025-04-11T14:03:45',
    updateTime: '2025-04-11T14:03:45',
    userId: 615,
    vocabulary: 'content',
    partOfSpeech: 'Noun',
    dictionaryId: 0,
    status: 'Fail',
    bestScore: 6,
    lastPractice: '2025-04-11T14:03:45',
    contentIds: [88],
    practices: [
      {
        score: 6,
        audioUrl:
          'UserWordRecording/content/content/f562c002-08ca-4cef-b412-a3e85728ed6d.wav',
        costSecond: null,
        practiceTime: '2025-04-11T06:03:44',
        phonemeScores: [],
        userSentenceId: null,
      },
    ],
    audioUrl: null,
    contents: [
      {
        id: 88,
        refId: 1,
        sequence: 1,
        name: 'Planning a Short Speech 計劃一場簡短的演講',
      },
    ],
    practiceCount: 1,
  },
  {
    id: 18,
    createTime: '2025-04-10T15:51:28',
    updateTime: '2025-04-10T15:51:28',
    userId: 615,
    vocabulary: 'establish',
    partOfSpeech: 'Verb',
    dictionaryId: 1,
    status: 'Fail',
    bestScore: 29,
    lastPractice: '2025-04-10T15:51:28',
    contentIds: [89],
    practices: [
      {
        score: 29,
        audioUrl:
          'UserWordRecording/establish/establish/f8228e55-df57-4038-898b-9f90ccb2bc5f.wav',
        costSecond: null,
        practiceTime: '2025-04-10T07:51:28',
        phonemeScores: [],
        userSentenceId: null,
      },
    ],
    audioUrl: null,
    contents: [
      {
        id: 89,
        refId: 1,
        sequence: 2,
        name: 'Powering Up Your Voice and Body Language 增強你的聲音與肢體語言',
      },
    ],
    practiceCount: 1,
  },
  {
    id: 17,
    createTime: '2025-04-10T12:06:59',
    updateTime: '2025-04-10T12:06:59',
    userId: 615,
    vocabulary: 'repetitive',
    partOfSpeech: 'Adjective',
    dictionaryId: 0,
    status: 'Fail',
    bestScore: 3,
    lastPractice: '2025-04-10T12:06:59',
    contentIds: [96],
    practices: [
      {
        score: 3,
        audioUrl:
          'UserWordRecording/repetitive/repetitive/9886d86e-3383-45a4-bea3-033d5d96219c.wav',
        costSecond: null,
        practiceTime: '2025-04-10T04:06:59',
        phonemeScores: [],
        userSentenceId: null,
      },
    ],
    audioUrl: null,
    contents: [
      {
        id: 96,
        refId: 1,
        sequence: 9,
        name: 'Organizing your Ideas through Signposting 透過「標誌語」（Signposting）組織你的想法',
      },
    ],
    practiceCount: 1,
  },
]

export const recordingDurationMaxMs = 1000 * 10
