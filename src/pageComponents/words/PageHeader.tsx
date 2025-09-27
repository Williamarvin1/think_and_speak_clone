import React from 'react'
import styles from './PageHeader.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import PageTitle from './PageTitle'
import { Tooltip } from 'antd'
import { useRouter } from 'next/router'
import {
  WORD_TYPE_ARCHIVED,
  WORD_TYPE_ARCHIVED_SCORE_MIN,
} from '~/constant/words'

interface Props {}

export default function PageHeader({}: Props) {
  const router = useRouter()
  const { type } = router.query

  const handleViewArchived = () => {
    router.push(
      {
        query: {
          ...router.query,
          type: WORD_TYPE_ARCHIVED,
        },
      },
      undefined,
      {
        shallow: true,
      },
    )
  }

  const handleViewNotPassed = () => {
    const newQuery = { ...router.query }
    delete newQuery['type']
    router.push(
      {
        query: newQuery,
      },
      undefined,
      { shallow: true },
    )
  }

  return (
    <div className={`${styles.pageHeader}`}>
      <div className={`${styles.pageHeaderMain}`}>
        <PageTitle />
      </div>
      <div className={`${styles.pageHeaderExtra}`}>
        {WORD_TYPE_ARCHIVED === type ? (
          <Tooltip title={`Score <= ${WORD_TYPE_ARCHIVED_SCORE_MIN}`}>
            <button
              className={`${stylesButton['btn-primary']} min-h-12`}
              type="button"
              onClick={handleViewNotPassed}
            >
              {`Word List`}
            </button>
          </Tooltip>
        ) : (
          <Tooltip title={`Score > ${WORD_TYPE_ARCHIVED_SCORE_MIN}`}>
            <button
              className={`${stylesButton['btn-secondary']} min-h-12`}
              type="button"
              onClick={handleViewArchived}
            >
              {`Your Library`}
            </button>
          </Tooltip>
        )}
      </div>
    </div>
  )
}
