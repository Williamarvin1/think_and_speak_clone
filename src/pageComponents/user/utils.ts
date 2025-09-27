import { Role } from '~/constant/user'
import { FromType } from '~/redux/cmsUser/type'

export const isAccountAdmin = ({
  fromType,
  role,
}: {
  fromType?: string
  role?: string
}) => {
  return Role.Admin === role
}

export const isAccountTeacher = ({
  fromType,
  role,
}: {
  fromType?: string
  role?: string
}) => {
  return Role.Teacher === role
}

export const isAccountSchool = ({
  fromType,
  role,
}: {
  fromType?: string
  role?: string
}) => {
  return Role.School === role
}

export const isAccountStudentFromSpeaking = ({
  fromType,
  role,
}: {
  fromType?: string
  role?: string
}) => {
  return Role.Common === role && FromType.Thinkific !== fromType
}

export const isAccountStudentFromThinkific = ({
  fromType,
  role,
}: {
  fromType?: string
  role?: string
}) => {
  return (
    Role.Thinkific === role ||
    ((!role || Role.Common === role) && FromType.Thinkific === fromType)
  )
}

export const isAccountStudent = ({
  fromType,
  role,
}: {
  fromType?: string
  role?: string
}) => {
  return (
    isAccountStudentFromSpeaking({ fromType, role }) ||
    isAccountStudentFromThinkific({ fromType, role })
  )
}
