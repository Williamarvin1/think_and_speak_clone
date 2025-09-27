import React from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { useRouter } from 'next/router'
import { CaretLeftFilled } from '@ant-design/icons'

export interface VocabBankTranslationSettingsProps {}

export default function VocabBankTranslationSettingsPage(
  props: VocabBankTranslationSettingsProps,
) {
  const {} = props

  const router = useRouter()

  const handleBack = () => {
    router.back()
  }

  return (
    <div className={styles.page}>
      {/* <div className={styles.pageBg}></div> */}
      <div className={styles.pageContainer}>
        <div className={styles.layout}>
          <div className={styles.header}>
            <button
              className={stylesButton['btn-outlined']}
              onClick={handleBack}
            >
              <div className={`flex items-center gap-3`}>
                <CaretLeftFilled style={{ fontSize: 32, color: '#a3cef3' }} />
                <div>Back</div>
              </div>
            </button>
          </div>
          <div className={styles.main}>
            <div className={styles.pageMain}>
              <div className={styles.layout}>
                <div className={styles.header}>
                  <div className={styles.pageTitle}>{`Show Translation`}</div>
                  <div className={``}>{`TBD`}</div>
                </div>
                <div className={styles.main}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
