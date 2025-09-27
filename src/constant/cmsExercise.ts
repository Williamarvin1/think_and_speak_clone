import { format, subDays, subMonths, subYears, subWeeks } from 'date-fns'

const dateCurrent = new Date()
export const formatDate = `yyyy-MM-dd'T'HH:mm:ss`
export const dateCurrentText = format(dateCurrent, formatDate)
export const optionsProgressSchoolClassTimeRangeFilter = [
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

export const optionsProgressSchoolStudentTimeRangeFilter = [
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
