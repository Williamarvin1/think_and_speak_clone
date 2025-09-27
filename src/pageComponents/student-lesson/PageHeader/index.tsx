import React from 'react'
import styles from './index.module.scss'
import PageTitle from '../PageTitle'
import stylesButton from '~/styles/components/button.module.scss'
import { CaretLeftFilled } from '@ant-design/icons'
import classNames from 'classnames'
import { useRouter } from 'next/router'

interface Props {}

export default function PageHeader({}: Props) {
  const router = useRouter()

  const handleBack = () => {
    router.back()
  }

  return (
    <div className={`${styles.pageHeader}`}>
      <div className={`${styles.pageHeaderExtra}`}>
        <button
          className={classNames(stylesButton['btn-outlined'])}
          onClick={handleBack}
        >
          <div className={stylesButton['layout']}>
            <CaretLeftFilled
              className={stylesButton['icon']}
              style={{ color: '#3695E5' }}
            />
            <div>Back</div>
          </div>
        </button>
      </div>
      <div className={`${styles.pageHeaderMain}`}>
        <PageTitle />
      </div>
    </div>
  )
}
