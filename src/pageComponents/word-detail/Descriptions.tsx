import React from 'react'
import styles from './Descriptions.module.scss'
import { Flex } from 'antd'
import { useSelector } from 'react-redux'
import { parse, format } from 'date-fns'
import CategoryIcon from '~/assets/icons/CategoryIcon'
import TimeIcon from '~/assets/icons/TimeIcon'
import ScoreIcon from '~/assets/icons/ScoreIcon'
import LessonTag from '~/pageComponents/words/LessonTag'
import PracticeCountIcon from '~/assets/icons/PracticeCountIcon'
import { selectWords } from '~/redux/words/slice'

interface Props {}

const Descriptions: React.FC<Props> = ({}) => {
  const { wordDetailInfo } = useSelector(selectWords)
  const { practiceCountMax } = useSelector(selectWords)

  return (
    <div className={styles.infoCard}>
      <div className={styles.infoItem}>
        <Flex wrap={true} align="center" gap={8}>
          {Array.isArray(wordDetailInfo?.contents) &&
            wordDetailInfo.contents.map((content, index) => {
              let text = content.name
              if ('number' === typeof content.sequence) {
                text = `Lesson ${content.sequence}: ` + text
              }
              return (
                <LessonTag
                  key={content.id}
                  className={styles.infoItemLessonTag}
                >
                  {text}
                </LessonTag>
              )
            })}
        </Flex>
      </div>
      <div className={styles.infoItem}>
        <Flex align="center" gap={6}>
          <div className={styles.infoItemIconWrapper}>
            <CategoryIcon />
          </div>
          <div>Category: {wordDetailInfo?.partOfSpeech}</div>
        </Flex>
      </div>
      <div className={styles.infoItem}>
        <Flex align="center" gap={6}>
          <div className={styles.infoItemIconWrapper}>
            <TimeIcon />
          </div>
          <div>
            Saved Time:{' '}
            {wordDetailInfo?.createTime
              ? format(
                  parse(
                    wordDetailInfo?.createTime || '',
                    `yyyy-MM-dd'T'HH:mm:ss`,
                    new Date(),
                  ),
                  'yyyy-MM-dd',
                )
              : ''}
          </div>
        </Flex>
      </div>
      <div className={styles.infoItem}>
        <Flex align="center" gap={6}>
          <div className={styles.infoItemIconWrapper}>
            <ScoreIcon />
          </div>
          <div>Best Score: {wordDetailInfo?.bestScore}</div>
        </Flex>
      </div>
      <div className={styles.infoItem}>
        <Flex align="center" gap={6}>
          <div className={styles.infoItemIconWrapper}>
            <PracticeCountIcon />
          </div>
          <div>
            Practice Count: {wordDetailInfo?.practiceCount}/{practiceCountMax}
          </div>
        </Flex>
      </div>
    </div>
  )
}

export default Descriptions
