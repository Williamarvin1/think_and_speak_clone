import { use, useEffect, useMemo } from 'react'
import styles from './index.module.scss'
import { Col, Form, Input, Row, Select, Space } from 'antd'
import { useDispatch } from 'react-redux'
import { cmsOrderActions, selectCmsOrder } from '~/redux/cmsOrder/slice'
import { useSelector } from 'react-redux'
import { SearchProps } from 'antd/es/input'
import { useSelectSubscriptionPlanList } from '~/redux/appCms/slice'
import { OrderStatus } from '~/constant/cmsOrder'

const optionsStatus = Object.entries(OrderStatus).map(([k, v]) => {
  return {
    key: k,
    value: v,
    label: k,
  }
})

interface Props {}

export default function ListFiltering({}: Props) {
  const dispatch = useDispatch()

  const [form] = Form.useForm()

  const { listFiltering } = useSelector(selectCmsOrder)
  const { subscriptionPlanList } = useSelectSubscriptionPlanList()

  useEffect(() => {
    form.setFieldsValue(listFiltering)
  }, [form, listFiltering])

  const optionsSubscriptionPlan = useMemo(() => {
    return subscriptionPlanList.map((item) => {
      return {
        key: item.id,
        value: item.id,
        label: item.name,
        data: item,
      }
    })
  }, [subscriptionPlanList])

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
    dispatch(cmsOrderActions.setListFiltering(formValues))
    dispatch(cmsOrderActions.setReloadList(true))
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
            <Form.Item name="status">
              <Select
                placeholder="Status"
                allowClear
                showSearch
                options={optionsStatus}
                onChange={handleFormSubmit}
              ></Select>
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="productId">
              <Select
                placeholder="Subscription Type"
                allowClear
                showSearch
                // filterOption={(input, option) => {
                //   return [option?.label, option?.data.region].some((v) =>
                //     v?.toLowerCase().includes(input.toLowerCase()),
                //   )
                // }}
                options={optionsSubscriptionPlan}
                // optionRender={(option, { index }) => {
                //   return (
                //     <Space>
                //       <span>({option.data.data.region})</span>
                //       <span>{option.data.label}</span>
                //     </Space>
                //   )
                // }}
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
