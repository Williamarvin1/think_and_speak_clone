import { format, subDays, subMonths, subYears, subWeeks } from 'date-fns'
import { SortOrder } from '~/api/call/type'

const dateCurrent = new Date()
const formatDate = `yyyy-MM-dd'T'HH:mm:ss`
const dateCurrentText = format(dateCurrent, formatDate)
export const optionsLessonListFilterFormTime = [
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

export const LESSON_PRACTICE_STATUS = {
  NOT_STARTED: { value: 'NotStarted', label: 'Not yet start' },
  NOT_OVER_YET: { value: 'NotOverYet', label: 'Not yet finish' },
  PRACTICED: { value: 'Practiced', label: 'Practiced' },
}

export const optionsLessonListFilterFormPracticeStatus = Object.values(
  LESSON_PRACTICE_STATUS,
)

export const optionsLessonListSorting = [
  // {
  //   label: 'Most recently practiced',
  //   sort: { sortField: 'practiceTime', sortOrder: SortOrder.DESC },
  // },
  // {
  //   label: 'Least recently practiced',
  //   sort: { sortField: 'practiceTime', sortOrder: SortOrder.ASC },
  // },
  {
    label: 'Easiest',
    sort: { sortField: 'sequence', sortOrder: SortOrder.ASC },
  },
  {
    label: 'Hardest',
    sort: { sortField: 'sequence', sortOrder: SortOrder.DESC },
  },
]
