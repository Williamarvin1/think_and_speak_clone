import { ListRequestSort } from '~/api/call/type'

export interface LessonState {
  [k: string]: any
  listData: ListItem[]
  listFiltering: {
    time: any
    practiceStatus: any
  }
  listSorting: ListRequestSort
  listPagination: Pagination
  refreshList: boolean
}

export type ListItem = {
  [k: string]: any
  id: number
  createTime: string
  updateTime: string
  courseId: number
  refCourseId: number
  refId: number
  name: string
  sequence: number
  type: string
  locale: string
  audioVoice: string
  description: string
  gifUrl: string
  status: string
  practiceCount: number | null
  practiceStatus: string
  archivedWords?: number
  wrongWords?: number
  isLastPractice?: boolean
  maxAttempts?: number
}

export interface Pagination {
  current: number
  pageSize: number
  pageSizes: number[]
  total: number
}
