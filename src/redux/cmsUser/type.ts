import { ListRequestSort } from '~/api/call/type'
import { Role } from '~/constant/user'

export interface CmsUserState {
  [k: string]: any
  listData: ListItem[]
  listFiltering: {
    name: string | null
    status: string | null
  }
  listSorting: ListRequestSort
  listPagination: Pagination
  reloadList: boolean
  isLoadingList: boolean
  add: {
    show: boolean
  }
  edit: {
    show: boolean
    dataId: number | string | null
    dataObj: User | null
  }
  editCourses: {
    show: boolean
    dataId: number | string | null
    dataObj: User | null
    listCourse: Course[]
    listUserCourse: UserCourse[]
    reloadListCourse: boolean
    reloadListUserCourse: boolean
  }
  updateCourseExpire: {
    show: boolean
    user: Partial<User> | null
    course: UserCourse | null
  }
  delete: {
    show: boolean
    dataId: number | string | null
    dataObj: User | null
  }
  import: {
    show: boolean
  }
}

export interface Pagination {
  current: number
  pageSize: number
  pageSizes: number[]
  total: number
}

export interface User {
  id: number
  firstName: string
  lastName: string
  email: string
  fromType: string
  role: Role
  schoolId: number | null
  schoolClasses: SchoolClass[] | null
  refId: string | null
  refEmail: string | null
  locale: string
  audioSpeed: string
  courses: Course[]
  registered: boolean
  // createTime: string
  // updateTime: string
}

export interface ListItem extends User {}

export interface Course {
  id: number
  name: string
  description: string | null
  subtitle: string | null
  status: string
  type: CourseType | null
  fromType: FromType
  keywords: null
  cardImageUrl: string | null
  refId: number
  createTime: string | null
  updateTime: string | null
}

export const CourseType = {
  Free: 'Free',
} as const

export type CourseType = (typeof CourseType)[keyof typeof CourseType]

export const FromType = {
  Self: 'Self',
  Thinkific: 'Thinkific',
} as const

export type FromType = (typeof FromType)[keyof typeof FromType]

export interface School {
  id: number
  createTime: string
  updateTime: string
  locale: string
  region: string
  level: string
  name: string
  domain: string
  address: string
}

export interface SchoolClass {
  id: number
  schoolId: number
  year: number
  grade: string
  name: string
  teacherIds: number[]
  createTime: string | null
  updateTime: string | null
}

export interface UserCourse extends Course {
  enrolled: boolean
  expired: boolean
  expiryDate: string | null
}
