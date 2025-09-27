import { useCallback, useEffect, useMemo } from 'react'
import styles from './index.module.scss'
import {
  Button,
  Divider,
  message,
  Space,
  Table,
  Modal,
  Badge,
  Dropdown,
  Tooltip,
  List as AntdList,
  Avatar,
  Tag,
  Switch,
  MenuProps,
} from 'antd'
import { useSelector, useDispatch } from 'react-redux'
import { cmsOrderActions, selectCmsOrder } from '~/redux/cmsOrder/slice'
import ListPagination from '../ListPagination'
import {
  GetListSubscriptionOrderItem,
  useCallGetListSubscriptionOrder,
} from '~/api/call/adminPlatform/callOrderApi'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { format, parse } from 'date-fns'
import { useRouter } from 'next/router'
import { MenuInfo } from 'rc-menu/lib/interface'
import { EllipsisOutlined } from '@ant-design/icons'
import { useSelectSubscriptionPlanList } from '~/redux/appCms/slice'

const placeholder = '-'

type TableListItem = GetListSubscriptionOrderItem

interface Props {}

export default function List({}: Props) {
  const router = useRouter()
  const dispatch = useDispatch()

  const {
    listData,
    reloadList,
    listFiltering,
    listSorting,
    listPagination,
    isLoadingList,
  } = useSelector(selectCmsOrder)

  const { subscriptionPlanList } = useSelectSubscriptionPlanList()

  const dataSource = listData

  const dropdownMenuItems: MenuProps['items'] = [
    // { key: 'Refund', label: 'Refund' },
    { key: 'Download Receipt', label: 'Download Receipt' },
  ]

  const { call: callGetList, isLoading: isLoadingGetList } =
    useCallGetListSubscriptionOrder()
  // const { call: callDelete, isLoading: isLoadingDelete } = useCallDeleteUser()

  const fetchGetList = useCallback(async () => {
    // const { name, status } = listFiltering
    const reqData = {
      ...listFiltering,
      sort: listSorting,
      pageNum: listPagination.current,
      pageSize: listPagination.pageSize,
    }
    // @ts-ignore
    const result = await callGetList(reqData)
    console.log('callGetList', reqData, result)
    dispatch(cmsOrderActions.setReloadList(false))
    const { statusCode, data, error } = result ?? {}
    if (200 !== statusCode || !data) {
      message.error(error?.message || `Request failed`)
      return
    }
    dispatch(cmsOrderActions.setListData(data.records))
    dispatch(cmsOrderActions.setListPagination({ total: data.total }))
  }, [callGetList, dispatch, listFiltering, listPagination, listSorting])

  useEffect(() => {
    dispatch(cmsOrderActions.setReloadList(true))
  }, [dispatch])

  useEffect(() => {
    if (reloadList && !isLoadingGetList) {
      fetchGetList()
    }
  }, [fetchGetList, isLoadingGetList, reloadList])

  useEffect(() => {
    dispatch(cmsOrderActions.setIsLoadingList(isLoadingGetList))
  }, [dispatch, isLoadingGetList])

  const handleRowSelectionChange = (
    selectedRowKeys: React.Key[],
    selectedRows: any[],
  ) => {
    // console.log('handleRowSelectionChange', selectedRowKeys, selectedRows)
  }

  const handleListItemInfo = (item: TableListItem) => {
    // console.log('handleListItemInfo', item)
  }

  const handleListItemEdit = (item: TableListItem) => {
    // console.log('handleListItemEdit', item)
    // router.push(`/cms/users/${item.id}/edit`)
  }

  const handleListItemDelete = (item: TableListItem) => {
    // console.log('handleListItemDelete', item)
    // Modal.confirm({
    //   title: `Delete user "${[item.lastName, item.firstName].filter((v) => v).join(' ')}"?`,
    //   cancelText: 'Cancel',
    //   okText: 'Confirm',
    //   okButtonProps: { danger: true },
    //   onOk: async () => {
    //     message.loading({ content: `Deleting lesson`, key: 'delete' })
    //     const reqData = [item.id]
    //     const result = await callDelete(reqData)
    //     // console.log('callDelete', reqData, result)
    //     const { statusCode, data, error } = result ?? {}
    //     if (200 !== statusCode) {
    //       message.error({
    //         content: error?.message || `Request failed`,
    //         key: 'delete',
    //       })
    //       return
    //     }
    //     message.success({
    //       content: `Delete user succeed`,
    //       key: 'delete',
    //     })
    //     dispatch(cmsOrderActions.setReloadList(true))
    //   },
    // })
  }

  // @ts-ignore
  const handleDropdownMenuItemClick = ({ key }, item) => {
    console.log('handleDropdownMenuItemClick', key, item)
    if ('Refund' === key) {
      handleListItemRefund(item)
      return
    }
    if ('Download Receipt' === key) {
      handleListItemDownReceipt(item)
      return
    }
  }

  const handleListItemDownReceipt = (item: TableListItem) => {}

  const handleListItemRefund = (item: TableListItem) => {}

  return (
    <>
      <div className={`relative`}>
        <LoadingOverlay isLoading={isLoadingList} />
        <Table<TableListItem>
          className={styles.table}
          rowKey={'id'}
          // tableLayout="fixed"
          // rowSelection={{
          //   type: 'checkbox',
          //   onChange: handleRowSelectionChange,
          // }}
          dataSource={dataSource}
          pagination={false}
          columns={[
            // {
            //   key: 'number',
            //   // title: 'Number',
            //   title: '#',
            //   align: 'center',
            //   render: (value, record, index) => (
            //     // <a onClick={() => handleListItemInfo(record)}>
            //     //   Lesson {record.id}
            //     // </a>
            //     // <div>Lesson {record.id}</div>
            //     <div>{record.id}</div>
            //   ),
            // },
            {
              dataIndex: 'ID',
              title: 'ID',
              width: 120,
              render(value, record, index) {
                return record['id']
              },
            },
            {
              dataIndex: 'Name',
              title: 'Name',
              width: 150,
              render(value, record, index) {
                return [record['lastname'], record['firstname']]
                  .filter((v) => v)
                  .join(' ')
              },
            },
            {
              dataIndex: 'E-Mail',
              title: 'E-Mail',
              width: 150,
              render(value, record, index) {
                return record['email']
              },
            },
            {
              dataIndex: 'Status',
              title: 'Status',
              width: 120,
              render(value, record, index) {
                const { status } = record
                if ('active' === status) {
                  return <Tag color="success">{status.toUpperCase()}</Tag>
                }
                if ('incomplete' === status) {
                  return <Tag color="warning">{status.toUpperCase()}</Tag>
                }
                return <Tag>{status.toUpperCase()}</Tag>
              },
            },
            {
              dataIndex: 'Subscription Type',
              title: 'Subscription Type',
              width: 150,
              render(value, record, index) {
                const product = subscriptionPlanList?.find(
                  (item) => record['productId'] === item['id'],
                )
                if (product) {
                  return product['name']
                }
                return placeholder
              },
            },
            {
              dataIndex: 'Order Amount',
              title: 'Order Amount',
              width: 150,
              render(value, record, index) {
                return [
                  record['currency'],
                  record['subscriptionAmount']?.toLocaleString(),
                ]
                  .filter((v) => v)
                  .join(' ')
              },
            },
            {
              dataIndex: 'Payment Method',
              title: 'Payment Method',
              width: 120,
              render(value, record, index) {
                return 'stripe' === record['payments']?.[0]?.paymentMethod
                  ? 'Credit Card'
                  : placeholder
              },
            },
            {
              dataIndex: 'Renewal Cycle',
              title: 'Renewal Cycle',
              width: 150,
              render(value, record, index) {
                return record['type']
              },
            },
            {
              dataIndex: 'Auto-Renewal',
              title: 'Auto-Renewal',
              width: 150,
              render(value, record, index) {
                return <Switch checked={!!record['autoCycle']} disabled />
              },
            },
            {
              dataIndex: 'Validity Period',
              title: 'Validity Period',
              width: 200,
              render: (value, record, index) => {
                let startDate: any
                let endDate: any
                try {
                  startDate = format(
                    parse(
                      record['startDate'],
                      `yyyy-MM-dd'T'HH:mm:ss`,
                      new Date(),
                    ),
                    'yyyy-MM-dd HH:mm',
                  )
                } catch (err: any) {}
                try {
                  endDate = format(
                    parse(
                      record['endDate'],
                      `yyyy-MM-dd'T'HH:mm:ss`,
                      new Date(),
                    ),
                    'yyyy-MM-dd HH:mm',
                  )
                } catch (err: any) {}
                return (
                  <div>
                    <div>{`${startDate || placeholder} - `}</div>
                    <div>{`${endDate || placeholder}`}</div>
                  </div>
                )
              },
            },
            {
              dataIndex: 'Updated Time',
              title: 'Updated Time',
              width: 150,
              render: (value, record, index) => {
                let createTime: any
                let updateTime: any
                try {
                  createTime = format(
                    parse(
                      record['createTime'],
                      `yyyy-MM-dd'T'HH:mm:ss`,
                      new Date(),
                    ),
                    'yyyy-MM-dd HH:mm:ss',
                  )
                } catch (err: any) {}
                try {
                  updateTime = format(
                    parse(
                      record['updateTime'],
                      `yyyy-MM-dd'T'HH:mm:ss`,
                      new Date(),
                    ),
                    'yyyy-MM-dd HH:mm:ss',
                  )
                } catch (err: any) {}
                return updateTime || createTime
              },
            },
            {
              dataIndex: 'Action',
              title: 'Action',
              fixed: 'right',
              width: 150,
              render: (value, record, index) => {
                return (
                  <Dropdown
                    menu={{
                      items: dropdownMenuItems,
                      onClick: (e) => {
                        e.domEvent.stopPropagation()
                        handleDropdownMenuItemClick(e, record)
                      },
                    }}
                    trigger={['hover']}
                  >
                    <Button>
                      <EllipsisOutlined />
                    </Button>
                  </Dropdown>
                  // <Space
                  //   direction="horizontal"
                  //   size="small"
                  //   split={<Divider className={`m-0`} type="vertical" />}
                  // >
                  //   <Button
                  //     className={`p-0`}
                  //     type="link"
                  //     onClick={() => handleListItemRefund(record)}
                  //   >
                  //     {`Refund`}
                  //   </Button>
                  //   <Button
                  //     className={`p-0`}
                  //     type="link"
                  //     onClick={() => handleListItemDownReceipt(record)}
                  //   >
                  //     {`Download Receipt`}
                  //   </Button>
                  // </Space>
                )
              },
            },
          ]}
        ></Table>
        <ListPagination />
      </div>
    </>
  )
}
