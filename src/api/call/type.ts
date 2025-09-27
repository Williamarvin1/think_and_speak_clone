type ListKeywordRequest = {
  keyword?: string
}

type ListPageRequest = {
  page: number
  pageSize: number
}

export enum Order {
  'asc' = 'asc',
  'desc' = 'desc',
}

type ListOrderRequest = {
  orderBy: Order.asc | Order.desc
  sortBy: string
}

export type Subset<K> = {
  [attr in keyof K]?: K[attr] extends object
    ? Subset<K[attr]>
    : K[attr] extends object | null
      ? Subset<K[attr]> | null
      : K[attr] extends object | null | undefined
        ? Subset<K[attr]> | null | undefined
        : K[attr]
}

export type ListKeywordPageRequest = ListKeywordRequest & ListPageRequest
export type ListKeywordOrderRequest = ListKeywordRequest & ListOrderRequest
export type ListFullRequest = ListKeywordRequest &
  ListPageRequest &
  ListOrderRequest

export type ListRequest =
  | ListKeywordRequest
  | ListKeywordPageRequest
  | ListKeywordOrderRequest
  | ListFullRequest

export type ApiResponse<T> = {
  statusCode: number
  error: any
  data: T
}

export type ListResponse<T> = ApiResponse<{
  item: T[]
  total: number
}>

export type ListRequestSort = {
  sortField?: string | null
  sortOrder?: SortOrder | null
}

export enum SortOrder {
  'ASC' = 'ASC',
  'DESC' = 'DESC',
}

export type ListRequestPage = {
  pageNum?: number
  pageSize?: number
}

export type ListResponsePage<T> = ApiResponse<{
  current: number
  pages: number
  records: T[]
  size: number
  total: number
}>
