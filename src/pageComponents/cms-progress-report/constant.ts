export const PAGE_TITLE = 'Student Progress'

export const timeMode = {
  ExactDate: {
    value: 'ExactDate',
    label: 'Exact date',
    helper: 'View data from the specific day you select.',
  },
  TimeRange: {
    value: 'TimeRange',
    label: 'Time range',
    helper: 'View data aggregated over the entire selected period.',
  },
}

export const optionsTimeMode = Object.entries(timeMode).map(([k, v]) => ({
  ...v,
  key: k,
}))
