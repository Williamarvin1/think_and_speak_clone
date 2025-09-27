import React, {
  ReactElement,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import styles from './index.module.scss'
import { NextPageWithLayout } from '~/pages/_app'
import AdminLayout from '~/components/AdminLayout/AdminLayout'
import Head from 'next/head'
import {
  Avatar,
  Button,
  message,
  Popconfirm,
  Space,
  Table,
  Tag,
  Tooltip,
} from 'antd'
import { useRouter } from 'next/router'
import { useDispatch } from 'react-redux'
import { cmsUserActions, selectCmsUser } from '~/redux/cmsUser/slice'
import { useSelector } from 'react-redux'
import {
  EditUserCourseOperation,
  useCallEditUserCourse,
  useCallGetListUserCourse,
} from '~/api/call/adminPlatform/callUserApi'
import { useCallGetListCourse } from '~/api/call/adminPlatform/callLessonApi'
import { CourseType, UserCourse } from '~/redux/cmsUser/type'
import UpdateCourseExpireDialog from '~/pageComponents/cms-user-list/UpdateCourseExpireDialog'
import { parse, format } from 'date-fns'
import EditPageHeader from '~/pageComponents/cms-user-list/EditPageHeader'
import { APP_TITLE } from '~/constant/app'

const pageTitle = 'Edit User Courses'

interface Props {}

const EditUserCoursesPage: NextPageWithLayout<Props> = () => {
  const router = useRouter()
  const dispatch = useDispatch()

  const { call: callGetListCourse, isLoading: isLoadingGetListCourse } =
    useCallGetListCourse()
  const { call: callGetListUserCourse, isLoading: isLoadingGetListUserCourse } =
    useCallGetListUserCourse()
  const { call: callEditUserCourse, isLoading: isLoadingEditUserCourse } =
    useCallEditUserCourse()

  const { listCourse, listUserCourse, reloadListCourse, reloadListUserCourse } =
    useSelector(selectCmsUser).editCourses

  const fetchGetListCourse = useCallback(async () => {
    try {
      const reqData = {
        pageNum: 1,
        pageSize: 9999,
        sort: {
          sortField: null,
          sortOrder: null,
        },
      }
      const result = await callGetListCourse(reqData)
      console.log('callGetListUserCourse', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      // TODO:
    } catch (err: any) {
      console.log('fetchGetListCourse err', err)
      message.error(err?.message || `Request failed`)
    }
  }, [callGetListCourse])

  const fetchGetListUserCourse = useCallback(async () => {
    try {
      const reqData = {
        userId: router.query.id,
      }
      const result = await callGetListUserCourse(reqData)
      console.log('callGetListUserCourse', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      dispatch(cmsUserActions.setEditCoursesProps({ listUserCourse: data }))
    } catch (err: any) {
      console.log('fetchGetListUserCourse err', err)
      message.error(err?.message || `Request failed`)
    }
  }, [dispatch, callGetListUserCourse, router.query.id])

  const handleListCourseItemEnroll = async (item: UserCourse) => {
    const msgKey = Date.now()
    const userId = Number.parseInt(router.query.id as string)
    if (Number.isNaN(userId)) {
      return
    }
    try {
      const reqData = {
        userId,
        courseId: item.id,
        operation: EditUserCourseOperation.Add,
        expiryDate: null,
      }
      message.loading({ key: msgKey, content: `Enrolling course`, duration: 0 })
      const result = await callEditUserCourse(reqData)
      console.log('callEditUserCourse', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      message.success({ key: msgKey, content: `Enroll course succeed` })
      dispatch(
        cmsUserActions.setEditCoursesProps({ reloadListUserCourse: true }),
      )
    } catch (err: any) {
      console.log(`handleListCourseItemEnroll err`, err)
      message.error({ key: msgKey, content: err?.message || `Request failed` })
    }
  }

  const handleListCourseItemUnenroll = async (item: UserCourse) => {
    const msgKey = Date.now()
    const userId = Number.parseInt(router.query.id as string)
    if (Number.isNaN(userId)) {
      return
    }
    try {
      const reqData = {
        userId,
        courseId: item.id,
        operation: EditUserCourseOperation.Delete,
        expiryDate: null,
      }
      message.loading({
        key: msgKey,
        content: `Unenrolling course`,
        duration: 0,
      })
      const result = await callEditUserCourse(reqData)
      console.log('callEditUserCourse', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      message.success({ key: msgKey, content: `Unenroll course succeed` })
      dispatch(
        cmsUserActions.setEditCoursesProps({ reloadListUserCourse: true }),
      )
    } catch (err: any) {
      console.log(`handleListCourseItemEnroll err`, err)
      message.error({ key: msgKey, content: err?.message || `Request failed` })
    }
  }

  const handleListCourseItemSetExpire = (item: UserCourse) => {
    dispatch(
      cmsUserActions.setUpdateCourseExpireProps({
        show: true,
        user: {
          id: Number.parseInt(router.query.id as string),
        },
        course: item,
      }),
    )
  }

  useEffect(() => {
    if (router.isReady) {
      dispatch(
        cmsUserActions.setEditCoursesProps({
          // reloadListCourse: true,
          reloadListUserCourse: true,
        }),
      )
    }
  }, [router, dispatch])

  useEffect(() => {
    if (reloadListCourse && !isLoadingGetListCourse) {
      fetchGetListCourse()
      dispatch(cmsUserActions.setEditCoursesProps({ reloadListCourse: false }))
    }
  }, [dispatch, reloadListCourse, isLoadingGetListCourse, fetchGetListCourse])

  useEffect(() => {
    if (reloadListUserCourse && !isLoadingGetListUserCourse) {
      fetchGetListUserCourse()
      dispatch(
        cmsUserActions.setEditCoursesProps({ reloadListUserCourse: false }),
      )
    }
  }, [
    dispatch,
    reloadListUserCourse,
    isLoadingGetListUserCourse,
    fetchGetListUserCourse,
  ])

  return (
    <>
      <div className={`px-6 py-5`}>
        <div className={`py-6 px-6 bg-white`}>
          <div
            className={`p-4`}
          >{`User is enrolled in ${listUserCourse.filter((course) => course.enrolled).length} courses`}</div>
          <Table<UserCourse>
            className={styles.table}
            rowKey={'id'}
            columns={[
              {
                key: 'course',
                title: 'Course',
                render(value, record, index) {
                  return (
                    <Space>
                      <Avatar src={record['cardImageUrl']} />
                      <div>{record['name']}</div>
                    </Space>
                  )
                },
              },
              {
                key: 'enrollment',
                title: 'Enrollment Status',
                render(value, record, index) {
                  const isExpired = record['expired']
                  const isEnrolled = record['enrolled']
                  const isFree = CourseType.Free === record['type']
                  if (!isEnrolled) {
                    return <Tag>{`Not Enrolled`}</Tag>
                  }
                  if (isExpired) {
                    return <Tag color="yellow">{`Enrollment Expired`}</Tag>
                  } else {
                    return (
                      <Space>
                        {isFree && <Tag color="green">{`Free`}</Tag>}
                        <Tag color="blue">{`Active Enrollment`}</Tag>
                      </Space>
                    )
                  }
                },
              },
              {
                key: 'expiryDate',
                title: 'Expiry Date',
                render(value, record, index) {
                  const isExpired = record['expired']
                  const isEnrolled = record['enrolled']
                  const isFree = CourseType.Free === record['type']
                  const { expiryDate } = record
                  if (!isEnrolled) {
                    return null
                  }
                  if (isFree) {
                    return null
                  }
                  return (
                    <Space>
                      {expiryDate && (
                        <div>
                          {format(
                            parse(
                              expiryDate,
                              `yyyy-MM-dd'T'HH:mm:ss`,
                              new Date(),
                            ),
                            'yyyy-MM-dd',
                          )}
                        </div>
                      )}
                      <Button
                        type="link"
                        onClick={() => handleListCourseItemSetExpire(record)}
                      >
                        {expiryDate ? `Edit` : `Set a date`}
                      </Button>
                    </Space>
                  )
                },
              },
              {
                key: 'action',
                title: 'Action',
                fixed: 'right',
                render(value, record, index) {
                  const isExpired = record['expired']
                  const isEnrolled = record['enrolled']
                  const isFree = CourseType.Free === record['type']
                  if (!isEnrolled || isExpired) {
                    return (
                      <Button
                        type="default"
                        onClick={() => handleListCourseItemEnroll(record)}
                      >{`Enroll in full course`}</Button>
                    )
                  }
                  return (
                    <Popconfirm
                      title={`Unenroll course?`}
                      onConfirm={() => handleListCourseItemUnenroll(record)}
                      okText="Confirm"
                      okButtonProps={{ danger: true }}
                      cancelText="Cancel"
                    >
                      <Tooltip
                        title={
                          isFree
                            ? `Not support for unenrolling free courses`
                            : ''
                        }
                      >
                        <Button
                          type="default"
                          danger
                          disabled={isFree}
                        >{`Unenroll from course`}</Button>
                      </Tooltip>
                    </Popconfirm>
                  )
                },
              },
            ]}
            dataSource={listUserCourse}
            pagination={false}
          />
          <div className={`p-4`}>{listUserCourse.length} Courses</div>
        </div>
      </div>
      <UpdateCourseExpireDialog />
    </>
  )
}

EditUserCoursesPage.getLayout = (page: ReactElement) => {
  return (
    <AdminLayout>
      <Head>
        <title>
          {APP_TITLE} - {pageTitle}
        </title>
      </Head>
      <div className={`flex flex-col h-full`}>
        <EditPageHeader />
        <div className={`flex-1 h-0 overflow-auto`}>{page}</div>
      </div>
    </AdminLayout>
  )
}

export default EditUserCoursesPage
