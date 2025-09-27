import React from 'react'
import styles from './index.module.scss'
import { Flex } from 'antd'
import { useSelector } from 'react-redux'
import { parse, format } from 'date-fns'
import CategoryIcon from '~/assets/icons/CategoryIcon'
import TimeIcon from '~/assets/icons/TimeIcon'
import ScoreIcon from '~/assets/icons/ScoreIcon'
import PracticeCountIcon from '~/assets/icons/PracticeCountIcon'
import { selectScripts } from '~/redux/scripts/slice'

interface Props {}

const Descriptions: React.FC<Props> = ({}) => {
  const { scriptDetailInfo, practiceCountMax, practiceScripts } =
    useSelector(selectScripts)

  const practiceCount = scriptDetailInfo?.practices?.length ?? 0

  return (
    <div className={styles.infoCard}>
      <div className={styles.infoItem}>
        <Flex align="center" gap={6}>
          <div className={styles.infoItemIconWrapper}>
            <TimeIcon />
          </div>
          <div>
            Saved Time:{' '}
            {scriptDetailInfo?.createTime
              ? format(
                  parse(
                    scriptDetailInfo?.createTime || '',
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
          <div>Best Score: {scriptDetailInfo?.bestScore}</div>
        </Flex>
      </div>
      <div className={styles.infoItem}>
        <Flex align="center" gap={6}>
          <div className={styles.infoItemIconWrapper}>
            <PracticeCountIcon />
          </div>
          <div>
            {/* Practice Count: {practiceCount}/{practiceCountMax} */}
            Practice Count: {practiceCount}
          </div>
        </Flex>
      </div>
    </div>
  )
}

export default Descriptions
