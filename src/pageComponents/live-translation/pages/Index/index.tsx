import React from 'react'
import styles from './index.module.scss'
import { useSelector } from 'react-redux'
import {
  isAccountAdmin,
  isAccountSchool,
  isAccountTeacher,
} from '~/pageComponents/user/utils'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import PageLayout from '~/components/StudentLayout/PageLayout'
import HostPage from '../Host'
import AttendantPage from '../Attendant'
import { PAGE_TITLE } from '../../constants'

export interface IndexPageProps {
  // props to pass to page
}

const IndexPage = (props: IndexPageProps) => {
  const {} = props

  const { userInfo } = useSelector(selectAppStudentPlatform)

  const isHost = userInfo?.roles?.some(
    (role) =>
      // isAccountAdmin({ role }) ||
      isAccountSchool({ role }) || isAccountTeacher({ role }),
  )
  const isAttendant = !isHost

  return (
    <PageLayout
    // headerMain={PAGE_TITLE}
    >
      {isHost && <HostPage />}
      {isAttendant && <AttendantPage />}
    </PageLayout>
  )
}

export default IndexPage
