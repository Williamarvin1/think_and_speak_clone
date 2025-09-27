import { format, subDays, subMonths, subYears, subWeeks } from 'date-fns'

export const tabsDefn = {
  Courses: { key: 'Conversation Role-Play', label: 'Conversation Role-Play' },
  Scripts: { key: 'Scripts', label: 'Scripts' },
  VocabBank: { key: 'Vocabulary Trainer', label: 'Vocabulary Trainer' },
}

const dateCurrent = new Date()
export const formatDate = `yyyy-MM-dd'T'HH:mm:ss`
export const dateCurrentText = format(dateCurrent, formatDate)

export const optionsTimeRange = [
  {
    value: 'Past Week',
    data: {
      startDate: format(subWeeks(dateCurrent, 1), formatDate),
    },
  },
  {
    value: 'Past 2 Weeks',
    data: {
      startDate: format(subWeeks(dateCurrent, 2), formatDate),
    },
  },
  {
    value: 'Past Month',
    data: {
      startDate: format(subMonths(dateCurrent, 1), formatDate),
    },
  },
  {
    value: 'Past 3 Months',
    data: {
      startDate: format(subMonths(dateCurrent, 3), formatDate),
    },
  },
  {
    value: 'Past 6 Months',
    data: {
      startDate: format(subMonths(dateCurrent, 6), formatDate),
    },
  },
  {
    value: 'Past Year',
    data: {
      startDate: format(subYears(dateCurrent, 1), formatDate),
    },
  },
]
