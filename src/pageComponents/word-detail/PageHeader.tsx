import React from 'react'
import styles from './PageHeader.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { Flex } from 'antd'
import { CaretLeftFilled } from '@ant-design/icons'
import { useRouter } from 'next/router'

interface Props {}

const PageHeader: React.FC<Props> = ({}) => {
  const router = useRouter()

  const handleBack = () => {
    router.back()
  }

  return (
    <div className={styles.pageHeader}>
      <button className={stylesButton['btn-outlined']} onClick={handleBack}>
        <div className={stylesButton['layout']}>
          <CaretLeftFilled
            className={stylesButton['icon']}
            style={{ color: '#a3cef3' }}
          />
          <div>Back</div>
        </div>
      </button>
    </div>
  )
}

export default PageHeader
