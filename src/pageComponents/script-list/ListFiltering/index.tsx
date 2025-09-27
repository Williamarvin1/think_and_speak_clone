import React, { useEffect, useState, useRef, useMemo } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components//button.module.scss'
import { Flex, Dropdown, Checkbox, Form, Radio, FormProps } from 'antd'
import { CaretDownFilled } from '@ant-design/icons'
import TimeIcon from '~/assets/icons/TimeIcon'
import ScoreIcon from '~/assets/icons/ScoreIcon'
import PracticeCountIcon from '~/assets/icons/PracticeCountIcon'
import classNames from 'classnames'
import { useDispatch } from 'react-redux'
import {
  selectScripts,
  scriptsAction,
  useSelectOptionsScriptListFilterFormPracticeCount,
} from '~/redux/scripts/slice'
import {
  optionsScriptListFilterFormScore,
  optionsScriptListFilterFormTime,
} from '~/constant/scripts'
import { useSelector } from 'react-redux'

interface Props {}

const dropdownIconColor = '#a3cef3'
const dropdownIconColorOpened = '#266aa3'

const ListFiltering: React.FC<Props> = ({}) => {
  const dispatch = useDispatch()

  const isShowingArrow = false

  const { scriptListFiltering } = useSelector(selectScripts)

  const [dropdownTimeOpen, setDropdownTimeOpen] = useState(false)
  const [dropdownScoreOpen, setDropdownScoreOpen] = useState(false)
  const [dropdownPracticeCountOpen, setDropdownPracticeCountOpen] =
    useState(false)

  const [formFilterTime] = Form.useForm()
  const [formFilterScore] = Form.useForm()
  const [formFilterPracticeCount] = Form.useForm()

  const optionsTime = optionsScriptListFilterFormTime
  const optionsScore = optionsScriptListFilterFormScore
  const optionsPracticeCount =
    useSelectOptionsScriptListFilterFormPracticeCount()

  useEffect(() => {
    const { time, score, practiceCount } = scriptListFiltering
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
  }, [
    scriptListFiltering,
    dropdownTimeOpen,
    formFilterTime,
    dropdownScoreOpen,
    formFilterScore,
    dropdownPracticeCountOpen,
    formFilterPracticeCount,
  ])

  const handleFilterItemTimeApply = () => {
    const formInstance = formFilterTime
    const itemKey = 'time'
    const options = optionsTime
    const formValues = formInstance.getFieldsValue(true)
    // console.log('handleFilterItemTimeApply', formValues)
    const optionSelected = formValues[itemKey]
      ? options.find(({ label }) => formValues[itemKey] === label)
      : null
    dispatch(
      scriptsAction.setScriptListFiltering({ [itemKey]: optionSelected }),
    )
    dispatch(
      scriptsAction.setScriptListPagination({
        current: 1,
      }),
    )
    dispatch(scriptsAction.setRefreshScriptList(true))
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
    dispatch(
      scriptsAction.setScriptListFiltering({ [itemKey]: optionSelected }),
    )
    dispatch(
      scriptsAction.setScriptListPagination({
        current: 1,
      }),
    )
    dispatch(scriptsAction.setRefreshScriptList(true))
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
    dispatch(
      scriptsAction.setScriptListFiltering({ [itemKey]: optionSelected }),
    )
    dispatch(
      scriptsAction.setScriptListPagination({
        current: 1,
      }),
    )
    dispatch(scriptsAction.setRefreshScriptList(true))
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
            <div>Time</div>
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
                    <button
                      className={stylesButton['btn-link']}
                      type="button"
                      onClick={handleFilterItemScoreClear}
                    >
                      Clear
                    </button>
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
            <div>Score</div>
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
            <div>Practice Count</div>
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
    </div>
  )
}

export default ListFiltering
