import { capitalize } from 'lodash'
import { SortOrder } from '~/api/call/type'

// export const LESSON_STATUS = {
//   DRAFT: { value: 'Draft', label: 'Draft' },
//   PUBLISHED: { value: 'Published', label: 'Published' },
// }

export enum LESSON_STATUS {
  DRAFT = 'Draft',
  PUBLISHED = 'Published',
}

export const optionsLessonStatus = Object.entries(LESSON_STATUS).map(
  ([k, v]) => ({ key: k, value: v, label: v }),
)

export const optionsLessonListSorting = [
  {
    label: 'Latest',
    sort: { sortField: 'id', sortOrder: SortOrder.DESC },
  },
  {
    label: 'Oldest',
    sort: { sortField: 'id', sortOrder: SortOrder.ASC },
  },
]

export enum LESSON_SENTENCE_ROLE {
  TEACHER = 'Teacher',
  STUDENT = 'Student',
}

export const EDIT_SENTENCES_MAX = 100
