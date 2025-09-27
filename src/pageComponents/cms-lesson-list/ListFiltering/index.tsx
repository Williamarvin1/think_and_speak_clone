import { useEffect } from 'react'
import styles from './index.module.scss'
import { Col, Form, Input, Row, Select } from 'antd'
import { optionsLessonStatus } from '~/constant/cmsLesson'
import { useDispatch } from 'react-redux'
import { cmsLessonActions, selectCmsLesson } from '~/redux/cmsLesson/slice'
import { useSelector } from 'react-redux'
import { SearchProps } from 'antd/es/input'

interface Props {}

export default function ListFiltering({}: Props) {
  const dispatch = useDispatch()

  const [form] = Form.useForm()

  const { listFiltering } = useSelector(selectCmsLesson)

  useEffect(() => {
    form.setFieldsValue(listFiltering)
  }, [form, listFiltering])

  const handleFormItemSearch: SearchProps['onSearch'] = (value, e, info) => {
    // console.log('handleFormItemSearch', value, e, info)
    if ('input' === info?.source) {
      handleFormSubmit()
    }
    if ('clear' === info?.source) {
      // setTimeout(() => {
      //   handleFormSubmit()
      // }, 0)
    }
  }

  const handleFormSubmit = () => {
    const formValues = form.getFieldsValue()
    // console.log('handleSubmit', formValues)
    dispatch(cmsLessonActions.setListFiltering(formValues))
    dispatch(cmsLessonActions.setReloadList(true))
  }

  return (
    <div>
      <Form form={form}>
        <Row gutter={[16, 16]}>
          <Col span={6}>
            <Form.Item name="name">
              <Input.Search
                placeholder="Lesson Name"
                autoComplete="off"
                allowClear
                maxLength={50}
                onSearch={handleFormItemSearch}
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="status">
              <Select
                placeholder="Lesson Status"
                allowClear
                onChange={handleFormSubmit}
              >
                {optionsLessonStatus.map((option) => {
                  return (
                    <Select.Option key={option.key} value={option.value}>
                      {option.label}
                    </Select.Option>
                  )
                })}
              </Select>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </div>
  )
}
