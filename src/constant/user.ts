export const Role = {
  Thinkific: 'thinkific_user',
  Common: 'common_user',
  Admin: 'admin',
  School: 'school_manager',
  Teacher: 'teacher_manager',
} as const

export type Role = (typeof Role)[keyof typeof Role]
