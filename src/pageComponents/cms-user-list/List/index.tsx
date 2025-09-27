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
} from 'antd'
import { useSelector, useDispatch } from 'react-redux'
import { cmsUserActions, selectCmsUser } from '~/redux/cmsUser/slice'
import ListPagination from '../ListPagination'
import {
  GetListUserItem,
  useCallDeleteUser,
  useCallGetListUser,
} from '~/api/call/adminPlatform/callUserApi'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { format, parse } from 'date-fns'
import { useRouter } from 'next/router'
import { FromType } from '~/redux/cmsUser/type'

type DataType = GetListUserItem & {
  key: GetListUserItem['id']
}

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
  } = useSelector(selectCmsUser)

  const { call: callGetList, isLoading: isLoadingGetList } =
    useCallGetListUser()
  const { call: callDelete, isLoading: isLoadingDelete } = useCallDeleteUser()

  const dataSource = useMemo(() => {
    return listData.map((item) => {
      return {
        ...item,
        key: item.id,
      }
    })
  }, [listData])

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
    dispatch(cmsUserActions.setReloadList(false))
    const { statusCode, data, error } = result ?? {}
    if (200 !== statusCode || !data) {
      message.error(error?.message || `Request failed`)
      return
    }
    dispatch(cmsUserActions.setListData(data.records))
    dispatch(cmsUserActions.setListPagination({ total: data.total }))
  }, [callGetList, dispatch, listFiltering, listPagination, listSorting])

  useEffect(() => {
    dispatch(cmsUserActions.setReloadList(true))
  }, [dispatch])

  useEffect(() => {
    if (reloadList && !isLoadingGetList) {
      fetchGetList()
    }
  }, [fetchGetList, isLoadingGetList, reloadList])

  useEffect(() => {
    dispatch(cmsUserActions.setIsLoadingList(isLoadingGetList))
  }, [dispatch, isLoadingGetList])

  const handleRowSelectionChange = (
    selectedRowKeys: React.Key[],
    selectedRows: any[],
  ) => {
    // console.log('handleRowSelectionChange', selectedRowKeys, selectedRows)
  }

  const handleListItemInfo = (item: DataType) => {
    // console.log('handleListItemInfo', item)
  }

  const handleListItemEdit = (item: DataType) => {
    // console.log('handleListItemEdit', item)
    router.push(`/cms/users/${item.id}/edit`)
  }

  const handleListItemDelete = (item: DataType) => {
    // console.log('handleListItemDelete', item)
    const msgKey = Date.now().toString()
    Modal.confirm({
      title: `Delete user "${[item.lastName, item.firstName].filter((v) => v).join(' ')}"?`,
      cancelText: 'Cancel',
      okText: 'Confirm',
      okButtonProps: { danger: true },
      onOk: async () => {
        message.loading({
          content: `Deleting lesson`,
          key: msgKey,
          duration: 0,
        })
        const reqData = [item.id]
        const result = await callDelete(reqData)
        // console.log('callDelete', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          message.error({
            content: error?.message || `Request failed`,
            key: msgKey,
          })
          return
        }
        message.success({
          content: `Delete user succeed`,
          key: msgKey,
        })
        dispatch(cmsUserActions.setReloadList(true))
      },
    })
  }

  return (
    <>
      <div className={`relative`}>
        <LoadingOverlay isLoading={isLoadingList} />
        <Table<DataType>
          className={styles.table}
          // rowSelection={{
          //   type: 'checkbox',
          //   onChange: handleRowSelectionChange,
          // }}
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
            { key: 'id', dataIndex: 'id', title: 'ID', width: 120 },
            {
              key: 'name',
              title: 'Name',
              fixed: 'left',
              width: 150,
              render: (value, record, index) => {
                return [record.lastName, record.firstName]
                  .filter((v) => v)
                  .join(' ')
              },
            },
            {
              key: 'email',
              dataIndex: 'email',
              title: 'E-Mail',
              width: 150,
              render(value, record, index) {
                return record.email || record.refEmail
              },
            },
            { key: 'role', dataIndex: 'role', title: 'Role', width: 150 },
            {
              key: 'from',
              title: 'From',
              width: 120,
              render: (value, record, index) => {
                if (FromType.Self === record.fromType) {
                  return <Tag color="green">{`Seechange`}</Tag>
                }
                if (FromType.Thinkific === record.fromType) {
                  if (record.registered) {
                    return (
                      <Tooltip title="Registered">
                        <Tag color="blue">{record.fromType}</Tag>
                      </Tooltip>
                    )
                  } else {
                    return (
                      <Tooltip title="Unregistered">
                        <Tag>{record.fromType}</Tag>
                      </Tooltip>
                    )
                  }
                }
              },
            },
            {
              key: 'courses',
              title: 'Courses',
              render: (value, record, index) => {
                return Array.isArray(record.courses) &&
                  record.courses.length > 0 ? (
                  <AntdList
                    className={styles.courseList}
                    itemLayout="horizontal"
                    rowKey="id"
                    dataSource={record.courses}
                    renderItem={(item, index) => {
                      return (
                        <AntdList.Item>
                          <AntdList.Item.Meta
                            avatar={<Avatar src={item.cardImageUrl} />}
                          />
                          <div>{item.name}</div>
                        </AntdList.Item>
                      )
                    }}
                  />
                ) : null
              },
            },
            {
              key: 'action',
              title: 'Action',
              fixed: 'right',
              width: 150,
              render: (value, record, index) => {
                return (
                  <Space
                    direction="horizontal"
                    size="small"
                    split={<Divider className={`m-0`} type="vertical" />}
                  >
                    <Button
                      className={`p-0`}
                      type="link"
                      onClick={() => handleListItemEdit(record)}
                    >
                      Edit
                    </Button>
                    <Button
                      className={`p-0`}
                      type="link"
                      onClick={() => handleListItemDelete(record)}
                    >
                      Delete
                    </Button>
                  </Space>
                )
              },
            },
          ]}
          dataSource={dataSource}
          pagination={false}
        ></Table>
        <ListPagination />
      </div>
    </>
  )
}
