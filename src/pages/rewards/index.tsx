import React, { ReactElement } from 'react'
import styles from './index.module.scss'
import { NextPageWithLayout } from '../_app'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import Head from 'next/head'
import { APP_TITLE } from '~/constant/app'

const PAGE_TITLE = 'Rewards'

interface RewardsProps {}

const Rewards: NextPageWithLayout<RewardsProps> = ({}) => {
  return <div>Rewards</div>
}

Rewards.getLayout = (page: ReactElement) => {
  return (
    <StudentLayout>
      <Head>
        <title>
          {APP_TITLE} - {PAGE_TITLE}
        </title>
      </Head>
      {page}
    </StudentLayout>
  )
}

export default Rewards
