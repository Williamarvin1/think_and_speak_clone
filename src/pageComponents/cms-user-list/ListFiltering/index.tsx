import { use, useEffect, useMemo } from 'react'
import styles from './index.module.scss'
import { Col, Form, Input, Row, Select, Space } from 'antd'
import { useDispatch } from 'react-redux'
import { cmsUserActions, selectCmsUser } from '~/redux/cmsUser/slice'
import { useSelector } from 'react-redux'
import { SearchProps } from 'antd/es/input'
import { useSelectSchoolList } from '~/redux/appCms/slice'

interface Props {}

export default function ListFiltering({}: Props) {
  const dispatch = useDispatch()

  const [form] = Form.useForm()

  const { listFiltering } = useSelector(selectCmsUser)
  const { schoolList } = useSelectSchoolList()

  useEffect(() => {
    form.setFieldsValue(listFiltering)
  }, [form, listFiltering])

  const optionsSchool = useMemo(() => {
    return schoolList.map((school) => {
      return {
        key: school.id,
        value: school.id,
        label: school.name,
        data: school,
      }
    })
  }, [schoolList])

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
    dispatch(cmsUserActions.setListFiltering(formValues))
    dispatch(cmsUserActions.setReloadList(true))
  }

  return (
    <div>
      <Form form={form}>
        <Row gutter={[16, 16]}>
          {/* <Col span={6}>
            <Form.Item name="name">
              <Input.Search
                placeholder="Student Name"
                autoComplete="off"
                allowClear
                maxLength={50}
                onSearch={handleFormItemSearch}
              />
            </Form.Item>
          </Col> */}
          <Col span={6}>
            <Form.Item name="email">
              <Input.Search
                placeholder="E-Mail"
                autoComplete="off"
                allowClear
                maxLength={50}
                onSearch={handleFormItemSearch}
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="schoolId">
              <Select
                placeholder="School"
                allowClear
                showSearch
                filterOption={(input, option) => {
                  return [option?.label, option?.data.region].some((v) =>
                    v?.toLowerCase().includes(input.toLowerCase()),
                  )
                }}
                options={optionsSchool}
                optionRender={(option, { index }) => {
                  return (
                    <Space>
                      <span>({option.data.data.region})</span>
                      <span>{option.data.label}</span>
                    </Space>
                  )
                }}
                onChange={handleFormSubmit}
              ></Select>
            </Form.Item>
          </Col>
          {/* <Col span={6}>
            <Form.Item name="courseId">
              <Select
                placeholder="Course"
                allowClear
                onChange={handleFormSubmit}
              ></Select>
            </Form.Item>
          </Col> */}
        </Row>
      </Form>
    </div>
  )
}
