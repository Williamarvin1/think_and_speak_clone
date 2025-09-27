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
} from 'antd'
import { useSelector, useDispatch } from 'react-redux'
import { cmsLessonActions, selectCmsLesson } from '~/redux/cmsLesson/slice'
import ListPagination from '../ListPagination'
import {
  GetListLessonItem,
  useCallDeleteLesson,
  useCallGetListLesson,
  useCallPublishLLesson,
} from '~/api/call/adminPlatform/callLessonApi'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { format, parse } from 'date-fns'
import { useRouter } from 'next/router'
import { LESSON_STATUS } from '~/constant/cmsLesson'
import PublishDialog from '../PublishDialog'

type DataType = GetListLessonItem & {
  key: GetListLessonItem['id']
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
  } = useSelector(selectCmsLesson)

  const { call: callGetListLesson, isLoading: isLoadingGetListLesson } =
    useCallGetListLesson()
  const { call: callDeleteLesson, isLoading: isLoadingDeleteLesson } =
    useCallDeleteLesson()

  const dataSource = useMemo(() => {
    return listData.map((item) => {
      return {
        ...item,
        key: item.id,
      }
    })
  }, [listData])

  const fetchGetListLesson = useCallback(async () => {
    const { name, status } = listFiltering
    const reqData = {
      name,
      creator: null,
      status: status as LESSON_STATUS | null,
      sort: listSorting,
      pageNum: listPagination.current,
      pageSize: listPagination.pageSize,
    }
    const result = await callGetListLesson(reqData)
    // console.log('callGetListLesson', reqData, result)
    dispatch(cmsLessonActions.setReloadList(false))
    const { statusCode, data, error } = result ?? {}
    if (!data) {
      message.error(error?.message || `Request failed`)
      return
    }
    dispatch(cmsLessonActions.setListData(data.records))
    dispatch(cmsLessonActions.setListPagination({ total: data.total }))
  }, [callGetListLesson, dispatch, listFiltering, listPagination, listSorting])

  useEffect(() => {
    dispatch(cmsLessonActions.setReloadList(true))
  }, [dispatch])

  useEffect(() => {
    if (reloadList && !isLoadingGetListLesson) {
      fetchGetListLesson()
    }
  }, [fetchGetListLesson, isLoadingGetListLesson, reloadList])

  useEffect(() => {
    dispatch(cmsLessonActions.setIsLoadingList(isLoadingGetListLesson))
  }, [dispatch, isLoadingGetListLesson])

  const handleRowSelectionChange = (
    selectedRowKeys: React.Key[],
    selectedRows: any[],
  ) => {
    // console.log('handleRowSelectionChange', selectedRowKeys, selectedRows)
  }

  const handleListItemInfo = (item: DataType) => {
    // console.log('handleListItemInfo', item)
  }

  const handleListItemPublish = (item: DataType) => {
    // console.log('handleListItemPublish', item)

    // Modal.confirm({
    //   title: `Publish lesson "${item.name}"?`,
    //   cancelText: 'Cancel',
    //   okText: 'Confirm',
    //   onOk: async () => {
    //     message.loading(`Publishing lesson`)
    //     const reqData = { contentId: item.id }
    //     const result = await callPublishLesson(reqData)
    //     // console.log('callPublishLesson', reqData, result)
    //     const { statusCode, data, error } = result ?? {}
    //     if (200 !== statusCode) {
    //       message.error(error?.message || `Request failed`)
    //       return
    //     }
    //     message.success(`Publish lesson successfully`)
    //     dispatch(cmsLessonActions.setReloadList(true))
    //   },
    // })

    dispatch(
      cmsLessonActions.setPublishProps({
        show: true,
        dataId: item.id,
        dataObj: item,
      }),
    )
  }

  const handleListItemEdit = (item: DataType) => {
    // console.log('handleListItemEdit', item)
    router.push(`/cms/lessons/edit/${item.id}`)
  }

  const handleListItemDelete = (item: DataType) => {
    // console.log('handleListItemDelete', item)
    const msgKey = Date.now().toString()
    Modal.confirm({
      title: `Delete lesson "${item.name}"?`,
      cancelText: 'Cancel',
      okText: 'Confirm',
      okButtonProps: { danger: true },
      onOk: async () => {
        message.loading({
          content: `Deleting lesson`,
          key: msgKey,
          duration: 0,
        })
        const reqData = { contentId: item.id }
        const result = await callDeleteLesson(reqData)
        // console.log('callDeleteLesson', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          message.error({
            content: error?.message || `Request failed`,
            key: msgKey,
          })
          return
        }
        message.success({
          content: `Delete lesson successfully`,
          key: msgKey,
        })
        dispatch(cmsLessonActions.setReloadList(true))
      },
    })
  }

  const handlePublishAfterComplete = useCallback(() => {
    dispatch(cmsLessonActions.setReloadList(true))
  }, [dispatch])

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
            { key: 'lessonId', dataIndex: 'id', title: 'Lesson ID' },
            {
              key: 'sequence',
              title: 'Sequence',
              fixed: 'left',
              render: (value, record, index) => {
                return record?.sequence ? `Lesson ${record.sequence}` : ''
              },
            },
            { key: 'name', dataIndex: 'name', title: 'Name', fixed: 'left' },
            {
              key: 'status',
              dataIndex: 'status',
              title: 'Status',
              width: 120,
              render: (value, record, index) => {
                if (LESSON_STATUS.DRAFT === value) {
                  return <Badge status="default" text={value} />
                }
                if (LESSON_STATUS.PUBLISHED === value) {
                  return <Badge status="success" text={value} />
                }
                return null
              },
            },
            // { key: 'courseId', dataIndex: 'courseId', title: 'Course ID' },
            {
              key: 'refCourseId',
              dataIndex: 'refCourseId',
              title: 'Thinkific Course ID',
            },
            // { key: 'refId', dataIndex: 'refId', title: 'Thinkific Lesson ID' },
            {
              key: 'courseName',
              dataIndex: 'courseName',
              title: 'Course Name',
            },
            {
              key: 'modification',
              title: 'Modification Date',
              width: 180,
              align: 'center',
              render: (value, record, index) => {
                return record.updateTime || record.createTime
                  ? format(
                      parse(
                        record.updateTime || record.createTime,
                        `yyyy-MM-dd'T'HH:mm:ss`,
                        new Date(),
                      ),
                      `yyyy-MM-dd HH:mm:ss`,
                    )
                  : '-'
              },
            },
            {
              key: 'practiceCount',
              dataIndex: 'practiceCount',
              title: 'Practice Count',
              hidden: true,
            },
            {
              key: 'action',
              title: 'Action',
              fixed: 'right',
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
                      disabled={LESSON_STATUS.DRAFT !== record.status}
                      onClick={() => handleListItemPublish(record)}
                    >
                      Publish
                    </Button>
                    <Tooltip
                      title={
                        record.practiceCount > 0
                          ? `Students have practiced`
                          : ''
                      }
                      trigger={['hover']}
                    >
                      <Button
                        className={`p-0`}
                        type="link"
                        disabled={record.practiceCount > 0}
                        onClick={() => handleListItemEdit(record)}
                      >
                        Edit
                      </Button>
                    </Tooltip>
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
      <PublishDialog onAfterComplete={handlePublishAfterComplete} />
    </>
  )
}
