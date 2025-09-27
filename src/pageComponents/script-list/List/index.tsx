import React, { useMemo } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { Row, Col, Flex, Pagination, Dropdown, message } from 'antd'
import TimeIcon from '~/assets/icons/TimeIcon'
import ScoreIcon from '~/assets/icons/ScoreIcon'
import PracticeCountIcon from '~/assets/icons/PracticeCountIcon'
import { capitalize } from 'lodash'
import { useRouter } from 'next/router'
import { useSelector } from 'react-redux'
import { parse, format } from 'date-fns'
import { useDispatch } from 'react-redux'
import { selectScripts, scriptsAction } from '~/redux/scripts/slice'
import { dataPaging } from '~/utils/utils'
import imgCardBgScriptNoun from '~/assets/images/card_bg_word_noun.png'
import imgCardBgScriptVerb from '~/assets/images/card_bg_word_verb.png'
import imgCardBgScriptAdjective from '~/assets/images/card_bg_word_adjective.png'
import imgCardBgScriptAdverb from '~/assets/images/card_bg_word_adverb.png'
import Image from 'next/image'
import PocIcon from '~/assets/icons/PocIcon'
import DotsIcon from '~/assets/icons/DotsIcon'
import classNames from 'classnames'
import BookIcon from '~/assets/icons/BookIcon'
import {
  PART_OF_SPEECH,
  optionsWordListFilterFormCategory,
} from '~/constant/words'
import { sample } from 'lodash'
import { MenuProps } from 'antd/lib/menu'
import useBreakpoints from '~/hooks/useBreakpoints'
import { selectTour } from '~/redux/tour/slice'
import { listDataTouring } from '~/constant/scripts'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import PreviewControlVisible from '~/components/StudentLayout/PreviewControlVisible'
import { checkSubscriptionBeforeAction } from '~/pageComponents/subscription/utils'
import { scriptType } from '~/constant/personalizedScripts'
import { RoutePatterns } from '~/constant/app'

const Empty = () => {
  const dispatch = useDispatch()
  const handleBtnAddClick = checkSubscriptionBeforeAction(() => {
    dispatch(scriptsAction.toggleAddScriptDialog(true))
  })
  return (
    <Flex
      className={styles.emptyContainer}
      vertical={true}
      justify="center"
      align="center"
      gap={20}
    >
      <div className={styles.emptyText}>
        There is no script yet.
        <br />
        You may start creating a new one..
      </div>
      <PreviewControlVisible>
        <button
          className={stylesButton['btn-primary']}
          onClick={handleBtnAddClick}
        >
          Add New
        </button>
      </PreviewControlVisible>
    </Flex>
  )
}

const ListItemBg: React.FC<{ poc: string }> = ({ poc }) => {
  if (PART_OF_SPEECH.NOUN.value.toLowerCase() === poc?.toLowerCase()) {
    return (
      <div className={styles.listItemBg}>
        <Image src={imgCardBgScriptNoun} alt="" width={309} height={300} />
      </div>
    )
  }
  if (PART_OF_SPEECH.VERB.value.toLowerCase() === poc?.toLowerCase()) {
    return (
      <div className={styles.listItemBg}>
        <Image src={imgCardBgScriptVerb} alt="" width={309} height={300} />
      </div>
    )
  }
  if (PART_OF_SPEECH.ADJECTIVE.value.toLowerCase() === poc?.toLowerCase()) {
    return (
      <div className={styles.listItemBg}>
        <Image src={imgCardBgScriptAdjective} alt="" width={309} height={300} />
      </div>
    )
  }
  if (PART_OF_SPEECH.ADVERB.value.toLowerCase() === poc?.toLowerCase()) {
    return (
      <div className={styles.listItemBg}>
        <Image src={imgCardBgScriptAdverb} alt="" width={309} height={300} />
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

  const { isPreviewing } = useSelector(selectAppStudentPlatform)
  const { practiceScripts: list, scriptListPagination: pagination } =
    useSelector(selectScripts)

  const listData = useMemo(() => {
    return dataPaging(list, {
      page: pagination.current,
      size: pagination.pageSize,
    })
  }, [list, pagination])

  const { isTouringAppNav, isTouringAppPage } = useSelector(selectTour)
  const isTourOpen = isTouringAppNav || isTouringAppPage

  const dropdownMenuItems: MenuProps['items'] = [
    { key: 'edit', label: 'Edit' },
    { key: 'delete', label: 'Delete' },
  ]

  const handleListItemPracticeClick = (item: any) => {
    router.push({
      pathname: RoutePatterns.PersonalizedScriptsDetail,
      query: { id: item.id },
    })
  }

  const handlePaginationChange = (page: number, pageSize: number) => {
    // console.log('handlePaginationChange', page, pageSize)
    dispatch(
      scriptsAction.setScriptListPagination({
        current: page,
        pageSize: pageSize,
      }),
    )
    // dispatch(scriptsAction.setRefreshScriptList(true))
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

  // @ts-ignore
  const handleDropdownMenuItemClick = ({ key }, item) => {
    console.log('handleDropdownMenuItemClick', key, item)
    if ('edit' === key) {
      if (item?.practiceCount > 0) {
        message.info(
          `This Personalized Script has been practiced and cannot be edited`,
        )
        return
      }

      dispatch(scriptsAction.toggleEditScriptDialog(true))
      dispatch(scriptsAction.setEditScriptDialogDataId(item?.id))
      return
    }
    if ('delete' === key) {
      dispatch(scriptsAction.toggleDeleteScriptDialog(true))
      dispatch(scriptsAction.setDeleteScriptDialogDataObj(item))
      return
    }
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
      <Row gutter={[20, 20]}>
        {listDataShow.map((item, index) => {
          const poc = PART_OF_SPEECH.VERB.value

          // const isPublic = scriptType.Public === item.type
          const isPublic = item.isPublic
          // const isPublic = item.isFree
          const isModifiable = !isPublic

          return (
            <Col key={item.id} span={breakpoints.isDesktop ? 12 : 24}>
              <div
                className={`${styles.listItem} ${styles[`listItem${capitalize(poc)}`]} ${isTourOpen ? `tour-target-script-list-item-${index}` : ''}`}
                onClick={() => handleListItemPracticeClick(item)}
              >
                <ListItemBg poc={poc} />
                <Flex
                  className={styles.listItemContent}
                  vertical={true}
                  gap={8}
                >
                  <Flex
                    className={styles.listItemHeader}
                    justify="space-between"
                    align="center"
                  >
                    <div className={`flex items-center gap-1`}>
                      <Flex
                        className={styles.listItemHeaderTag}
                        align="center"
                        gap={6}
                      >
                        <div className={styles.listItemHeaderTagIcon}>
                          <PocIcon />
                        </div>
                        <div>Script</div>
                      </Flex>
                      {isPublic && (
                        <div
                          className={classNames(
                            styles.listItemHeaderTag,
                            styles.listItemHeaderTagPublic,
                          )}
                        >
                          Public
                        </div>
                      )}
                    </div>
                    {!isPreviewing && isModifiable && (
                      <Dropdown
                        menu={{
                          items: dropdownMenuItems,
                          onClick: (e) => {
                            e.domEvent.stopPropagation()
                            handleDropdownMenuItemClick(e, item)
                          },
                        }}
                        trigger={['hover']}
                      >
                        <div className={styles.listItemHeaderAction}>
                          <DotsIcon />
                        </div>
                      </Dropdown>
                    )}
                  </Flex>
                  <div className={`flex-1`}>
                    <div className={styles.listItemMain}>
                      <Flex className={`h-full`} vertical={true} gap={24}>
                        <Flex className={`h-full`} vertical={true} gap={16}>
                          <Flex vertical={true} gap={20}>
                            <Flex align="center" gap={8}>
                              <div className={`flex-1 min-w-0`}>
                                <div
                                  className={styles.listItemTitle}
                                  title={item.name}
                                >
                                  {item.name}
                                </div>
                              </div>
                              <Flex align="center" gap={12}>
                                <div
                                  className={classNames(
                                    styles.scriptBtn,
                                    styles.practiceBtn,
                                  )}
                                  title="Practice"
                                  onClick={() =>
                                    handleListItemPracticeClick(item)
                                  }
                                >
                                  <div style={{ width: 32, height: 32 }}>
                                    <BookIcon />
                                  </div>
                                </div>
                              </Flex>
                            </Flex>
                          </Flex>
                          <Col flex={1} className={styles.listItemArticle}>
                            {item.script}
                          </Col>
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
                            >
                              Practice
                            </button>
                          </div>
                        )}
                      </Flex>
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
