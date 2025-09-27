import React from 'react'
import { NextPageWithLayout } from '../_app'
import StudentLayout from '~/components/StudentLayout/StudentLayout'

const BackdoorPage: NextPageWithLayout = () => {
  return null
}

BackdoorPage.getLayout = (children) => {
  return <StudentLayout>{children}</StudentLayout>
}

export default BackdoorPage
