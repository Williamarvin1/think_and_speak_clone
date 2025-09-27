import React from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import Image from 'next/image'
import imgBg from '~/assets/images/student-platform-bg-2.jpg'
import classNames from 'classnames'
import { useRouter } from 'next/router'
import { CaretLeftFilled } from '@ant-design/icons'
import WordListFiltering from '../../components/WordListFiltering'
import WordList from '../../components/WordList'
import { RoutePatterns } from '../../constant'
import { useSelector } from 'react-redux'
import { selectVocabBank } from '../../slice'

export interface WordListPageProps {
  onBack?: Function
}

export default function WordListPage(props: WordListPageProps) {
  const { onBack } = props

  const router = useRouter()

  const { practiceRoundReviewing } = useSelector(selectVocabBank)

  const handleBack = () => {
    if ('function' === typeof onBack) {
      onBack()
      return
    }

    router.back()
  }

  return (
    <div className={styles.page}>
      {/* <div className={styles.pageBg}>
        <Image src={imgBg} alt="" />
      </div> */}
      <div className={styles.pageContainer}>
        <div className={styles.layout}>
          <div className={styles.pageHeader}>
            <button
              className={classNames(stylesButton['btn-outlined'])}
              onClick={handleBack}
            >
              <div className={`flex items-center gap-3`}>
                <CaretLeftFilled style={{ fontSize: 32, color: '#31D05B' }} />
                <div>Back</div>
              </div>
            </button>
          </div>
          <div className={styles.pageMain}>
            <div className={styles.layout}>
              <div className={styles.pageContentHeader}>
                <div className={styles.pageTitle}>{`Words List`}</div>
              </div>
              <div className={styles.pageContentMain}>
                <div className={styles.layout}>
                  {/* <div className={styles.heading}>
                    <WordListFiltering />
                  </div> */}
                  <div className={styles.main}>
                    <WordList />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
