import {
  localeEn,
  localeZhHK,
  sentenceTranslationOptions,
  voiceSpeedDefault,
  voiceSpeedOptions,
} from '~/constant/speakExercise'
import {
  SettingPracticeAutoStartAnsweringOptions,
  WordPronunciationTaskInfoDefn,
} from '../vocab-bank/constant'

export const PAGE_TITLE = 'Settings'

const routePrefix = '/settings'
const routePrefixVocabBank = routePrefix + '/vocabulary-trainer'

export const RoutePatterns = {
  settings: routePrefix,
  vocabBankTranslation: routePrefixVocabBank + '/translation',
  vocabBankPronunciation: routePrefixVocabBank + '/pronunciation',
  vocabBankSession: routePrefixVocabBank + '/session',
  vocabBankTask: routePrefixVocabBank + '/task',
} as const

export const VocabBankSettingKey = 'VocabBankSettings'

export const vocabBankPronunciationDefn = {
  word: {
    name: 'wordPronunciation',
    label: 'Word Pronunciation',
    description: 'Auto-read individual vocabulary words',
    relatedKey: 'wordPronunciation',
  },
  definition: {
    name: 'wordDefinition',
    label: 'Definition',
    description: 'Auto-read individual vocabulary words',
    relatedKey: WordPronunciationTaskInfoDefn.Definition.dataItemKeyPrefix,
  },
  example: {
    name: 'wordExample',
    label: 'Example Sentence',
    description: 'Auto-read individual vocabulary words',
    relatedKey: WordPronunciationTaskInfoDefn.ExampleSentence.dataItemKeyPrefix,
  },
  // explanation: {
  //   name: 'wordExplanation',
  //   label: 'Explanation',
  //   description: 'Auto-read individual vocabulary words',
  // },
  additional: {
    name: 'wordAdditional',
    label: 'Additional Info',
    description: 'Auto-read individual vocabulary words',
    relatedKey: WordPronunciationTaskInfoDefn.AdditionalInfo.dataItemKeyPrefix,
  },
} as const

type PracticeWordsOption = {
  value: number
  label: string
  default?: boolean
}

export const vocabBankSessionDefn = {
  practiceWords: {
    name: 'practiceWords',
    label: 'Number of Words per Practice',
    description: 'Select how many new words to learn each session',
    options: [
      { value: 5, label: '5 words', default: true },
      { value: 10, label: '10 words' },
      { value: 15, label: '15 words' },
      { value: 20, label: '20 words' },
    ] as PracticeWordsOption[],
    dataKey: 'wordNum',
  },
  includeWordsFromPreviousPractice: {
    name: 'includeWordsFromPreviousPractice',
    label: 'Include Words from Previous Practice',
    description: 'Include previously practiced words in the next session',
    default: false,
  },
} as const

export const vocabBankTaskDefn = {
  wordInfo: {
    name: 'wordInfo',
    label: 'Vocab Guide',
    description: 'Show word information before answering',
  },
  wordUsage: {
    name: 'wordUsage',
    label: 'Vocab Usage M.C. Quiz',
    description: 'Choose the correct usage sentence',
  },
  wordSpelling: {
    name: 'wordSpelling',
    label: 'Spelling M.C. Quiz',
    description: 'Choose the correct spelling from multiple options',
  },
  wordDictation: {
    name: 'wordDictation',
    label: 'Dictation Exercise',
    description: 'Listen and type the word you hear',
  },
} as const

export const VocabBankSettings = {
  // ShowTranslation: {
  //   label: 'Show Translation',
  //   initialValue: (
  //     sentenceTranslationOptions.find((option) => option.i18n) ||
  //     sentenceTranslationOptions.find((option) => !option.i18n)
  //   )?.value,
  // },
  AutoPronunciation: {
    label: 'Auto Pronunciation',
    initialValue: Object.fromEntries(
      Object.entries(vocabBankPronunciationDefn).map(([k, v]) => [
        v.name,
        true,
      ]),
    ),
  },
  PracticeSessionSetup: {
    label: 'Practice Session Setup',
    initialValue: {
      [vocabBankSessionDefn.practiceWords.name]:
        vocabBankSessionDefn.practiceWords.options.find(
          (option) => !!option.default,
        )?.value,
      [vocabBankSessionDefn.includeWordsFromPreviousPractice.name]:
        vocabBankSessionDefn.includeWordsFromPreviousPractice.default,
    },
  },
  PracticeQuizTypes: {
    label: 'Practice Quiz Types',
    initialValue: Object.fromEntries(
      Object.entries(vocabBankTaskDefn).map(([k, v]) => [v.name, true]),
    ),
  },
  AutoStartAnswering: {
    label: 'Auto-Start Answering',
    initialValue: SettingPracticeAutoStartAnsweringOptions.find(
      (option) => 'default' in option && !!option.default,
    )?.value,
  },
} as const

export type VocabBankSettingsInitial = Record<
  keyof typeof VocabBankSettings,
  (typeof VocabBankSettings)[keyof typeof VocabBankSettings]['initialValue']
>

export const vocabBankSettingsInitial = Object.fromEntries(
  Object.entries(VocabBankSettings).map(([k, v]) => [k, v.initialValue]),
) as VocabBankSettingsInitial

export const VocabularyTrainerMode = {
  General: { value: 'General', label: 'General' },
  Challenger: { value: 'Challenge', label: 'Challenger' },
}

export const vocabularyTrainerModeOptions = Object.entries(
  VocabularyTrainerMode,
).map(([k, v]) => ({ ...v, key: k }))

export const formDefnSettingGlobal = {
  exerciseTranslation: {
    key: 'locale',
    label: 'Show Translation',
    defaultValue: localeZhHK,
    placeholder: '',
    type: 'select',
    options: sentenceTranslationOptions.map((option) => {
      if (localeEn !== option.value) {
        return option
      }
      return { ...option, label: `Don't show` }
    }),
  },
  exerciseVoiceSpeed: {
    key: 'audioSpeed',
    label: `Teacher's reading speed`,
    defaultValue: voiceSpeedDefault,
    placeholder: '',
    type: 'select',
    options: voiceSpeedOptions,
  },
  vocabBankSessionPracticeWords: {
    key: vocabBankSessionDefn.practiceWords.dataKey,
    label: vocabBankSessionDefn.practiceWords.label,
    defaultValue: vocabBankSessionDefn.practiceWords.options.find(
      (option) => !!option.default,
    )?.value,
    placeholder: '',
    type: 'select',
    options: vocabBankSessionDefn.practiceWords.options,
  },
  voice: {
    key: 'voiceName',
    label: "Teacher's Voice",
    defaultValue: '',
    placeholder: '',
    type: 'select',
    options: [],
  },
  vocabularyTrainerMode: {
    key: 'vocabMode',
    label: 'Practice Mode',
    // defaultValue: 'default',
    placeholder: '',
    type: 'select',
    options: vocabularyTrainerModeOptions,
  },
}
