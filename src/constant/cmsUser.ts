import { SortOrder } from '~/api/call/type'
import { Role } from './user'

export const optionsUserListSorting = [
  {
    label: 'Latest',
    sort: { sortField: 'id', sortOrder: SortOrder.DESC },
  },
  {
    label: 'Oldest',
    sort: { sortField: 'id', sortOrder: SortOrder.ASC },
  },
]

export const VoiceSpeed = {
  Slow: String(0.75),
  [`Slightly Slow`]: String(0.9),
  Normal: String(1),
  [`Slightly Fast`]: String(1.1),
  Fast: String(1.25),
} as const

export type VoiceSpeed = (typeof VoiceSpeed)[keyof typeof VoiceSpeed]

export const voiceSpeedDefault = VoiceSpeed.Normal

export const voiceSpeedOptions = Object.entries(VoiceSpeed).map(([k, v]) => {
  const vNum = Number.parseFloat(v)
  return {
    key: v,
    value: v,
    label: `${k} (${Number.isInteger(vNum) ? vNum.toFixed(1) : vNum}x)`,
  }
})

export const roleOptions = [
  { value: Role.Common, label: 'Student' },
  { value: Role.Teacher, label: 'Teacher' },
]

export const formConfigs: { [k: string]: { [k: string]: any } } = {
  role: { key: 'role', label: 'Role', placeholder: '', default: Role.Common },
  email: { key: 'email', label: 'Email', placeholder: '', maxLength: 50 },
  firstName: {
    key: 'firstName',
    label: 'First Name',
    placeholder: '',
    maxLength: 50,
  },
  lastName: {
    key: 'lastName',
    label: 'Last Name',
    placeholder: '',
    maxLength: 50,
  },
  password: {
    key: 'password',
    label: 'Password',
    placeholder: '',
  },
  confirmPassword: {
    key: 'confirmPassword',
    label: 'Confirm Password',
    placeholder: '',
  },
  school: { key: 'school', label: 'School', placeholder: '' },
  classes: { key: 'classes', label: 'Group', placeholder: '', default: [] },
  voiceSpeed: {
    key: 'voiceSpeed',
    label: 'Voice Speed',
    placeholder: '',
    default: voiceSpeedDefault,
  },
}
