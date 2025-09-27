import * as yup from 'yup'

import { format, subDays, subMonths, subYears, subWeeks } from 'date-fns'
import { SortOrder } from '~/api/call/type'
import { ListItem } from '~/redux/course/types'
import imgTutorial1 from '~/assets/images/tutorial/course-cover-debate-level-1.png'
import imgTutorial2 from '~/assets/images/tutorial/course-cover-debate-level-2.jpg'

type FormField<T> = {
  field: T
  isDisabled: boolean
  isRequired: boolean
  fieldType?: 'text' | 'number'
}

export enum CourseDetailInputField {
  'code' = 'code',
  'name' = 'name',
  'sum' = 'sum',
}

export type CourseDetailInputForm = {
  [CourseDetailInputField.code]: string
  [CourseDetailInputField.name]: string
  [CourseDetailInputField.sum]: string
}

export const CourseDetailInputFormResolver = yup.object().shape({
  [CourseDetailInputField.code]: yup.string(),
  [CourseDetailInputField.name]: yup.string(),
  [CourseDetailInputField.sum]: yup.string(),
})

export const courseDetailInputFields: FormField<CourseDetailInputField>[] = [
  {
    field: CourseDetailInputField.code,
    isDisabled: false,
    isRequired: false,
  },
  {
    field: CourseDetailInputField.name,
    isDisabled: false,
    isRequired: true,
    fieldType: 'text',
  },
  {
    field: CourseDetailInputField.sum,
    isDisabled: false,
    isRequired: true,
    fieldType: 'text',
  },
]

export const CourseDetail = {
  id: 2630125,
  name: 'Testing Course for IT team',
  slug: 'testing-course-for-it-team',
  subtitle: null,
  product_id: 2830891,
  description: null,
  intro_video_youtube: null,
  contact_information: null,
  keywords: null,
  duration: null,
  banner_image_url: '/assets/tenant/default-course-banner.jpg',
  course_card_image_url: '/assets/defaults/default-product-card.png',
  intro_video_wistia_identifier: null,
  administrator_user_ids: [],
  user_id: 96785025,
  reviews_enabled: false,
  instructor_id: 862827,
  chapter_ids: [12007048],
  course_card_text: null,
}

const dateCurrent = new Date()
const formatDate = `yyyy-MM-dd'T'HH:mm:ss`
const dateCurrentText = format(dateCurrent, formatDate)
export const optionsCourseListFilterFormTime = [
  {
    label: '1 Week',
    data: {
      practiceStartDate: format(subWeeks(dateCurrent, 1), formatDate),
      practiceEndDate: dateCurrentText,
    },
  },
  {
    label: '2 Weeks',
    data: {
      practiceStartDate: format(subWeeks(dateCurrent, 2), formatDate),
      practiceEndDate: dateCurrentText,
    },
  },
  {
    label: '1 Month',
    data: {
      practiceStartDate: format(subMonths(dateCurrent, 1), formatDate),
      practiceEndDate: dateCurrentText,
    },
  },
  {
    label: '3 Months',
    data: {
      practiceStartDate: format(subMonths(dateCurrent, 3), formatDate),
      practiceEndDate: dateCurrentText,
    },
  },
  {
    label: 'Half Year',
    data: {
      practiceStartDate: format(subMonths(dateCurrent, 6), formatDate),
      practiceEndDate: dateCurrentText,
    },
  },
  {
    label: 'More Than Half Year',
    data: {
      practiceStartDate: null,
      practiceEndDate: format(subMonths(dateCurrent, 6), formatDate),
    },
  },
]

export const COURSE_PRACTICE_STATUS = {
  NOT_STARTED: { value: 'NotStarted', label: 'Not yet start' },
  NOT_OVER_YET: { value: 'NotOverYet', label: 'Not yet finish' },
  PRACTICED: { value: 'Practiced', label: 'Practiced' },
}

export const optionsCourseListFilterFormPracticeStatus = Object.values(
  COURSE_PRACTICE_STATUS,
)

export const optionsCourseListSorting = [
  {
    label: 'Most recently practiced',
    sort: { sortField: 'updateTime', sortOrder: SortOrder.DESC },
  },
  {
    label: 'Least recently practiced',
    sort: { sortField: 'updateTime', sortOrder: SortOrder.ASC },
  },
]

export const listDataTouring: Partial<ListItem>[] = [
  {
    id: 1,
    name: 'Debate Level 1',
    //@ts-ignore
    cardImageUrl: imgTutorial1,
  },
  {
    id: 2,
    name: 'Debate Level 2',
    //@ts-ignore
    cardImageUrl: imgTutorial2,
  },
]
