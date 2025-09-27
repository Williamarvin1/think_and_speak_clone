import { SortOrder } from '~/api/call/type'

export const optionsListSorting = [
  {
    label: 'Latest',
    sort: { sortField: 'id', sortOrder: SortOrder.DESC },
  },
  {
    label: 'Oldest',
    sort: { sortField: 'id', sortOrder: SortOrder.ASC },
  },
]

export const formConfigs: { [k: string]: { [k: string]: any } } = {}

export const OrderStatus = {
  Active: 'active',
  InComplete: 'incomplete',
} as const

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus]
