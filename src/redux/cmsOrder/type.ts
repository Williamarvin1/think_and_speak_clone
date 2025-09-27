import { ListRequestSort } from '~/api/call/type'

export interface CmsOrderState {
  [k: string]: any
  listData: ListItem[]
  listFiltering: {
    name: any
    status: any
    productId: any
  }
  listSorting: ListRequestSort
  listPagination: Pagination
  reloadList: boolean
  isLoadingList: boolean
}

export interface Pagination {
  current: number
  pageSize: number
  pageSizes: number[]
  total: number
}

export interface Order {
  autoCycle: boolean
  createTime: string
  currency: string
  customerId: string
  cycleCount: number
  email: string
  endDate: string
  firstname: string
  id: number
  lastname: string
  payments: Payment[]
  priceId: string
  productId: number | null
  startDate: string
  status: string
  subscriptionAmount: number
  subscriptionId: string
  subscriptionMethod: null
  type: string
  updateTime: string
  userId: number
  [property: string]: any
}

export interface ListItem extends Order {}

export interface Payment {
  currency: string
  customerId: string
  paymentAmount: number
  paymentDate: string
  paymentIntentId: string
  paymentMethod: string
  refundAmount: null
  refundDate: null
  refundStatus: null
  relateId: null
  status: string
  type: string
  userId: number
  [property: string]: any
}

export interface SubscriptionPlan {
  allowDiscount: boolean
  createTime: string
  currency: string
  id: number
  name: string
  price: number
  priceId: string
  sequence: number
  slug: string
  type: string
  updateTime: string
  [property: string]: any
}
