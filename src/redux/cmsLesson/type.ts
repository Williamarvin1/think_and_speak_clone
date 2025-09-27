import { ListRequestSort } from '~/api/call/type'
import { LESSON_SENTENCE_ROLE, LESSON_STATUS } from '~/constant/cmsLesson'

export interface CmsLessonState {
  listData: ListItem[]
  listFiltering: {
    name: string | null
    status: string | null
  }
  listSorting: ListRequestSort
  listPagination: Pagination
  reloadList: boolean
  isLoadingList: boolean
  editSentencesMax: number
  add: {
    show: boolean
  }
  edit: {
    show: boolean
    dataId: number | string | null
    dataObj: Lesson | null
  }
  delete: {
    show: boolean
  }
  publish: {
    show: boolean
    dataId: number | string | null
    dataObj: ListItem | null
  }
  import: {
    show: boolean
  }
}

export interface Pagination {
  current: number
  pageSize: number
  pageSizes: number[]
  total: number
}

export interface ListItem {
  id: number
  courseId: number
  refId: number
  refCourseId: number
  sequence: string
  name: string
  courseName: string
  locale: string
  welcome: string | null
  welcomeI18n: { [k: string]: string }
  description: string | null
  descriptionI18n: { [k: string]: string }
  audioVoice: string
  gifUrl: string | null
  status: LESSON_STATUS.DRAFT | LESSON_STATUS.PUBLISHED
  practiceCount: number
  type: string
  createTime: string
  updateTime: string
}

export interface Lesson extends ListItem {
  refCourseId: any
  courseId: number
  sentences: {
    id: number
    createTime: string
    updateTime: string
    courseId: number
    contentId: number
    sequence: number
    lessonRole: string
    syntax: {
      text: string
      beginOffset: number
      dictionaryId: number
      partOfSpeech: string
      lemma: string
    } | null
    text: string
    audioUrl: string | null
    i18n: { [k: string]: string } | null
  }[]
  gifViewUrl: string | null
}

export interface LessonSentence {
  sequence: number
  lessonRole: LESSON_SENTENCE_ROLE
  text: string
  i18n: {
    [k: string]: string
  } | null
}
