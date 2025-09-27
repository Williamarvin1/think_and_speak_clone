import React, { useEffect, useState } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components//button.module.scss'
import { Checkbox, CheckboxProps, Dropdown, Form } from 'antd'
import { CaretDownFilled } from '@ant-design/icons'
import { useDispatch } from 'react-redux'
import { selectVocabBank, vocabBankActions } from '../../slice'
import classNames from 'classnames'
import { useSelector } from 'react-redux'

const dropdownIconColor = '#31D05B'
const dropdownIconColorOpened = '#31D05B'

export interface WordListFilteringProps {}

export default function WordListFiltering(props: WordListFilteringProps) {
  const dispatch = useDispatch()

  const [form] = Form.useForm()

  const formDefn = {
    status: { key: 'status', label: 'Learning Status' },
  }

  const formValueStatus = Form.useWatch(formDefn.status.key, form)

  const { wordListFiltering } = useSelector(selectVocabBank)

  const [dropdownStatusOpen, setDropdownStatusOpen] = useState(false)
  const optionsStatus = [
    { value: 'Not Started', label: 'Not Started' },
    { value: 'In Progress', label: 'In Progress' },
    { value: 'Mastered', label: 'Mastered' },
  ]

  const isFormItemStatusSelectAll = optionsStatus.every((option) =>
    formValueStatus?.includes(option.value),
  )
  const isFormItemStatusSelected = formValueStatus?.length > 0
  const handleFormItemStatusSelectAllChange: CheckboxProps['onChange'] = (
    e,
  ) => {
    const checked = e.target.checked
    // console.log('handleFormItemStatusSelectAllChange', e, checked)
    if (checked) {
      form.setFieldsValue({
        [formDefn.status.key]: optionsStatus.map((option) => option.value),
      })
    } else {
      form.setFieldsValue({
        [formDefn.status.key]: [],
      })
    }
  }

  const handleFilterItemStatusApply = () => {
    const formInstance = form
    const itemKey = formDefn.status.key
    const options = optionsStatus
    const formValues = formInstance.getFieldsValue()
    // console.log('handleFilterItemCategoryApply', formValues)
    const optionsSelected = options.filter(({ value }) =>
      formValues[itemKey]?.includes(value),
    )
    dispatch(
      vocabBankActions.setWordListFiltering({ [itemKey]: optionsSelected }),
    )
    dispatch(
      vocabBankActions.setState({
        refreshWordList: true,
      }),
    )
  }
  const handleFilterItemStatusClear = () => {
    const formInstance = form
    const itemKey = formDefn.status.key
    formInstance.setFieldValue(itemKey, [])
  }

  useEffect(() => {
    if (dropdownStatusOpen) {
      form.setFieldsValue({
        [formDefn.status.key]: wordListFiltering[formDefn.status.key]?.map(
          ({ value }: { value: string }) => value,
        ),
      })
    }
  }, [wordListFiltering, form, dropdownStatusOpen, formDefn.status.key])

  const classesDropdownFooterBtn = classNames(
    stylesButton['btn-primary'],
    stylesButton['btn-block'],
  )

  return (
    <Form
      form={form}
      // onFieldsChange={handleFilterItemChange}
    >
      <div className={styles.filterList}>
        <Dropdown
          dropdownRender={() => {
            return (
              <div className={styles.dropdownContent}>
                <div className={styles.dropdownContentMain}>
                  <div className={`flex justify-between items-center`}>
                    <div className={styles.dropdownContentTitle}>
                      {`Filter by ${formDefn.status.label}`}
                    </div>
                    <button
                      className={stylesButton['btn-link']}
                      type="button"
                      onClick={handleFilterItemStatusClear}
                    >
                      {`Clear`}
                    </button>
                  </div>
                  <div className={styles.dropdownCheckboxGroupWrapper}>
                    <div className={styles.dropdownCheckboxItemWrapper}>
                      <Checkbox
                        checked={isFormItemStatusSelectAll}
                        indeterminate={
                          !isFormItemStatusSelectAll && isFormItemStatusSelected
                        }
                        onChange={handleFormItemStatusSelectAllChange}
                      >
                        {`All`}
                      </Checkbox>
                    </div>
                    <Form.Item name={formDefn.status.key}>
                      <Checkbox.Group>
                        {optionsStatus.map((option) => (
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
                    onClick={handleFilterItemStatusApply}
                  >
                    {`Apply`}
                  </button>
                </div>
              </div>
            )
          }}
          trigger={['click']}
          destroyPopupOnHide={true}
          onOpenChange={(open) => setDropdownStatusOpen(open)}
        >
          <div className={styles.filterItem}>
            <div className={`flex items-center gap-2`}>
              <div className={styles.filterTitle}>{`Learning Status`}</div>
              <CaretDownFilled
                className={styles.filterDropdownIcon}
                style={{
                  color: dropdownStatusOpen
                    ? dropdownIconColorOpened
                    : dropdownIconColor,
                  fontSize: 24,
                  transform: dropdownStatusOpen ? 'rotateX(180deg)' : '',
                }}
              />
            </div>
          </div>
        </Dropdown>
      </div>
    </Form>
  )
}
