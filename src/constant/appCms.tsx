import {
  DashboardOutlined,
  ProfileOutlined,
  TableOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { capitalize } from 'lodash'

export const RouteKeys = {
  Dashboard: 'Dashboard',
  LessonList: 'LessonList',
  LessonCreate: 'LessonCreate',
  LessonEdit: 'LessonEdit',
  UserList: 'UserList',
  UserCreate: 'UserCreate',
  UserEditInfo: 'UserEditInfo',
  UserEditCourses: 'UserEditCourses',
  ProgressReportSummary: 'ProgressReportSummary',
  ProgressReportStudent: 'ProgressReportStudent',
  OrderList: 'OrderList',
  Settings: 'Settings',
} as const

export type RouteKeys = (typeof RouteKeys)[keyof typeof RouteKeys]

export const SuperAdminRoutes = Object.values(RouteKeys)

export const SchoolAdminRoutes = [
  RouteKeys.ProgressReportSummary,
  RouteKeys.ProgressReportStudent,
]

export const TeacherAdminRoutes = SchoolAdminRoutes

export const routes = [
  {
    index: true,
    key: RouteKeys.Dashboard,
    label: 'Dashboard',
    icon: <DashboardOutlined />,
    pathname: `/dashboard`,
  },
  {
    key: RouteKeys.LessonList,
    label: 'Lesson List',
    icon: <TableOutlined />,
    pathname: `/lessons`,
    children: [
      {
        hidden: true,
        key: RouteKeys.LessonCreate,
        label: 'Create Lesson',
        icon: null,
        pathname: `/lessons/create`,
      },
      {
        hidden: true,
        key: RouteKeys.LessonEdit,
        label: 'Edit Lesson',
        icon: null,
        pathname: `/lessons/edit/[id]`,
      },
    ],
  },
  {
    key: RouteKeys.UserList,
    label: 'User List',
    icon: <TableOutlined />,
    pathname: `/users`,
    children: [
      {
        hidden: true,
        key: RouteKeys.UserCreate,
        label: 'Create User',
        icon: null,
        pathname: `/users/create`,
      },
      {
        hidden: true,
        key: RouteKeys.UserEditInfo,
        label: 'Edit User Info',
        icon: null,
        pathname: `/users/[id]/edit/info`,
      },
      {
        hidden: true,
        key: RouteKeys.UserEditCourses,
        label: 'Edit User Courses',
        icon: null,
        pathname: `/users/[id]/edit/courses`,
      },
    ],
  },
  {
    key: RouteKeys.ProgressReportSummary,
    label: 'Student Progress',
    icon: <ProfileOutlined />,
    pathname: `/student-progress`,
  },
  {
    key: RouteKeys.OrderList,
    label: 'Order List',
    icon: <TableOutlined />,
    pathname: `/orders`,
  },
  {
    key: RouteKeys.Settings,
    label: 'Settings',
    icon: <UserOutlined />,
    pathname: `/settings`,
  },
]

export const scoreSeriesDefn = [
  { key: 'fluency', label: capitalize('fluency'), color: '#7987FF' },
  { key: 'accuracy', label: capitalize('accuracy'), color: '#E697FF' },
  {
    key: 'completeness',
    label: capitalize('completeness'),
    color: '#FFA5CB',
  },
  { key: 'prosody', label: capitalize('intonation'), color: '#FFA57B' },
  { key: 'pronScore', label: capitalize('overall'), color: '#76D076' },
]
