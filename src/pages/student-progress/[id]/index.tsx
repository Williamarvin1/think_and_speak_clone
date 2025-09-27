import React from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { NextPageWithLayout } from '~/pages/_app'
import Head from 'next/head'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import { APP_TITLE } from '~/constant/app'
import { PAGE_TITLE } from '~/pageComponents/cms-progress-report/constant'
import { useRouter } from 'next/router'
import StudentProgressDetailPage from '~/pageComponents/cms-progress-report/pages/StudentProgressDetail'
import { CaretLeftFilled } from '@ant-design/icons'

const Page: NextPageWithLayout = () => {
  const router = useRouter()

  const userId = Number.parseInt(String(router.query.id))

  const handleBack = () => {
    router.back()
  }

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageLayer}>
        <div className={styles.page}>
          {/* <div className={styles.pageHeader}>
            <button
              className={stylesButton['btn-outlined']}
              onClick={handleBack}
            >
              <div className={stylesButton['layout']}>
                <CaretLeftFilled
                  className={stylesButton['icon']}
                  style={{ color: '#a3cef3' }}
                />
                <div>Back</div>
              </div>
            </button>
          </div> */}
          <div className={styles.pageMain}>
            <StudentProgressDetailPage userId={userId} />
          </div>
        </div>
      </div>
    </div>
  )
}

Page.getLayout = (page) => {
  return (
    <>
      <Head>
        <title>{[APP_TITLE, PAGE_TITLE].join(' - ')}</title>
      </Head>
      <StudentLayout>{page}</StudentLayout>
    </>
  )
}

export default Page
