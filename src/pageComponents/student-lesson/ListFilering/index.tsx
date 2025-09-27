import React, { useEffect, useState, useRef, useMemo } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components//button.module.scss'
import { Flex, Dropdown, Checkbox, Form, Radio, FormProps } from 'antd'
import { CaretDownFilled } from '@ant-design/icons'
import TimeIcon from '~/assets/icons/TimeIcon'
import PracticeCountIcon from '~/assets/icons/PracticeCountIcon'
import classNames from 'classnames'
import { useDispatch } from 'react-redux'
import { selectLesson, lessonAction } from '~/redux/lesson/slice'
import {
  optionsLessonListFilterFormTime,
  optionsLessonListFilterFormPracticeStatus,
} from '~/constant/lesson'
import { useSelector } from 'react-redux'

interface Props {}

const dropdownIconColor = '#a3cef3'
const dropdownIconColorOpened = '#266aa3'

const ListFiltering: React.FC<Props> = ({}) => {
  const dispatch = useDispatch()

  const { listFiltering } = useSelector(selectLesson)

  const [dropdownTimeOpen, setDropdownTimeOpen] = useState(false)
  const [dropdownPracticeStatusOpen, setDropdownPracticeStatusOpen] =
    useState(false)

  const [formFilterTime] = Form.useForm()
  const [formFilterPracticeStatus] = Form.useForm()

  const optionsTime = optionsLessonListFilterFormTime
  const optionsPracticeStatus = optionsLessonListFilterFormPracticeStatus

  useEffect(() => {
    const { time, practiceStatus } = listFiltering
    if (dropdownTimeOpen) {
      formFilterTime.setFieldsValue({ time: time?.label })
    }
    if (dropdownPracticeStatusOpen) {
      formFilterPracticeStatus.setFieldsValue({
        practiceStatus: practiceStatus?.label,
      })
    }
  }, [
    dropdownTimeOpen,
    formFilterTime,
    formFilterPracticeStatus,
    listFiltering,
    dropdownPracticeStatusOpen,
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
    dispatch(lessonAction.updateListFiltering({ [itemKey]: optionSelected }))
    dispatch(
      lessonAction.updateListPagination({
        current: 1,
      }),
    )
    dispatch(lessonAction.setState({ refreshList: true }))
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

  const handleFilterItemPracticeStatusApply = () => {
    const formInstance = formFilterPracticeStatus
    const itemKey = 'practiceStatus'
    const options = optionsPracticeStatus
    const formValues = formInstance.getFieldsValue(true)
    // console.log('handleFilterItemPracticeStatusApply', formValues)
    const optionSelected = formValues[itemKey]
      ? options.find(({ label }) => formValues[itemKey] === label)
      : null
    dispatch(lessonAction.updateListFiltering({ [itemKey]: optionSelected }))
    dispatch(
      lessonAction.updateListPagination({
        current: 1,
      }),
    )
    dispatch(lessonAction.setState({ refreshList: true }))
  }
  const handleFilterItemPracticeStatusClear = () => {
    const formInstance = formFilterPracticeStatus
    const itemKey = 'practiceStatus'
    formInstance.setFieldValue(itemKey, null)

    handleFilterItemPracticeStatusApply()
  }
  const handleFilterItemPracticeStatusChange: FormProps['onFieldsChange'] = (
    changedFields,
    allFields,
  ) => {
    // console.log(
    //   'handleFilterItemPracticeStatusChange',
    //   changedFields,
    //   allFields,
    // )
    const itemKey = 'practiceStatus'
    const isFieldChanged = changedFields.some(({ name }) =>
      name.includes(itemKey),
    )
    if (!isFieldChanged) {
      return
    }
    handleFilterItemPracticeStatusApply()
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
                      Filter by Practice Time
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
          <Flex align="center" gap={10}>
            <div className={styles.filterIcon}>
              <TimeIcon />
            </div>
            <div className={styles.filterTitle}>Practice Time</div>
            {/* <CaretDownFilled
              className={styles.filterDropdownIcon}
              style={{
                color: dropdownTimeOpen
                  ? dropdownIconColorOpened
                  : dropdownIconColor,
                fontSize: 24,
                transform: dropdownTimeOpen ? 'rotateX(180deg)' : '',
              }}
            /> */}
          </Flex>
        </div>
      </Dropdown>
      <Dropdown
        dropdownRender={() => {
          return (
            <div className={styles.dropdownContent}>
              <Form
                form={formFilterPracticeStatus}
                onFieldsChange={handleFilterItemPracticeStatusChange}
              >
                <div className={styles.dropdownContentMain}>
                  <Flex justify="space-between" align="center">
                    <div className={styles.dropdownContentTitle}>
                      Filter by Practice Status
                    </div>
                    <button
                      className={stylesButton['btn-link']}
                      type="button"
                      onClick={handleFilterItemPracticeStatusClear}
                    >
                      Clear
                    </button>
                  </Flex>
                  <div className={styles.dropdownCheckboxGroupWrapper}>
                    <Form.Item name="practiceStatus">
                      <Radio.Group>
                        {optionsPracticeStatus.map((option) => (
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
                      onClick={handleFilterItemPracticeStatusApply}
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
        onOpenChange={(open) => setDropdownPracticeStatusOpen(open)}
      >
        <div className={styles.filterItem}>
          <Flex align="center" gap={10}>
            <div className={styles.filterIcon}>
              <PracticeCountIcon />
            </div>
            <div className={styles.filterTitle}>Practice Status</div>
            {/* <CaretDownFilled
              className={styles.filterDropdownIcon}
              style={{
                color: dropdownPracticeStatusOpen
                  ? dropdownIconColorOpened
                  : dropdownIconColor,
                fontSize: 24,
                transform: dropdownPracticeStatusOpen ? 'rotateX(180deg)' : '',
              }}
            /> */}
          </Flex>
        </div>
      </Dropdown>
    </div>
  )
}

export default ListFiltering
