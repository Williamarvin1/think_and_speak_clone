import {
  Action,
  combineReducers,
  configureStore,
  ThunkAction,
} from '@reduxjs/toolkit'
import { persistReducer, persistStore } from 'reduxjs-toolkit-persist'
import storage from 'reduxjs-toolkit-persist/lib/storage'
import userSlice from './user/userSlice'
import exerciseSlice from './exercise/slice'
import appStudentPlatformSlice from './appStudentPlatform/slice'
import wordsSlice from './words/slice'
import scriptsSlice from './scripts/slice'
import lessonSlice from './lesson/slice'
import courseSlice from './course/slice'
import appCmsSlice from './appCms/slice'
import cmsLessonSlice from './cmsLesson/slice'
import cmsUserSlice from './cmsUser/slice'
import chatAISlice from './chatAI/slice'
import tourSlice from './tour/slice'
import cmsOrderSlice from './cmsOrder/slice'
import vocabBankSlice from '~/pageComponents/vocab-bank/slice'
import cmsProgressReportSlice from './cmsProgressReport/slice'
import progressReportSlice, {
  progressReportNamespace,
} from '~/pageComponents/progress-report/slice'
import thinkAndSpeakSlice, {
  namespace as thinkAndSpeakNamespace,
} from '~/pageComponents/think-and-speak/slice'
import liveTranslationSlice, {
  liveTranslationNamespace,
} from '~/pageComponents/live-translation/slice'

const rootPersistConfig = {
  key: 'root',
  storage, // must align the storage with aad, using local storage
  whitelist: ['user'],
}

const userPersistConfig = {
  key: 'user',
  storage,
}

const rootReducer = combineReducers({
  user: persistReducer(userPersistConfig, userSlice),
  exercise: exerciseSlice,
  appStudentPlatform: appStudentPlatformSlice,
  words: wordsSlice,
  scripts: scriptsSlice,
  lesson: lessonSlice,
  course: courseSlice,
  chatAI: chatAISlice,
  appCms: appCmsSlice,
  cmsLesson: cmsLessonSlice,
  cmsUser: cmsUserSlice,
  tour: tourSlice,
  cmsOrder: cmsOrderSlice,
  vocabBank: vocabBankSlice,
  cmsProgressReport: cmsProgressReportSlice,
  [progressReportNamespace]: progressReportSlice,
  [thinkAndSpeakNamespace]: thinkAndSpeakSlice,
  [liveTranslationNamespace]: liveTranslationSlice,
})

export type AppState = ReturnType<typeof rootReducer>

export function makeStore() {
  return configureStore({
    reducer: persistReducer(rootPersistConfig, rootReducer),
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: false,
      }),
  })
}

const store = makeStore()
export const persistor = persistStore(store)

export type AppDispatch = typeof store.dispatch

export type AppThunk<ReturnType = void> = ThunkAction<
  ReturnType,
  AppState,
  unknown,
  Action<string>
>

export default store
