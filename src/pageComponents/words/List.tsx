import React, { useMemo } from 'react'
import styles from './List.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { Row, Col, Flex, Pagination } from 'antd'
import TimeIcon from '~/assets/icons/TimeIcon'
import ScoreIcon from '~/assets/icons/ScoreIcon'
import PracticeCountIcon from '~/assets/icons/PracticeCountIcon'
import { capitalize } from 'lodash'
import { useRouter } from 'next/router'
import LessonTag from './LessonTag'
import { useSelector } from 'react-redux'
import { AppState } from '~/redux/store'
import { parse, format } from 'date-fns'
import { useDispatch } from 'react-redux'
import { selectWords, wordsAction } from '~/redux/words/slice'
import { dataPaging } from '~/utils/utils'
import imgCardBgWordNoun from '~/assets/images/card_bg_word_noun.png'
import imgCardBgWordVerb from '~/assets/images/card_bg_word_verb.png'
import imgCardBgWordAdjective from '~/assets/images/card_bg_word_adjective.png'
import imgCardBgWordAdverb from '~/assets/images/card_bg_word_adverb.png'
import Image from 'next/image'
import PocIcon from '~/assets/icons/PocIcon'
import DotsIcon from '~/assets/icons/DotsIcon'
import classNames from 'classnames'
import BookIcon from '~/assets/icons/BookIcon'
import { listDataTouring, PART_OF_SPEECH } from '~/constant/words'
import useBreakpoints from '~/hooks/useBreakpoints'
import { selectTour } from '~/redux/tour/slice'
import { GetListWordItem } from '~/api/call/studentPlatform/callWordsApi'

const Empty = () => {
  const handleBtnAttendClick = () => {}
  return (
    <Flex
      className={styles.emptyContainer}
      vertical={true}
      justify="center"
      align="center"
      gap={20}
    >
      <div className={styles.emptyText}>
        There is no vocabulary on the list yet.
        <br />
        You may start the course now.
      </div>
      {false && (
        <button
          className={stylesButton['btn-primary']}
          onClick={handleBtnAttendClick}
        >
          Attend Courses
        </button>
      )}
    </Flex>
  )
}

const ListItemBg: React.FC<{ poc: string | any }> = ({ poc }) => {
  if (PART_OF_SPEECH.NOUN.value.toLowerCase() === poc?.toLowerCase()) {
    return (
      <div className={styles.listItemBg}>
        <Image src={imgCardBgWordNoun} alt="" width={309} height={300} />
      </div>
    )
  }
  if (PART_OF_SPEECH.VERB.value.toLowerCase() === poc?.toLowerCase()) {
    return (
      <div className={styles.listItemBg}>
        <Image src={imgCardBgWordVerb} alt="" width={309} height={300} />
      </div>
    )
  }
  if (PART_OF_SPEECH.ADJECTIVE.value.toLowerCase() === poc?.toLowerCase()) {
    return (
      <div className={styles.listItemBg}>
        <Image src={imgCardBgWordAdjective} alt="" width={309} height={300} />
      </div>
    )
  }
  if (PART_OF_SPEECH.ADVERB.value.toLowerCase() === poc?.toLowerCase()) {
    return (
      <div className={styles.listItemBg}>
        <Image src={imgCardBgWordAdverb} alt="" width={309} height={300} />
      </div>
    )
  }
  return null
}

interface Props {}

const List: React.FC<Props> = ({}) => {
  const router = useRouter()
  const dispatch = useDispatch()

  const breakpoints = useBreakpoints()

  const { practiceWords: list, wordListPagination: pagination } =
    useSelector(selectWords)

  const listData = useMemo(() => {
    return dataPaging(list, {
      page: pagination.current,
      size: pagination.pageSize,
    })
  }, [list, pagination])

  const { isTouringAppNav, isTouringAppPage } = useSelector(selectTour)
  const isTourOpen = isTouringAppNav || isTouringAppPage

  const handleListItemPracticeClick = (item: any) => {
    router.push(`/words/${item.id}`)
  }

  const handlePaginationChange = (page: number, pageSize: number) => {
    // console.log('handlePaginationChange', page, pageSize)
    dispatch(
      wordsAction.setWordListPagination({
        current: page,
        pageSize: pageSize,
      }),
    )
    // dispatch(wordsAction.setRefreshWordList(true))
    router.replace(
      {
        pathname: router.pathname,
        query: { ...router.query, pageNum: page, pageSize },
      },
      undefined,
      {
        shallow: true,
      },
    )
  }

  const listDataShow = isTourOpen ? listDataTouring : listData

  if ('number' !== typeof listDataShow?.length || 0 === listDataShow.length) {
    return (
      <div className={styles.listContainer}>
        <Empty />
      </div>
    )
  }

  return (
    <Flex className={styles.listContainer} vertical={true} gap={16}>
      <Row gutter={breakpoints.isMobile ? [24, 16] : [20, 20]}>
        {listDataShow.map((item, index) => {
          return (
            <Col
              key={item.id}
              span={breakpoints.isMobile ? 24 : breakpoints.isTablet ? 12 : 6}
            >
              <div
                className={`${styles.listItem} ${styles[`listItem${capitalize(item.partOfSpeech)}`]} ${isTourOpen ? `tour-target-word-list-item-${index}` : ''}`}
                onClick={() => handleListItemPracticeClick(item)}
              >
                <ListItemBg poc={item.partOfSpeech} />
                <Flex
                  className={styles.listItemContent}
                  vertical={true}
                  gap={12}
                >
                  <Flex
                    className={styles.listItemHeader}
                    justify="space-between"
                    align="center"
                  >
                    <Flex
                      className={styles.listItemHeaderTag}
                      align="center"
                      gap={6}
                    >
                      <div className={styles.listItemHeaderTagIcon}>
                        <PocIcon />
                      </div>
                      <div>{capitalize(item.partOfSpeech)}</div>
                    </Flex>
                    {false && (
                      <div className={styles.listItemHeaderAction}>
                        <DotsIcon />
                      </div>
                    )}
                  </Flex>
                  <div className={styles.listItemMain}>
                    <Flex vertical={true} gap={24}>
                      <Flex vertical={true} gap={16}>
                        <Flex
                          vertical={true}
                          gap={breakpoints.isMobile ? 8 : 20}
                        >
                          <Flex gap={8}>
                            <div
                              className={styles.listItemTitle}
                              title={capitalize(item.vocabulary)}
                            >
                              {capitalize(item.vocabulary)}
                            </div>
                          </Flex>
                          <Flex wrap={true} gap={8}>
                            {item.contents?.map((lesson, index) => {
                              let text = lesson.name
                              if ('number' === typeof lesson.sequence) {
                                text = `Lesson ${lesson.sequence}: ` + text
                              }
                              return <LessonTag key={index}>{text}</LessonTag>
                            })}
                          </Flex>
                        </Flex>
                        <Flex vertical={true} gap={10}>
                          <Flex
                            className={styles.listItemDesc}
                            align="center"
                            gap={6}
                          >
                            <div className={styles.listItemDescIconWrapper}>
                              <TimeIcon />
                            </div>
                            <div>
                              {item.createTime
                                ? format(
                                    parse(
                                      item.createTime || '',
                                      `yyyy-MM-dd'T'HH:mm:ss`,
                                      new Date(),
                                    ),
                                    'yyyy-MM-dd',
                                  )
                                : ''}
                            </div>
                          </Flex>
                          <Flex
                            className={styles.listItemDesc}
                            align="center"
                            gap={6}
                          >
                            <div className={styles.listItemDescIconWrapper}>
                              <ScoreIcon />
                            </div>
                            <div>{item.bestScore} Score</div>
                          </Flex>
                          <Flex
                            className={styles.listItemDesc}
                            align="center"
                            gap={6}
                          >
                            <div className={styles.listItemDescIconWrapper}>
                              <PracticeCountIcon />
                            </div>
                            <div>{item.practiceCount} Practices</div>
                          </Flex>
                        </Flex>
                      </Flex>
                      {false && (
                        <div className={styles.listItemBtnWrapper}>
                          <button
                            className={`${stylesButton['btn-secondary']} ${stylesButton['btn-block']}`}
                            onClick={() => handleListItemPracticeClick(item)}
                          >
                            Practice
                          </button>
                        </div>
                      )}
                    </Flex>
                    <div className={styles.floatBtnContainer}>
                      <div
                        className={classNames(
                          styles.wordBtn,
                          styles.practiceBtn,
                        )}
                        // title="Practice"
                      >
                        <div style={{ width: 32, height: 32 }}>
                          <BookIcon />
                        </div>
                      </div>
                    </div>
                  </div>
                </Flex>
              </div>
            </Col>
          )
        })}
      </Row>
      <Pagination
        hideOnSinglePage={false}
        showSizeChanger={false}
        align="center"
        current={isTourOpen ? 1 : pagination.current}
        pageSize={pagination.pageSize}
        total={isTourOpen ? 0 : pagination.total}
        onChange={handlePaginationChange}
      />
    </Flex>
  )
}

export default List
