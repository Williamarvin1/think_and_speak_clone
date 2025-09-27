import { ListRequestSort } from '~/api/call/type'

export interface CourseState {
  [k: string]: any
  listData: ListItem[]
  listFiltering: {}
  listSorting: ListRequestSort
  listPagination: Pagination
  refreshList: boolean
}

export type ListItem = {
  cardImageUrl: null
  code: null
  createTime: null | string
  description: null | string
  fromType: string
  id: number
  keywords: null
  name: string
  practiceCount: number | null
  practiceStatus: string
  refId: number
  subtitle: null
  type: null
  updateTime: string
  [property: string]: any
}

export interface Pagination {
  current: number
  pageSize: number
  pageSizes: number[]
  total: number
}
