import React, { useEffect, useState, useRef, useMemo } from 'react'
import styles from './ListFiltering.module.scss'
import stylesButton from '~/styles/components//button.module.scss'
import {
  Flex,
  Dropdown,
  Checkbox,
  Form,
  Radio,
  FormProps,
  Tree,
  TreeProps,
  Input,
} from 'antd'
import { CaretDownFilled } from '@ant-design/icons'
import TimeIcon from '~/assets/icons/TimeIcon'
import ScoreIcon from '~/assets/icons/ScoreIcon'
import PracticeCountIcon from '~/assets/icons/PracticeCountIcon'
import CategoryIcon from '~/assets/icons/CategoryIcon'
import LessonIcon from '~/assets/icons/LessonIcon'
import classNames from 'classnames'
import { useCallGetListCourseAll } from '~/api/call/studentPlatform/callCourseApi'
import { useDispatch } from 'react-redux'
import {
  initialState,
  selectWords,
  useSelectOptionsWordListFilterFormPracticeCount,
  wordsAction,
} from '~/redux/words/slice'
import {
  optionsWordListFilterFormCategory,
  optionsWordListFilterFormScore,
  optionsWordListFilterFormTime,
  WORD_TYPE_ARCHIVED,
  WORD_TYPE_ARCHIVED_SCORE_MIN,
} from '~/constant/words'
import { useSelector } from 'react-redux'
import { useRouter } from 'next/router'
import { DataNode } from 'antd/lib/tree'
import { WordsState } from '~/redux/words/type'

interface Props {}

const dropdownIconColor = '#a3cef3'
const dropdownIconColorOpened = '#266aa3'

const ListFiltering: React.FC<Props> = ({}) => {
  const router = useRouter()
  const { type } = router.query

  const isShowingArrow = false

  const dispatch = useDispatch()
  const { call: callGetListCourse } = useCallGetListCourseAll()

  const { wordListFiltering, optionsWordListFilterFormLesson: optionsLesson } =
    useSelector(selectWords)

  const [dropdownTimeOpen, setDropdownTimeOpen] = useState(false)
  const [dropdownScoreOpen, setDropdownScoreOpen] = useState(false)
  const [dropdownPracticeCountOpen, setDropdownPracticeCountOpen] =
    useState(false)
  const [dropdownCategoryOpen, setDropdownCategoryOpen] = useState(false)
  const [dropdownLessonOpen, setDropdownLessonOpen] = useState(false)

  const [formFilterTime] = Form.useForm()
  const [formFilterScore] = Form.useForm()
  const [formFilterPracticeCount] = Form.useForm()
  const [formFilterCategory] = Form.useForm()
  const [formFilterLesson] = Form.useForm()

  const [checkedLesson, setCheckedLesson] = useState<string[]>([])
  const [searchLessonValue, setSearchLessonValue] = useState('')

  const optionsTime = optionsWordListFilterFormTime
  // const optionsScore = optionsWordListFilterFormScore
  const optionsScore = useMemo(() => {
    if (WORD_TYPE_ARCHIVED === type) {
      return optionsWordListFilterFormScore.filter(
        (option) => option.data.minScore >= WORD_TYPE_ARCHIVED_SCORE_MIN,
      )
    } else {
      return optionsWordListFilterFormScore.filter(
        (option) => option.data.maxScore <= WORD_TYPE_ARCHIVED_SCORE_MIN,
      )
    }
  }, [type])
  const optionsPracticeCount = useSelectOptionsWordListFilterFormPracticeCount()
  const optionsCategory = optionsWordListFilterFormCategory
  // const [optionsLesson, setOptionsLesson] = useState<any[]>([])

  const lessonTreeData = useMemo(() => {
    return optionsLesson.filter((option) => {
      return (
        option.label?.includes(searchLessonValue) ||
        option.children?.some((child: any) =>
          child.label?.includes(searchLessonValue),
        )
      )
    })
  }, [optionsLesson, searchLessonValue])

  useEffect(() => {
    const fetchListLesson = async () => {
      const reqData = { containUnPractice: true }
      const result = await callGetListCourse(reqData)
      console.log('callGetListCourse', reqData, result)
      const { data, statusCode, error } = result ?? {}
      if (Array.isArray(data)) {
        // setOptionsLesson(
        //   data.map((item) => {
        //     return {
        //       value: item.id,
        //       label: item.name,
        //     }
        //   }),
        // )
        // const options = [
        //   {
        //     value: 1,
        //     key: `course_1`,
        //     label: `Course 1: asd`,
        //     children: data.map((item) => {
        //       let label = item.name
        //       if ('number' === typeof item.sequence) {
        //         label = `Lesson ${item.sequence}: ` + label
        //       }
        //       return {
        //         value: item.id,
        //         key: `lesson_${item.id}`,
        //         label,
        //         parentKey: `course_1`,
        //       }
        //     }),
        //   },
        // ]
        const options = data.map((course) => {
          return {
            value: course.courseId,
            key: `course_${course.courseId}`,
            label: course.name,
            children: course.lessons?.map((lesson) => {
              let label = lesson.name
              if ('number' === typeof lesson.sequence) {
                label = `Lesson ${lesson.sequence}: ` + label
              }
              return {
                value: lesson.id,
                key: `lesson_${lesson.id}`,
                label,
                parentKey: `course_${course.courseId}`,
              }
            }),
          }
        })
        // const options = data.map((item) => {
        //   let label = item.name
        //   if ('number' === typeof item.sequence) {
        //     label = `Lesson ${item.sequence}: ` + label
        //   }
        //   return {
        //     // value: item.id,
        // dataId: item.id,
        //     value: `lesson_${item.id}`,
        //     label,
        //   }
        // })
        dispatch(
          wordsAction.setState({
            optionsWordListFilterFormLesson: options,
          }),
        )
      }
    }
    fetchListLesson()
  }, [callGetListCourse, dispatch])

  useEffect(() => {
    const { time, score, practiceCount, category, lesson } = wordListFiltering
    if (dropdownTimeOpen) {
      formFilterTime.setFieldsValue({ time: time?.label })
    }
    if (dropdownScoreOpen) {
      formFilterScore.setFieldsValue({ score: score?.label })
    }
    if (dropdownPracticeCountOpen) {
      formFilterPracticeCount.setFieldsValue({
        practiceCount: practiceCount?.label,
      })
    }
    if (dropdownCategoryOpen) {
      formFilterCategory.setFieldsValue({
        category: category.map(({ value }) => value),
      })
    }
    if (dropdownLessonOpen) {
      // formFilterLesson.setFieldsValue({
      //   lesson: lesson.map(({ value }) => value),
      // })
      setCheckedLesson(lesson.map(({ key }) => key))
    }
  }, [
    wordListFiltering,
    dropdownTimeOpen,
    formFilterTime,
    dropdownScoreOpen,
    formFilterScore,
    dropdownPracticeCountOpen,
    formFilterPracticeCount,
    dropdownCategoryOpen,
    formFilterCategory,
    dropdownLessonOpen,
    formFilterLesson,
  ])

  useEffect(() => {
    // console.log('useEffect', optionsScore, wordListFiltering?.score)
    const score = wordListFiltering?.score
    const targetOption = optionsScore.find(
      (option) => score?.label === option.label,
    )
    const formInstance = formFilterScore
    const itemKey = 'score'
    const itemValue = formInstance.getFieldValue(itemKey)
    // console.log(score, optionsScore, targetOption, itemValue)

    if (1 === optionsScore.length) {
      // console.log('asd', optionsScore[0])
      // to avoid duplicate fetch when clear only option and will set back the only option
      if (itemValue !== optionsScore[0].label) {
        formInstance.setFieldValue(itemKey, optionsScore[0].label)
        handleFilterItemScoreApply()
      }
      return
    }
    if (targetOption) {
      // console.log('qwe')
      return
    }
    // console.log('zxc')
    // to avoid options change first and trigger value not include in options change after
    if (null !== itemValue) {
      formInstance.setFieldValue(itemKey, null)
      handleFilterItemScoreApply()
    }
  }, [optionsScore, wordListFiltering?.score])

  const handleFilterItemTimeApply = () => {
    const formInstance = formFilterTime
    const itemKey = 'time'
    const options = optionsTime
    const formValues = formInstance.getFieldsValue(true)
    // console.log('handleFilterItemTimeApply', formValues)
    const optionSelected = formValues[itemKey]
      ? options.find(({ label }) => formValues[itemKey] === label)
      : null
    dispatch(wordsAction.setWordListFiltering({ [itemKey]: optionSelected }))
    dispatch(
      wordsAction.setWordListPagination({
        current: 1,
      }),
    )
    dispatch(wordsAction.setRefreshWordList(true))
  }
  const handleFilterItemTimeClear = () => {
    const formInstance = formFilterTime
    const itemKey = 'time'
    formInstance.setFieldValue(itemKey, null)

    handleFilterItemTimeApply()
  }
  const handleFilterItemTimeChange: FormProps['onFieldsChange'] = (
    changedFields,
    allFields,
  ) => {
    // console.log('handleFilterItemTimeChange', changedFields, allFields)
    const itemKey = 'time'
    const isFieldChanged = changedFields.some(({ name }) =>
      name.includes(itemKey),
    )
    if (!isFieldChanged) {
      return
    }
    handleFilterItemTimeApply()
  }

  const handleFilterItemScoreApply = () => {
    const formInstance = formFilterScore
    const itemKey = 'score'
    const options = optionsScore
    const formValues = formInstance.getFieldsValue(true)
    // console.log('handleFilterItemScoreApply', formValues)
    const optionSelected = formValues[itemKey]
      ? options.find(({ label }) => formValues[itemKey] === label)
      : null
    dispatch(wordsAction.setWordListFiltering({ [itemKey]: optionSelected }))
    dispatch(
      wordsAction.setWordListPagination({
        current: 1,
      }),
    )
    dispatch(wordsAction.setRefreshWordList(true))
  }
  const handleFilterItemScoreClear = () => {
    const formInstance = formFilterScore
    const itemKey = 'score'
    formInstance.setFieldValue(itemKey, null)

    handleFilterItemScoreApply()
  }
  const handleFilterItemScoreChange: FormProps['onFieldsChange'] = (
    changedFields,
    allFields,
  ) => {
    // console.log('handleFilterItemScoreChange', changedFields, allFields)
    const itemKey = 'score'
    const isFieldChanged = changedFields.some(({ name }) =>
      name.includes(itemKey),
    )
    if (!isFieldChanged) {
      return
    }
    handleFilterItemScoreApply()
  }

  const handleFilterItemPracticeCountApply = () => {
    const formInstance = formFilterPracticeCount
    const itemKey = 'practiceCount'
    const options = optionsPracticeCount
    const formValues = formInstance.getFieldsValue(true)
    // console.log('handleFilterItemPracticeCountApply', formValues)
    const optionSelected = formValues[itemKey]
      ? options.find(({ label }) => formValues[itemKey] === label)
      : null
    dispatch(wordsAction.setWordListFiltering({ [itemKey]: optionSelected }))
    dispatch(
      wordsAction.setWordListPagination({
        current: 1,
      }),
    )
    dispatch(wordsAction.setRefreshWordList(true))
  }
  const handleFilterItemPracticeCountClear = () => {
    const formInstance = formFilterPracticeCount
    const itemKey = 'practiceCount'
    formInstance.setFieldValue(itemKey, null)

    handleFilterItemPracticeCountApply()
  }
  const handleFilterItemPracticeCountChange: FormProps['onFieldsChange'] = (
    changedFields,
    allFields,
  ) => {
    // console.log('handleFilterItemPracticeCountChange', changedFields, allFields)
    const itemKey = 'practiceCount'
    const isFieldChanged = changedFields.some(({ name }) =>
      name.includes(itemKey),
    )
    if (!isFieldChanged) {
      return
    }
    handleFilterItemPracticeCountApply()
  }

  const handleFilterItemCategoryApply = () => {
    const formInstance = formFilterCategory
    const itemKey = 'category'
    const options = optionsCategory
    const formValues = formInstance.getFieldsValue(true)
    // console.log('handleFilterItemCategoryApply', formValues)
    const optionsSelected = options.filter(({ value }) =>
      formValues[itemKey].includes(value),
    )
    dispatch(wordsAction.setWordListFiltering({ [itemKey]: optionsSelected }))
    dispatch(
      wordsAction.setWordListPagination({
        current: 1,
      }),
    )
    dispatch(wordsAction.setRefreshWordList(true))
  }
  const handleFilterItemCategoryClear = () => {
    const formInstance = formFilterCategory
    const itemKey = 'category'
    formInstance.setFieldValue(itemKey, [])
  }

  const handleFilterItemLessonApply = () => {
    // const formInstance = formFilterLesson
    // const itemKey = 'lesson'
    // const options = optionsLesson
    // const formValues = formInstance.getFieldsValue()
    // // console.log('handleFilterItemLessonApply', formValues)
    // const optionsSelected = options.filter(({ value }) =>
    //   formValues[itemKey].includes(value),
    // )
    // dispatch(wordsAction.setWordListFiltering({ [itemKey]: optionsSelected }))
    // dispatch(
    //   wordsAction.setWordListPagination({
    //     current: 1,
    //   }),
    // )
    // dispatch(wordsAction.setRefreshWordList(true))

    const itemKey = 'lesson'
    const options = optionsLesson
    const checkedKeys = checkedLesson
    const courseKeys = (checkedKeys as string[]).filter((key: string) =>
      key.includes('course_'),
    )
    const optionsCourseSelected = options.filter(({ key }) =>
      courseKeys.includes(key as string),
    )
    const lessonKeys = (checkedKeys as string[]).filter((key: string) =>
      key.includes('lesson_'),
    )
    const optionsLessonSelected: WordsState['optionsWordListFilterFormLesson'] =
      []
    options.forEach((course) => {
      if (courseKeys.includes(course.key as string)) {
        return
      }
      course.children?.forEach(
        (lesson: WordsState['optionsWordListFilterFormLesson'][number]) => {
          if (lessonKeys.includes(lesson.key as string)) {
            optionsLessonSelected.push(lesson)
          }
        },
      )
    })
    const optionsSelected = [...optionsCourseSelected, ...optionsLessonSelected]
    dispatch(wordsAction.setWordListFiltering({ [itemKey]: optionsSelected }))
    dispatch(wordsAction.setWordListPagination({ current: 1 }))
    dispatch(wordsAction.setRefreshWordList(true))
  }
  const handleFilterItemLessonClear = () => {
    // const formInstance = formFilterLesson
    // const itemKey = 'lesson'
    // formInstance.setFieldValue(itemKey, [])

    setCheckedLesson([])
  }

  const handleFilterItemLessonCheck: TreeProps['onCheck'] = (
    checkedKeys,
    e,
  ) => {
    console.log('handleFilterItemLessonCheck', checkedKeys, e)
    setCheckedLesson(checkedKeys as string[])
  }

  const classesDropdownFooterBtn = classNames(
    stylesButton['btn-primary'],
    stylesButton['btn-block'],
  )

  return (
    <div className={styles.filterList}>
      <Dropdown
        dropdownRender={() => {
          return (
            <div className={styles.dropdownContent}>
              <Form
                form={formFilterTime}
                onFieldsChange={handleFilterItemTimeChange}
              >
                <div className={styles.dropdownContentMain}>
                  <Flex justify="space-between" align="center">
                    <div className={styles.dropdownContentTitle}>
                      Filter by Time
                    </div>
                    <button
                      className={stylesButton['btn-link']}
                      type="button"
                      onClick={handleFilterItemTimeClear}
                    >
                      Clear
                    </button>
                  </Flex>
                  <div className={styles.dropdownRadioGroupWrapper}>
                    <Form.Item name="time">
                      <Radio.Group>
                        {optionsTime.map((option) => (
                          <div
                            key={option.label}
                            className={styles.dropdownRadioItemWrapper}
                          >
                            <Radio value={option.label}>{option.label}</Radio>
                          </div>
                        ))}
                      </Radio.Group>
                    </Form.Item>
                  </div>
                </div>
                {false && (
                  <div className={styles.dropdownContentFooter}>
                    <button
                      className={classesDropdownFooterBtn}
                      type="button"
                      onClick={handleFilterItemTimeApply}
                    >
                      Apply
                    </button>
                  </div>
                )}
              </Form>
            </div>
          )
        }}
        trigger={['click']}
        destroyPopupOnHide={true}
        onOpenChange={(open) => setDropdownTimeOpen(open)}
      >
        <div className={styles.filterItem}>
          <div className={styles.filterItemLayout}>
            <div className={styles.filterIcon}>
              <TimeIcon />
            </div>
            <div className={styles.filterTitle}>Time</div>
            {isShowingArrow && (
              <CaretDownFilled
                className={styles.filterDropdownIcon}
                style={{
                  color: dropdownTimeOpen
                    ? dropdownIconColorOpened
                    : dropdownIconColor,
                  fontSize: 24,
                  transform: dropdownTimeOpen ? 'rotateX(180deg)' : '',
                }}
              />
            )}
          </div>
        </div>
      </Dropdown>
      <Dropdown
        dropdownRender={() => {
          return (
            <div className={styles.dropdownContent}>
              <Form
                form={formFilterScore}
                onFieldsChange={handleFilterItemScoreChange}
              >
                <div className={styles.dropdownContentMain}>
                  <Flex justify="space-between" align="center">
                    <div className={styles.dropdownContentTitle}>
                      Filter by Score
                    </div>
                    {optionsScore.length > 1 && (
                      <button
                        className={stylesButton['btn-link']}
                        type="button"
                        onClick={handleFilterItemScoreClear}
                      >
                        Clear
                      </button>
                    )}
                  </Flex>
                  <div className={styles.dropdownCheckboxGroupWrapper}>
                    <Form.Item name="score">
                      <Radio.Group>
                        {optionsScore.map((option) => (
                          <div
                            key={option.label}
                            className={styles.dropdownRadioItemWrapper}
                          >
                            <Radio value={option.label}>{option.label}</Radio>
                          </div>
                        ))}
                      </Radio.Group>
                    </Form.Item>
                  </div>
                </div>
                {false && (
                  <div className={styles.dropdownContentFooter}>
                    <button
                      className={classesDropdownFooterBtn}
                      type="button"
                      onClick={handleFilterItemScoreApply}
                    >
                      Apply
                    </button>
                  </div>
                )}
              </Form>
            </div>
          )
        }}
        trigger={['click']}
        destroyPopupOnHide={true}
        onOpenChange={(open) => setDropdownScoreOpen(open)}
      >
        <div className={styles.filterItem}>
          <div className={styles.filterItemLayout}>
            <div className={styles.filterIcon}>
              <ScoreIcon />
            </div>
            <div className={styles.filterTitle}>Score</div>
            {isShowingArrow && (
              <CaretDownFilled
                className={styles.filterDropdownIcon}
                style={{
                  color: dropdownScoreOpen
                    ? dropdownIconColorOpened
                    : dropdownIconColor,
                  fontSize: 24,
                  transform: dropdownScoreOpen ? 'rotateX(180deg)' : '',
                }}
              />
            )}
          </div>
        </div>
      </Dropdown>
      <Dropdown
        dropdownRender={() => {
          return (
            <div className={styles.dropdownContent}>
              <Form
                form={formFilterPracticeCount}
                onFieldsChange={handleFilterItemPracticeCountChange}
              >
                <div className={styles.dropdownContentMain}>
                  <Flex justify="space-between" align="center">
                    <div className={styles.dropdownContentTitle}>
                      Filter by Practice Count
                    </div>
                    <button
                      className={stylesButton['btn-link']}
                      type="button"
                      onClick={handleFilterItemPracticeCountClear}
                    >
                      Clear
                    </button>
                  </Flex>
                  <div className={styles.dropdownCheckboxGroupWrapper}>
                    <Form.Item name="practiceCount">
                      <Radio.Group>
                        {optionsPracticeCount.map((option) => (
                          <div
                            key={option.label}
                            className={styles.dropdownRadioItemWrapper}
                          >
                            <Radio value={option.label}>{option.label}</Radio>
                          </div>
                        ))}
                      </Radio.Group>
                    </Form.Item>
                  </div>
                </div>
                {false && (
                  <div className={styles.dropdownContentFooter}>
                    <button
                      className={classesDropdownFooterBtn}
                      type="button"
                      onClick={handleFilterItemPracticeCountApply}
                    >
                      Apply
                    </button>
                  </div>
                )}
              </Form>
            </div>
          )
        }}
        trigger={['click']}
        destroyPopupOnHide={true}
        onOpenChange={(open) => setDropdownPracticeCountOpen(open)}
      >
        <div className={styles.filterItem}>
          <div className={styles.filterItemLayout}>
            <div className={styles.filterIcon}>
              <PracticeCountIcon />
            </div>
            <div className={styles.filterTitle}>Practice Count</div>
            {isShowingArrow && (
              <CaretDownFilled
                className={styles.filterDropdownIcon}
                style={{
                  color: dropdownPracticeCountOpen
                    ? dropdownIconColorOpened
                    : dropdownIconColor,
                  fontSize: 24,
                  transform: dropdownPracticeCountOpen ? 'rotateX(180deg)' : '',
                }}
              />
            )}
          </div>
        </div>
      </Dropdown>
      <Dropdown
        dropdownRender={() => {
          return (
            <div className={styles.dropdownContent}>
              <Form form={formFilterCategory}>
                <div className={styles.dropdownContentMain}>
                  <Flex justify="space-between" align="center">
                    <div className={styles.dropdownContentTitle}>
                      Filter by category
                    </div>
                    <button
                      className={stylesButton['btn-link']}
                      type="button"
                      onClick={handleFilterItemCategoryClear}
                    >
                      Clear
                    </button>
                  </Flex>
                  <div className={styles.dropdownCheckboxGroupWrapper}>
                    <Form.Item name="category">
                      <Checkbox.Group>
                        {optionsCategory.map((option) => (
                          <div
                            key={option.value}
                            className={styles.dropdownCheckboxItemWrapper}
                          >
                            <Checkbox value={option.value}>
                              {option.label}
                            </Checkbox>
                          </div>
                        ))}
                      </Checkbox.Group>
                    </Form.Item>
                  </div>
                </div>
                <div className={styles.dropdownContentFooter}>
                  <button
                    className={classesDropdownFooterBtn}
                    type="button"
                    onClick={handleFilterItemCategoryApply}
                  >
                    Apply
                  </button>
                </div>
              </Form>
            </div>
          )
        }}
        trigger={['click']}
        destroyPopupOnHide={true}
        onOpenChange={(open) => setDropdownCategoryOpen(open)}
      >
        <div className={styles.filterItem}>
          <div className={styles.filterItemLayout}>
            <div className={styles.filterIcon}>
              <CategoryIcon />
            </div>
            <div className={styles.filterTitle}>Category</div>
            {isShowingArrow && (
              <CaretDownFilled
                className={styles.filterDropdownIcon}
                style={{
                  color: dropdownCategoryOpen
                    ? dropdownIconColorOpened
                    : dropdownIconColor,
                  fontSize: 24,
                  transform: dropdownCategoryOpen ? 'rotateX(180deg)' : '',
                }}
              />
            )}
          </div>
        </div>
      </Dropdown>
      <Dropdown
        dropdownRender={() => {
          return (
            <div className={styles.dropdownContent}>
              <Form form={formFilterLesson}>
                <div className={styles.dropdownContentMain}>
                  <Flex justify="space-between" align="center">
                    <div className={styles.dropdownContentTitle}>
                      Filter by lesson
                    </div>
                    <button
                      className={stylesButton['btn-link']}
                      type="button"
                      onClick={handleFilterItemLessonClear}
                    >
                      Clear
                    </button>
                  </Flex>
                  <div
                    className={classNames(
                      styles.dropdownCheckboxGroupWrapper,
                      `flex flex-col gap-2 py-2`,
                    )}
                  >
                    {/* <Form.Item name="lesson">
                      <Checkbox.Group>
                        {optionsLesson.map((option) => (
                          <div
                            key={option.value}
                            className={styles.dropdownCheckboxItemWrapper}
                          >
                            <Checkbox value={option.value}>
                              {option.label}
                            </Checkbox>
                          </div>
                        ))}
                      </Checkbox.Group>
                    </Form.Item> */}
                    <Input.Search
                      placeholder="Search Lesson"
                      allowClear
                      defaultValue={searchLessonValue}
                      onSearch={setSearchLessonValue}
                      onClear={() => setSearchLessonValue('')}
                    />
                    <Tree
                      className={`-ml-[28px]`}
                      treeData={lessonTreeData as DataNode[]}
                      checkedKeys={checkedLesson}
                      checkable={true}
                      defaultExpandAll={false}
                      defaultExpandParent={false}
                      disabled={false}
                      selectable={false}
                      fieldNames={{
                        title: 'label',
                      }}
                      showIcon={false}
                      showLine={false}
                      onCheck={handleFilterItemLessonCheck}
                    />
                    {searchLessonValue && lessonTreeData.length === 0 && (
                      <div>{`No search result`}</div>
                    )}
                  </div>
                </div>
                <div className={styles.dropdownContentFooter}>
                  <button
                    className={classesDropdownFooterBtn}
                    type="button"
                    onClick={handleFilterItemLessonApply}
                  >
                    Apply
                  </button>
                </div>
              </Form>
            </div>
          )
        }}
        trigger={['click']}
        destroyPopupOnHide={true}
        onOpenChange={(open) => setDropdownLessonOpen(open)}
      >
        <div className={styles.filterItem}>
          <div className={styles.filterItemLayout}>
            <div className={styles.filterIcon}>
              <LessonIcon />
            </div>
            <div className={styles.filterTitle}>Lesson</div>
            {isShowingArrow && (
              <CaretDownFilled
                className={styles.filterDropdownIcon}
                style={{
                  color: dropdownLessonOpen
                    ? dropdownIconColorOpened
                    : dropdownIconColor,
                  fontSize: 24,
                  transform: dropdownLessonOpen ? 'rotateX(180deg)' : '',
                }}
              />
            )}
          </div>
        </div>
      </Dropdown>
    </div>
  )
}

export default ListFiltering
