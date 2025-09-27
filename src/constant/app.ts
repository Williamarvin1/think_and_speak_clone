export const APP_TITLE = 'Think & Speak'
export const APP_TITLE_SHORT = 'Think & Speak'

export const RouteType = {
  Public: 'Public',
  Protected: 'Protected',
  Private: 'Private',
} as const

export type RouteType = (typeof RouteType)[keyof typeof RouteType]

export const TourKeys = {
  Course: 'Course',
  Word: 'Word',
  Script: 'Script',
  AI: 'AI',
  Info: 'Info',
} as const

export type TourKeys = (typeof TourKeys)[keyof typeof TourKeys]

export const MessageType = {
  PaymentStatusUpdate: 'PAYMENT_STATUS_UPDATE',
  UserInteraction: 'USER_INTERACTION',
} as const

export const SubscriptionUsage: {
  [k: string]: { min?: number; max?: number; color: string }
} = {
  ['<1/4']: { max: 1 / 4, color: '#3695E5' },
  ['<1/2']: { max: 2 / 4, color: '#0DC4F2' },
  ['<3/4']: { max: 3 / 4, color: '#1EB844' },
  ['>=4/3']: { min: 3 / 4, color: '#F08400' },
}

export interface RedirectToStudentPlatformParams {
  [k: string]: any
}

export interface RedirectToStudentPlatformInPreviewParams
  extends RedirectToStudentPlatformParams {
  mode: 'preview'
  operatorRole: 'teacher' | string
  ott: string
}

export const RoutePatterns = {
  Dashboard: '/dashboard',
  ThinkAndSpeakCourses: '/video-adventure/courses',
  ThinkAndSpeakPractice: '/video-adventure/courses/[id]/practice',
  SpeakingExerciseInThinkAndSpeak:
    '/course/[courseId]/lesson/[lessonId]/exercise',
  SpeakingExerciseInThinkific: '/exercise',
  SpeakingCoursesDetailLessonList: '/course/[courseId]/lesson',
  SpeakingCoursesList: '/course',
  WrongWordsDetail: '/words/[id]',
  WrongWordsList: '/words',
  VocabularyTrainerPractice:
    '/vocabulary-trainer/[id]/levels/[levelId]/practice',
  VocabularyTrainerLevels: '/vocabulary-trainer/[id]',
  VocabularyTrainerList: '/vocabulary-trainer',
  PersonalizedScriptsDetail: '/scripts/personalize/[id]',
  PersonalizedScriptsList: '/scripts/personalize',
  DailyScript: '/scripts/daily',
  AITutor: '/chat',
  SettingsVocabularyTrainerTranslation:
    '/settings/vocabulary-trainer/translation',
  SettingsVocabularyTrainerPronunciation:
    '/settings/vocabulary-trainer/pronunciation',
  SettingsVocabularyTrainerSession: '/settings/vocabulary-trainer/session',
  SettingsVocabularyTrainerTask: '/settings/vocabulary-trainer/task',
  SettingsVocabularyTrainer: '/settings/vocabulary-trainer',
  Settings: '/settings',
  Billing: '/billing',
  ProgressReport: '/student-progress',
  ProgressReportStudentDetail: '/student-progress/[id]',
  Questionnaire: '/questionnaire',
  LiveTranslation: '/live-translation',
}

export const moduleTrackingDefnPrefixDashboard = 'dashboard'
export const moduleTrackingDefnPrefixThinkAndSpeak = 'thinkAndSpeak'
export const moduleTrackingDefnPrefixSpeaking = 'speaking'
export const moduleTrackingDefnPrefixWrongWords = 'wrongWords'
export const moduleTrackingDefnPrefixVocabularyTrainer = 'vocabularyTrainer'
export const moduleTrackingDefnPrefixPersonalizedScripts = 'personalizedScripts'
export const moduleTrackingDefnPrefixAITutor = 'aiTutor'
export const moduleTrackingDefnPrefixSettings = 'settings'
export const moduleTrackingDefnPrefixBilling = 'billing'

export const moduleTrackingDefnKeyDashboard = moduleTrackingDefnPrefixDashboard
export const moduleTrackingDefnKeySpeakingExerciseInThinkAndSpeak =
  moduleTrackingDefnPrefixSpeaking + 'ExerciseInThinkAndSpeak'
export const moduleTrackingDefnKeySpeakingExerciseInThinkific =
  moduleTrackingDefnPrefixSpeaking + 'ExerciseInThinkific'
export const moduleTrackingDefnKeySpeakingCoursesDetailLessonList =
  moduleTrackingDefnPrefixSpeaking + 'CoursesDetailLessonList'
export const moduleTrackingDefnKeySpeakingCoursesList =
  moduleTrackingDefnPrefixSpeaking + 'CoursesList'
export const moduleTrackingDefnKeyThinkAndSpeakPractice =
  moduleTrackingDefnPrefixThinkAndSpeak + 'Practice'
export const moduleTrackingDefnKeyThinkAndSpeakCoursesList =
  moduleTrackingDefnPrefixThinkAndSpeak + 'CoursesList'
export const moduleTrackingDefnKeyWrongWordsDetail =
  moduleTrackingDefnPrefixWrongWords + 'Detail'
export const moduleTrackingDefnKeyWrongWordsList =
  moduleTrackingDefnPrefixWrongWords + 'List'
export const moduleTrackingDefnKeyVocabularyTrainerPractice =
  moduleTrackingDefnPrefixVocabularyTrainer + 'Practice'
export const moduleTrackingDefnKeyVocabularyTrainerLevels =
  moduleTrackingDefnPrefixVocabularyTrainer + 'Levels'
export const moduleTrackingDefnKeyVocabularyTrainerList =
  moduleTrackingDefnPrefixVocabularyTrainer + 'List'
export const moduleTrackingDefnKeyPersonalizedScriptsDetail =
  moduleTrackingDefnPrefixPersonalizedScripts + 'Detail'
export const moduleTrackingDefnKeyPersonalizedScriptsList =
  moduleTrackingDefnPrefixPersonalizedScripts + 'List'
export const moduleTrackingDefnKeyAITutor = moduleTrackingDefnPrefixAITutor
export const moduleTrackingDefnKeySettings = moduleTrackingDefnPrefixSettings
export const moduleTrackingDefnKeySettingsVocabularyTrainer =
  moduleTrackingDefnPrefixSettings + 'VocabularyTrainer'
export const moduleTrackingDefnKeyBilling = moduleTrackingDefnPrefixBilling
export const moduleTrackingDefnKeyProgressReport = 'adminProgressReport'

export const moduleTrackingDefn = {
  Dashboard: {
    key: moduleTrackingDefnKeyDashboard,
    routePrefixes: [RoutePatterns.Dashboard],
  },
  SpeakingExerciseInThinkAndSpeak: {
    key: moduleTrackingDefnKeySpeakingExerciseInThinkAndSpeak,
    routePrefixes: [RoutePatterns.SpeakingExerciseInThinkAndSpeak],
  },
  SpeakingExerciseInThinkific: {
    key: moduleTrackingDefnKeySpeakingExerciseInThinkific,
    routePrefixes: [RoutePatterns.SpeakingExerciseInThinkific],
  },
  SpeakingCoursesDetailLessonList: {
    key: moduleTrackingDefnKeySpeakingCoursesDetailLessonList,
    routePrefixes: [RoutePatterns.SpeakingCoursesDetailLessonList],
  },
  SpeakingCoursesList: {
    key: moduleTrackingDefnKeySpeakingCoursesList,
    routePrefixes: [RoutePatterns.SpeakingCoursesList],
  },
  ThinkAndSpeakPractice: {
    key: moduleTrackingDefnKeyThinkAndSpeakPractice,
    routePrefixes: [RoutePatterns.ThinkAndSpeakPractice],
  },
  ThinkAndSpeakCoursesList: {
    key: moduleTrackingDefnKeyThinkAndSpeakCoursesList,
    routePrefixes: [RoutePatterns.ThinkAndSpeakCourses],
  },
  wrongWordsDetail: {
    key: moduleTrackingDefnKeyWrongWordsDetail,
    routePrefixes: [RoutePatterns.WrongWordsDetail],
  },
  WrongWordsList: {
    key: moduleTrackingDefnKeyWrongWordsList,
    routePrefixes: [RoutePatterns.WrongWordsList],
  },
  VocabularyTrainerPractice: {
    key: moduleTrackingDefnKeyVocabularyTrainerPractice,
    routePrefixes: [RoutePatterns.VocabularyTrainerPractice],
  },
  VocabularyTrainerLevels: {
    key: moduleTrackingDefnKeyVocabularyTrainerLevels,
    routePrefixes: [RoutePatterns.VocabularyTrainerLevels],
  },
  VocabularyTrainerList: {
    key: moduleTrackingDefnKeyVocabularyTrainerList,
    routePrefixes: [RoutePatterns.VocabularyTrainerList],
  },
  PersonalizedScriptsDetail: {
    key: moduleTrackingDefnKeyPersonalizedScriptsDetail,
    routePrefixes: [RoutePatterns.PersonalizedScriptsDetail],
  },
  PersonalizedScriptsList: {
    key: moduleTrackingDefnKeyPersonalizedScriptsList,
    routePrefixes: [RoutePatterns.PersonalizedScriptsList],
  },
  AITutor: {
    key: moduleTrackingDefnKeyAITutor,
    routePrefixes: [RoutePatterns.AITutor],
  },
  SettingsVocabularyTrainer: {
    key: moduleTrackingDefnKeySettingsVocabularyTrainer,
    routePrefixes: [RoutePatterns.SettingsVocabularyTrainer],
  },
  Settings: {
    key: moduleTrackingDefnKeySettings,
    routePrefixes: [RoutePatterns.Settings],
  },
  Billing: {
    key: moduleTrackingDefnKeyBilling,
    routePrefixes: [RoutePatterns.Billing],
  },
} as const

export const moduleTrackingDefnForAdmin = {
  AdminProgressReport: {
    key: moduleTrackingDefnKeyProgressReport,
    routePrefixes: [RoutePatterns.ProgressReport],
  },
} as const

export type ModuleTrackingDefn = typeof moduleTrackingDefn

/** Copy from CMS /components/Layout/routes/speaking-exercise-routes.tsx, keep in sync */
export const aioPermissionsSpeaking = [
  // {
  //   name: 'Dashboard',
  //   path: '/speaking/dashboard',
  // },
  {
    name: 'User List',
    path: '/speaking/cms-users',
    codes: [93, 94, 95, 96],
  },
  // {
  //   name: 'Student Progress',
  //   path: '/speaking/student-progress',
  // },
  {
    name: 'Order List',
    path: '/speaking/cms-orders',
    codes: [97, 98, 99, 100],
  },
  {
    name: 'Lesson List',
    path: '/speaking/lessons',
    codes: [101, 102, 103, 104],
  },
  // {
  //   name: 'Settings',
  //   path: '/speaking/settings',
  // },
  {
    name: 'Vocabulary Trainer',
    path: '/speaking/vocabulary-trainer',
    codes: [105, 106, 107, 108],
  },
]

export const moduleNameThinkAndSpeak = 'Course Adventure'
export const moduleNameSpeakingExercise = 'Conversation Role-Play'
