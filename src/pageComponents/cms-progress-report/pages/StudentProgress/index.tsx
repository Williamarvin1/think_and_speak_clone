import React, {
  ReactElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import styles from './index.module.scss'
import {
  Badge,
  Button,
  Card,
  Descriptions,
  Form,
  message,
  Modal,
  Select,
  SelectProps,
  Space,
  Table,
  TablePaginationConfig,
  TableProps,
  Tag,
  Tooltip,
  Typography,
} from 'antd'
import ScoreLegends from '~/pageComponents/cms-progress-report/ScoreLegends'
import { useRouter } from 'next/router'
import ScoreBadge from '~/pageComponents/cms-progress-report/ScoreBadge'
import { useDispatch } from 'react-redux'
import {
  GetProgressReportClassForSchoolManagerResponse,
  GetProgressReportClassForTeacherManagerResponse,
  StudentProgress,
  useCallGetListSchool,
  useCallGetListSchoolClassBySchoolIdForSchoolManager,
  useCallGetListSchoolClassForTeacherManager,
  useCallGetListSchoolWithUnassignedForSchoolManager,
  useCallGetProgressReportClassForSchoolManager,
  useCallGetProgressReportClassForTeacherManager,
} from '~/api/call/adminPlatform/callSchoolApi'
import { useSelector } from 'react-redux'
import { selectAppCms } from '~/redux/appCms/slice'
import { AppState } from '~/redux/store'
import { SchoolClass } from '~/redux/cmsUser/type'
import { SortOrder } from '~/api/call/type'
import { format, parse, secondsToMinutes } from 'date-fns'
import { optionsProgressSchoolClassTimeRangeFilter } from '~/constant/cmsExercise'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { validateChineseCharacters } from '~/utils/utils'
import ClassScoreHeatmap from '~/pageComponents/cms-progress-report/ClassScoreHeatmap'
import { Role } from '~/constant/user'
import classNames from 'classnames'
import {
  isAccountAdmin,
  isAccountSchool,
  isAccountTeacher,
} from '~/pageComponents/user/utils'
import {
  useProgressReportClassReviewTracking,
  useProgressReportClassStayTracking,
} from '~/pageComponents/cms-progress-report/utils'
import { optionsTimeMode, PAGE_TITLE, timeMode } from '../../constant'
import { DatePicker } from 'antd'
import dayjs from 'dayjs'
import { useLatest } from 'react-use'
import PageLayout from '~/components/StudentLayout/PageLayout'
import { useExportStudentsAllDataInSchool } from '~/pageComponents/cms-progress-report/hooks/useExportStudentsAllDataInSchool'
import { InfoCircleFilled, InfoCircleOutlined } from '@ant-design/icons'

const PLACEHOLDER = '-'

export interface StudentProgressPageProps {
  isInsideCMS?: boolean
}

const StudentProgressPage = (props: StudentProgressPageProps) => {
  const { isInsideCMS } = props

  const dispatch = useDispatch()
  const router = useRouter()
  const [formClasses] = Form.useForm()
  const [form] = Form.useForm()

  const latestRouterQuery = useLatest(router.query)

  const [hasRestoreSearchParams, setHasRestoreSearchParams] = useState(false)
  const latestHasRestoreSearchParams = useLatest(hasRestoreSearchParams)

  const { userInfo } = useSelector((state: AppState) => state.user)
  const userSchoolId = userInfo?.schoolId
  const userRoles = userInfo?.roles

  const isAdminSuperOrSchool = useMemo(
    () =>
      userRoles?.some(
        (role: string) => isAccountAdmin({ role }) || isAccountSchool({ role }),
      ),
    [userRoles],
  )
  const isAdminTeacher = useMemo(
    () =>
      !isAdminSuperOrSchool &&
      userRoles?.some((role: string) => isAccountTeacher({ role })),
    [isAdminSuperOrSchool, userRoles],
  )

  const [schoolOptions, setSchoolOptions] = useState<any[]>([])
  const [schoolClassOptions, setSchoolClassOptions] = useState<any[]>([])
  const formValueSchool = Form.useWatch('school', formClasses)
  const formValueSchoolClass = Form.useWatch('schoolClass', formClasses)
  const latestFormValueSchoolClass = useLatest(formValueSchoolClass)

  const optionsTimeRange = optionsProgressSchoolClassTimeRangeFilter
  const formValueTimeMode = Form.useWatch('timeMode', form)
  const formValueExactDate = Form.useWatch('exactDate', form)
  const formValueTimeRange = Form.useWatch('timeRange', form)
  const currentOptionTimeRange = useMemo(() => {
    return optionsTimeRange.find(({ value }) => formValueTimeRange === value)
  }, [formValueTimeRange, optionsTimeRange])

  const queryStartDate = useMemo(() => {
    if (formValueTimeMode === timeMode.ExactDate.value && formValueExactDate) {
      return formValueExactDate
        .set('hour', 0)
        .set('minute', 0)
        .set('second', 0)
        .set('millisecond', 0)
        .format('YYYY-MM-DDTHH:mm:ss')
    }
    if (formValueTimeMode === timeMode.TimeRange.value) {
      return currentOptionTimeRange?.data?.startDate as any
    }
    return null
  }, [formValueTimeMode, formValueExactDate, currentOptionTimeRange])
  const queryEndDate = useMemo(() => {
    if (formValueTimeMode === timeMode.ExactDate.value && formValueExactDate) {
      return formValueExactDate
        .set('hour', 0)
        .set('minute', 0)
        .set('second', 0)
        .set('millisecond', 0)
        .add(1, 'day')
        .format('YYYY-MM-DDTHH:mm:ss')
    }
    if (formValueTimeMode === timeMode.TimeRange.value) {
      return null
    }
    return null
  }, [formValueTimeMode, formValueExactDate])

  const isInitialFetchDone = useRef(false)

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    pageSizes: [10, 20, 50, 100],
    total: 0,
  })

  const { call: callGetListSchool, isLoading: isLoadingGetListSchool } =
    useCallGetListSchoolWithUnassignedForSchoolManager()
  const {
    call: callGetListSchoolClassBySchoolId,
    isLoading: isLoadingGetListSchoolClassBySchoolId,
  } = useCallGetListSchoolClassBySchoolIdForSchoolManager()
  const {
    call: callGetProgressReportClassForSchoolManager,
    isLoading: isLoadingGetProgressReportClassForSchoolManager,
  } = useCallGetProgressReportClassForSchoolManager()
  const {
    call: callGetListSchoolClassForTeacherManager,
    isLoading: isLoadingGetListSchoolClassForTeacherManager,
  } = useCallGetListSchoolClassForTeacherManager()
  const {
    call: callGetProgressReportClassForTeacherManager,
    isLoading: isLoadingGetProgressReportClassForTeacherManager,
  } = useCallGetProgressReportClassForTeacherManager()

  const isLoadingGetListSchoolClass =
    isLoadingGetListSchoolClassBySchoolId ||
    isLoadingGetListSchoolClassForTeacherManager

  const isLoadingGetProgressReportClass =
    isLoadingGetProgressReportClassForSchoolManager ||
    isLoadingGetProgressReportClassForTeacherManager

  const [dataGetProgressReportClass, setDataGetProgressReportClass] = useState<
    | GetProgressReportClassForSchoolManagerResponse['data']
    | GetProgressReportClassForTeacherManagerResponse['data']
    | null
  >(null)

  const { isExportingAllData, exportAllData } =
    useExportStudentsAllDataInSchool(
      dataGetProgressReportClass,
      formValueTimeMode,
      formValueExactDate,
      currentOptionTimeRange,
      PLACEHOLDER,
    )

  const [activeGroupId, setActiveGroupId] = useState<string | null>(null)
  const groups = useMemo(() => {
    const groups: {
      [k: string]: {
        [k: string]: any
        schoolClassId: string
        schoolClassName: string
        students: StudentProgress[]
        index: number
      }
    } = {}
    const isShowingAll = !latestFormValueSchoolClass.current
    if (isShowingAll) {
      groups['All'] = {
        schoolClassId: 'All',
        schoolClassName: 'All',
        students: [],
        index: 0,
      }
    }
    dataGetProgressReportClass?.classStudentProgresses?.forEach((item) => {
      const {
        schoolId,
        schoolName,
        classId: schoolClassId,
        className: schoolClassName,
      } = item
      const toGroupId = schoolClassId || 'Unassigned'
      const toGroupName = schoolClassName || 'Unassigned'
      if (!groups[toGroupId]) {
        groups[toGroupId] = {
          schoolClassId: toGroupId,
          schoolClassName: toGroupName,
          students: [],
          index: Object.values(groups).length,
        }
      }
      groups[toGroupId].students.push(item)
      if (isShowingAll) {
        groups['All'].students.push(item)
      }
    })
    return Object.values(groups).toSorted((a, b) => a.index - b.index)
  }, [dataGetProgressReportClass, latestFormValueSchoolClass])
  const activeGroup = useMemo(() => {
    return groups.find((group) => group.schoolClassId === activeGroupId)
  }, [groups, activeGroupId])
  useEffect(() => {
    setActiveGroupId(groups[0]?.schoolClassId || null)
  }, [groups])
  useEffect(() => {
    if (activeGroup) {
      setPagination((prev) => {
        return {
          ...prev,
          current: 1,
          total: activeGroup.students.length,
        }
      })
    }
  }, [activeGroup])

  const groupAverageScore = useMemo(() => {
    return activeGroup?.students.length
      ? (activeGroup?.students.reduce(
          (acc, curr) => acc + (curr.averageScore ?? 0),
          0,
        ) ?? 0) / (activeGroup?.students.length ?? 0)
      : 0
  }, [activeGroup])
  const groupCompletedLesson = useMemo(() => {
    return activeGroup?.students.length
      ? (activeGroup?.students.reduce(
          (acc, curr) => acc + (curr.practiceLesson ?? 0),
          0,
        ) ?? 0) / (activeGroup?.students.length ?? 0)
      : 0
  }, [activeGroup])
  const groupTotalLesson = useMemo(() => {
    return activeGroup?.students.length
      ? (activeGroup?.students.reduce(
          (acc, curr) => acc + (curr.totalLesson ?? 0),
          0,
        ) ?? 0) / (activeGroup?.students.length ?? 0)
      : 0
  }, [activeGroup])
  const groupArchivedWord = useMemo(() => {
    return activeGroup?.students.length
      ? (activeGroup?.students.reduce(
          (acc, curr) => acc + (curr.passWord ?? 0),
          0,
        ) ?? 0) / (activeGroup?.students.length ?? 0)
      : 0
  }, [activeGroup])
  const groupTotalWord = useMemo(() => {
    return activeGroup?.students.length
      ? (activeGroup?.students.reduce(
          (acc, curr) => acc + (curr.totalWord ?? 0),
          0,
        ) ?? 0) / (activeGroup?.students.length ?? 0)
      : 0
  }, [activeGroup])
  const groupPracticeTimeInPersonalizedScripts = useMemo(() => {
    return activeGroup?.students.length
      ? (activeGroup?.students.reduce(
          (acc, curr) => acc + (curr.scriptCostSecond ?? 0),
          0,
        ) ?? 0) / (activeGroup?.students.length ?? 0)
      : 0
  }, [activeGroup])

  useProgressReportClassReviewTracking({
    isEnabled: true,
    schoolId: isAdminSuperOrSchool ? formValueSchool : userSchoolId,
    classId: formValueSchoolClass,
    startTime: queryStartDate,
    endTime: queryEndDate,
    isFetchingData: isLoadingGetProgressReportClass,
  })
  useProgressReportClassStayTracking({
    isEnabled: true,
    schoolId: isAdminSuperOrSchool ? formValueSchool : userSchoolId,
    classId: formValueSchoolClass,
    startTime: queryStartDate,
    endTime: queryEndDate,
    isFetchingData: isLoadingGetProgressReportClass,
  })

  const fetchListSchool = useCallback(async () => {
    const msgKey = Date.now().toString()
    try {
      const reqData = {}
      const result = await callGetListSchool(reqData)
      console.log('callGetListSchool', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      const options =
        data?.map((school) => {
          return {
            value: school.id,
            label: school.name,
          }
        }) ?? []
      setSchoolOptions(options)

      const routerQuery = latestRouterQuery.current
      const hasRestoreSearchParams = latestHasRestoreSearchParams.current
      const optionDefault = options[0]
      const optionFromQuery = options.find(
        (option) =>
          option.value === Number.parseInt(routerQuery['schoolId'] as any),
      )
      if (hasRestoreSearchParams) {
        if (optionDefault) {
          formClasses.setFieldsValue({
            school: optionDefault.value,
          })
        }
      } else {
        if (optionFromQuery) {
          formClasses.setFieldsValue({
            school: optionFromQuery.value,
          })
        } else if (optionDefault) {
          formClasses.setFieldsValue({
            school: optionDefault.value,
          })
        }

        if (!routerQuery['schoolClassId']) {
          setHasRestoreSearchParams(true)
        }
      }
    } catch (err: any) {
      console.log(`fetchListSchool err`, err)
      message.error({ content: err?.message || `Request failed`, key: msgKey })
    }
  }, [
    callGetListSchool,
    formClasses,
    latestHasRestoreSearchParams,
    latestRouterQuery,
  ])

  const fetchListSchoolClass = useCallback(async () => {
    const msgKey = Date.now().toString()
    const formValues = formClasses.getFieldsValue()
    const schoolId = isAdminTeacher ? userSchoolId : formValues['school']
    try {
      if (!schoolId) {
        return
      }
      if (isAdminTeacher) {
        const reqData = {
          schoolId,
        }
        const result = await callGetListSchoolClassForTeacherManager(reqData)
        console.log('callGetListSchoolClass', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          throw new Error(error?.message)
        }
        const options = [
          {
            value: null,
            label: 'All',
            data: { id: null, name: 'All', grade: null },
          },
          ...(data?.map((schoolClass) => {
            return {
              value: schoolClass.id,
              // label: `Class: ${schoolClass.name}, Grade: ${schoolClass.grade}`,
              label: [
                `${schoolClass.name}`,
                schoolClass.grade ? `(Grade: ${schoolClass.grade})` : '',
              ]
                .filter((v) => v)
                .join(', '),
              data: schoolClass,
            }
          }) ?? []),
        ]
        setSchoolClassOptions(options)

        const routerQuery = latestRouterQuery.current
        const hasRestoreSearchParams = latestHasRestoreSearchParams.current
        const optionDefault = options[0]
        const optionFromQuery = options.find(
          (option) =>
            option.value ===
            Number.parseInt(routerQuery['schoolClassId'] as any),
        )
        if (hasRestoreSearchParams) {
          if (optionDefault) {
            formClasses.setFieldsValue({
              schoolClass: optionDefault.value,
            })
          }
        } else {
          if (optionFromQuery) {
            formClasses.setFieldsValue({
              schoolClass: optionFromQuery.value,
            })
          } else if (optionDefault) {
            formClasses.setFieldsValue({
              schoolClass: optionDefault.value,
            })
          }
          setHasRestoreSearchParams(true)
        }
      } else {
        const reqData = {
          schoolId,
          sort: {
            sortField: 'id',
            // sortOrder: SortOrder.ASC,
          },
          // pageNum: 1,
          // pageSize: 1000,
        }
        const result = await callGetListSchoolClassBySchoolId(reqData)
        console.log('callGetListSchoolClass', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          throw new Error(error?.message)
        }
        const options = [
          {
            value: null,
            label: 'All',
            data: { id: null, name: 'All', grade: null },
          },
          ...(data?.map((schoolClass) => {
            return {
              value: schoolClass.id,
              // label: `Class: ${schoolClass.name}, Grade: ${schoolClass.grade}`,
              label: [
                `${schoolClass.name}`,
                schoolClass.grade ? `(Grade: ${schoolClass.grade})` : '',
              ]
                .filter((v) => v)
                .join(', '),
              data: schoolClass,
            }
          }) ?? []),
        ]
        setSchoolClassOptions(options)

        const routerQuery = latestRouterQuery.current
        const hasRestoreSearchParams = latestHasRestoreSearchParams.current
        const optionDefault = options[0]
        const optionFromQuery = options.find(
          (option) =>
            option.value ===
            Number.parseInt(routerQuery['schoolClassId'] as any),
        )
        if (hasRestoreSearchParams) {
          if (optionDefault) {
            formClasses.setFieldsValue({
              schoolClass: optionDefault.value,
            })
          }
        } else {
          if (optionFromQuery) {
            formClasses.setFieldsValue({
              schoolClass: optionFromQuery.value,
            })
          } else if (optionDefault) {
            formClasses.setFieldsValue({
              schoolClass: optionDefault.value,
            })
          }
          setHasRestoreSearchParams(true)
        }
      }
    } catch (err: any) {
      console.log(`fetchListSchoolClass err`, err)
      message.error({ content: err?.message || `Request failed`, key: msgKey })
    }
  }, [
    formClasses,
    isAdminTeacher,
    userSchoolId,
    callGetListSchoolClassForTeacherManager,
    latestRouterQuery,
    latestHasRestoreSearchParams,
    callGetListSchoolClassBySchoolId,
  ])

  const fetchGetProgressReportClass = useCallback(async () => {
    try {
      const { school, schoolClass } = formClasses.getFieldsValue()
      // if ('number' !== typeof schoolClass) {
      //   return
      // }
      let startDate: string | null = null
      let endDate: string | null = null
      const timeModeValue = form.getFieldValue('timeMode')
      const exactDate = form.getFieldValue('exactDate')
      const timeRange = form.getFieldValue('timeRange')
      if (timeMode.ExactDate.value === timeModeValue) {
        if (!exactDate) {
          return
        }
        startDate = exactDate
          .set('hour', 0)
          .set('minute', 0)
          .set('second', 0)
          .set('millisecond', 0)
          .format('YYYY-MM-DDTHH:mm:ss')
        endDate = exactDate
          .set('hour', 0)
          .set('minute', 0)
          .set('second', 0)
          .set('millisecond', 0)
          .add(1, 'day')
          .format('YYYY-MM-DDTHH:mm:ss')
      } else if (timeMode.TimeRange.value === timeModeValue) {
        const optionTimeRange = optionsTimeRange.find(
          ({ value }) => timeRange === value,
        )
        if (!optionTimeRange) {
          return
        }
        startDate = optionTimeRange.data.startDate
      } else {
        return
      }
      if (isAdminTeacher) {
        const reqData = {
          schoolId: null,
          schoolClassId: schoolClass,
          startDate,
          endDate,
        }

        const searchParams = {
          schoolId: null,
          schoolClassId: schoolClass,
          timeMode: timeModeValue,
          ...(timeMode.ExactDate.value === timeModeValue
            ? { exactDate: exactDate.format('YYYY-MM-DD') }
            : timeMode.TimeRange.value === timeModeValue
              ? {
                  timeRange: optionsTimeRange.find(
                    ({ value }) => timeRange === value,
                  )?.value,
                }
              : {}),
        }
        router.replace(
          {
            pathname: router.pathname,
            query: {
              // ...router.query,
              ...searchParams,
            },
          },
          undefined,
          {
            shallow: true,
          },
        )

        const result =
          await callGetProgressReportClassForTeacherManager(reqData)
        console.log('callGetProgressReportClass', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        setPagination((prev) => {
          return {
            ...prev,
            current: 1,
            total: data?.classStudentProgresses?.length || 0,
          }
        })
        setDataGetProgressReportClass(data)
      } else {
        const reqData = {
          schoolId: school,
          schoolClassId: schoolClass,
          startDate,
          endDate,
        }

        const searchParams = {
          schoolId: school,
          schoolClassId: schoolClass,
          timeMode: timeModeValue,
          ...(timeMode.ExactDate.value === timeModeValue
            ? { exactDate: exactDate.format('YYYY-MM-DD') }
            : timeMode.TimeRange.value === timeModeValue
              ? {
                  timeRange: optionsTimeRange.find(
                    ({ value }) => timeRange === value,
                  )?.value,
                }
              : {}),
        }
        router.replace(
          {
            pathname: router.pathname,
            query: {
              // ...router.query,
              ...searchParams,
            },
          },
          undefined,
          {
            shallow: true,
          },
        )

        const result = await callGetProgressReportClassForSchoolManager(reqData)
        console.log('callGetProgressReportClass', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        setPagination((prev) => {
          return {
            ...prev,
            current: 1,
            total: data?.classStudentProgresses?.length || 0,
          }
        })
        setDataGetProgressReportClass(data)
      }
    } catch (err: any) {
      console.log(`fetchGetProgressReportClass err`, err)
      message.error(err?.message || `Request failed`)
    } finally {
      if (!isInitialFetchDone.current) {
        isInitialFetchDone.current = true
      }
    }
  }, [
    formClasses,
    form,
    isAdminTeacher,
    optionsTimeRange,
    router,
    callGetProgressReportClassForTeacherManager,
    callGetProgressReportClassForSchoolManager,
  ])

  useEffect(() => {
    if (isAdminSuperOrSchool) {
      fetchListSchool()
    }
  }, [isAdminSuperOrSchool, fetchListSchool])

  useEffect(() => {
    formClasses.setFieldsValue({
      schoolClass: null,
    })
    if (!formValueSchool) {
      setSchoolClassOptions([])
      return
    }
    fetchListSchoolClass()
    isInitialFetchDone.current = false
  }, [formValueSchool, formClasses, fetchListSchoolClass])

  useEffect(() => {
    if (isAdminTeacher && userSchoolId && !isInitialFetchDone.current) {
      fetchListSchoolClass()
    }
  }, [isAdminTeacher, fetchListSchoolClass, userSchoolId])

  useEffect(() => {
    if (
      router.isReady &&
      hasRestoreSearchParams &&
      !isLoadingGetListSchoolClass &&
      // formValueSchoolClass &&
      schoolClassOptions.length > 0 &&
      !isLoadingGetProgressReportClass &&
      ((timeMode.ExactDate.value === formValueTimeMode && formValueExactDate) ||
        (timeMode.TimeRange.value === formValueTimeMode &&
          formValueTimeRange)) &&
      !isInitialFetchDone.current
    ) {
      fetchGetProgressReportClass()
    }
  }, [
    router.isReady,
    fetchGetProgressReportClass,
    formValueTimeRange,
    formValueTimeMode,
    formValueExactDate,
    hasRestoreSearchParams,
    isLoadingGetListSchoolClass,
    schoolClassOptions.length,
    isLoadingGetProgressReportClass,
  ])

  useEffect(() => {
    if (!router.isReady || hasRestoreSearchParams) {
      return
    }
    // const defaultValues = {
    //   timeMode: timeMode.ExactDate.value,
    //   exactDate: dayjs().subtract(1, 'day'),
    //   timeRange: optionsTimeRange[0]?.value,
    // }
    // form.setFieldsValue(defaultValues)

    const filtering: { [k: string]: any } = {}

    // if (router.query['schoolId']) {
    //   filtering['school'] = router.query['schoolId']
    // }
    // if (router.query['schoolClassId']) {
    //   filtering['schoolClass'] = router.query['schoolClassId']
    // }
    if (
      router.query['timeMode'] &&
      (router.query['timeMode'] === timeMode.ExactDate.value ||
        router.query['timeMode'] === timeMode.TimeRange.value)
    ) {
      filtering['timeMode'] = router.query['timeMode']
    } else {
      filtering['timeMode'] = timeMode.ExactDate.value
    }
    if (router.query['exactDate']) {
      filtering['exactDate'] = dayjs(router.query['exactDate'] as string)
    } else {
      filtering['exactDate'] = dayjs().subtract(1, 'day')
    }
    if (
      router.query['timeRange'] &&
      optionsTimeRange.find(({ value }) => router.query['timeRange'] === value)
    ) {
      filtering['timeRange'] = router.query['timeRange']
    } else {
      filtering['timeRange'] = optionsTimeRange[0]?.value
    }

    form.setFieldsValue(filtering)

    if (!router.query['schoolId'] && !router.query['schoolClassId']) {
      setHasRestoreSearchParams(true)
    }
  }, [
    router.isReady,
    form,
    optionsTimeRange,
    hasRestoreSearchParams,
    router.query,
  ])

  useEffect(() => {
    const isDataExist = !!dataGetProgressReportClass
    if (!isDataExist) {
      return
    }
    const studentsAmount =
      dataGetProgressReportClass?.classStudentProgresses?.length ?? 0
    const isNoStudents = studentsAmount === 0
    if (isNoStudents) {
      Modal.warning({
        centered: true,
        closable: true,
        keyboard: true,
        mask: true,
        title: 'No students found',
        okText: 'Close',
      })
      return
    }
    const isNoStudentsPracticed =
      dataGetProgressReportClass?.classStudentProgresses?.every(
        (item) =>
          !item.practiceTimeInPersonalizedScripts &&
          !item.scriptCostSecond &&
          !item.practiceLesson &&
          !item.speakLastPracticeTime &&
          !item.wordLastPracticeTime &&
          !item.scriptLastPracticeTime &&
          !item.passWord,
      )
    if (isNoStudentsPracticed) {
      Modal.warning({
        centered: true,
        closable: true,
        keyboard: true,
        mask: true,
        title: `No student practice data was found for the selected date or period`,
        content: `Please confirm whether students were guided to use Think&Speak during class, or check with IT if data is missing`,
        okText: 'Close',
      })
    }
  }, [dataGetProgressReportClass])

  // const descTitle = `Class: ${dataGetProgressReportClass?.schoolClass?.name || PLACEHOLDER}, Grade: ${dataGetProgressReportClass?.schoolClass?.grade || PLACEHOLDER}`
  const descTitle = [
    `Class: ${dataGetProgressReportClass?.schoolClass?.name || PLACEHOLDER}`,
    dataGetProgressReportClass?.schoolClass?.grade
      ? `Grade: ${dataGetProgressReportClass?.schoolClass?.grade}`
      : '',
  ]
    .filter((v) => v)
    .join(', ')
  const descItems = [
    {
      key: 'studentTotal',
      label: 'Student Total',
      children: Number.isNaN(
        dataGetProgressReportClass?.classStudentProgresses?.length,
      )
        ? PLACEHOLDER
        : dataGetProgressReportClass?.classStudentProgresses?.length,
    },
    ...(isAdminTeacher
      ? [
          {
            key: 'schoolName',
            label: 'School Name',
            children: dataGetProgressReportClass?.school?.name || PLACEHOLDER,
          },
        ]
      : []),
  ]

  const handleListStudentItemView = (item: StudentProgress) => {
    const searchParams = {}

    if (isInsideCMS) {
      // router.push(`/cms/student-progress/${item.userId}`)
      router.push({
        pathname: `/cms/student-progress/[userId]`,
        query: {
          userId: item.userId,
          // ...{
          //   timeMode: router.query.timeMode,
          //   exactDate: router.query.exactDate,
          //   timeRange: router.query.timeRange,
          // },
          ...router.query,
        },
      })
    } else {
      // router.push(`/student-progress/${item.userId}`)
      router.push({
        pathname: `/student-progress/[id]`,
        query: {
          id: item.userId,
          // ...{
          //   timeMode: router.query.timeMode,
          //   exactDate: router.query.exactDate,
          //   timeRange: router.query.timeRange,
          // },
          ...router.query,
        },
      })
    }
  }

  const handlePaginationChange: TablePaginationConfig['onChange'] = (
    page,
    size,
  ) => {
    // console.log('handlePaginationChange', page, size)
    setPagination((prev) => {
      return {
        ...prev,
        current: page,
        pageSize: size,
      }
    })
  }

  const handleExportAllData = () => {
    exportAllData()
  }

  return (
    <PageLayout mainClassName={`relative`} headerMain={PAGE_TITLE}>
      <div className={`${styles.page} px-6 py-5 relative`}>
        <div className={`flex flex-col gap-4`}>
          <div className={`p-6 bg-white rounded-[10px]`}>
            <Descriptions
              // title={descTitle}
              title={
                <Form form={formClasses} layout="inline">
                  <Form.Item
                    className={isAdminTeacher ? 'hidden' : ''}
                    name="school"
                    label="School"
                    // noStyle
                  >
                    <Select
                      className={styles.dataSelector}
                      style={{ minWidth: 240 }}
                      options={schoolOptions}
                      placeholder="Please select school"
                      // variant="borderless"
                      loading={isLoadingGetListSchool}
                      // onChange={fetchGetProgressReportClass}
                      // suffixIcon={null}
                    />
                  </Form.Item>
                  <Form.Item
                    // className={schoolClassOptions.length > 0 ? '' : 'hidden'}
                    name="schoolClass"
                    label="Class"
                    // noStyle
                  >
                    <Select
                      className={styles.dataSelector}
                      style={{ minWidth: 240 }}
                      options={schoolClassOptions}
                      placeholder="Please select class"
                      // variant="borderless"
                      loading={isLoadingGetListSchoolClass}
                      disabled={isAdminTeacher ? false : !formValueSchool}
                      onChange={fetchGetProgressReportClass}
                      // suffixIcon={null}
                    />
                  </Form.Item>
                  {/* {schoolClassOptions.length > 0 ? descTitle : ''} */}
                </Form>
              }
              items={descItems}
              column={2}
              layout="horizontal"
            />
          </div>
          <div
            className={classNames(`py-6 px-10 bg-white rounded-[10px]`, {
              hidden: !dataGetProgressReportClass,
            })}
          >
            <ClassScoreHeatmap
              className={`w-full h-[360px]`}
              data={dataGetProgressReportClass?.classStudentProgresses}
            />
          </div>
          <div
            className={classNames(`p-6 bg-white rounded-[10px]`, {
              hidden: !dataGetProgressReportClass,
            })}
          >
            <div className={`flex flex-col gap-4`}>
              <div className={`flex-auto flex flex-wrap gap-2`}>
                <div className={`flex-auto`}>
                  <Form layout="inline" colon form={form}>
                    <Form.Item
                      name="timeMode"
                      // label="Time Mode"
                      label={
                        <div className={`flex gap-2 items-center`}>
                          <Tooltip
                            title={
                              <>
                                {Object.entries(timeMode).map(
                                  ([key, value]) => (
                                    <div key={key}>
                                      {value.label}: {value.helper}
                                    </div>
                                  ),
                                )}
                              </>
                            }
                          >
                            <InfoCircleOutlined className={`text-blue-500`} />
                          </Tooltip>
                          Time Mode
                        </div>
                      }
                    >
                      <Select
                        style={{ minWidth: 180 }}
                        options={optionsTimeMode}
                        placeholder="Please select"
                        onChange={fetchGetProgressReportClass}
                      />
                    </Form.Item>
                    <Form.Item
                      name="exactDate"
                      label="Exact Date"
                      hidden={timeMode.ExactDate.value !== formValueTimeMode}
                    >
                      <DatePicker
                        style={{ minWidth: 180 }}
                        placeholder="Please select"
                        format="YYYY-MM-DD"
                        disabledDate={(date) =>
                          date && date > dayjs().endOf('day')
                        }
                        allowClear={false}
                        onChange={fetchGetProgressReportClass}
                      />
                    </Form.Item>
                    <Form.Item
                      name="timeRange"
                      label="Time Range"
                      hidden={timeMode.TimeRange.value !== formValueTimeMode}
                    >
                      <Select
                        style={{ minWidth: 180 }}
                        options={optionsTimeRange}
                        placeholder="Please select"
                        onChange={fetchGetProgressReportClass}
                      />
                    </Form.Item>
                  </Form>
                </div>
                <div className={`flex-none`}>
                  <Button type="link" onClick={handleExportAllData}>
                    Export All Data
                  </Button>
                </div>
              </div>
              <div>
                <div className={`flex gap-2`}>
                  <div className={`flex-auto`}>
                    {groups.map((group) => (
                      <Tag.CheckableTag
                        key={group.schoolClassId}
                        checked={group.schoolClassId === activeGroupId}
                        onChange={(checked) => {
                          if (
                            checked &&
                            group.schoolClassId !== activeGroupId
                          ) {
                            setActiveGroupId(group.schoolClassId)
                          }
                        }}
                      >
                        {group.schoolClassName} ({group.students.length})
                      </Tag.CheckableTag>
                    ))}
                  </div>
                  <div className={`flex-none`}>
                    <ScoreLegends />
                  </div>
                </div>
              </div>
              <div className={styles.panel}>
                <Card title={`Students`}>
                  <div className={`mb-3`}>
                    <Descriptions
                      layout="horizontal"
                      column={3}
                      items={[
                        {
                          key: 'averageScore',
                          label: 'Average Score',
                          children: groupAverageScore.toFixed(1),
                        },
                        {
                          key: 'completedLesson',
                          label: 'Completed Lesson',
                          children: `${groupCompletedLesson.toFixed(1)} / ${groupTotalLesson.toFixed(1)}`,
                        },
                        {
                          key: 'archivedWord',
                          label: 'Archived Word',
                          children: `${groupArchivedWord.toFixed(1)} / ${groupTotalWord.toFixed(1)}`,
                        },
                        {
                          key: 'practiceTimeInPersonalizedScripts',
                          label:
                            'Practice Time In Personalized Scripts (minute)',
                          children: secondsToMinutes(
                            groupPracticeTimeInPersonalizedScripts,
                          ),
                        },
                      ]}
                    />
                  </div>
                  <Table
                    className={styles.studentTable}
                    tableLayout="fixed"
                    scroll={{ x: true }}
                    rowKey={'userId'}
                    pagination={{
                      hideOnSinglePage: false,
                      align: 'center',
                      current: pagination.current,
                      pageSize: pagination.pageSize,
                      pageSizeOptions: pagination.pageSizes,
                      showSizeChanger: true,
                      total: pagination.total,
                      showTotal: (total, range) =>
                        `${range[0]}-${range[1]} of ${total}`,
                      onChange: handlePaginationChange,
                    }}
                    dataSource={
                      // dataGetProgressReportClass?.classStudentProgresses
                      activeGroup?.students
                    }
                    columns={[
                      {
                        dataIndex: 'index',
                        title: null,
                        align: 'center',
                        // fixed: 'left',
                        width: 60,
                        render(value, record, index) {
                          const indexStr = (
                            (pagination.current - 1) * pagination.pageSize +
                            index +
                            1
                          )
                            .toString()
                            .padStart(2, '0')
                          return (
                            <Typography.Text type="secondary">
                              {indexStr}
                            </Typography.Text>
                          )
                        },
                      },
                      {
                        dataIndex: 'Student Name',
                        title: 'Student Name',
                        align: 'left',
                        // fixed: 'left',
                        width: 120,
                        filters:
                          dataGetProgressReportClass?.classStudentProgresses?.map(
                            (item) => {
                              const names = [
                                item.lastName,
                                item.firstName,
                              ].filter((v) => v)
                              const nameStr = names.every(
                                validateChineseCharacters,
                              )
                                ? names.join('')
                                : names.toReversed().join(' ')

                              return {
                                text: nameStr,
                                value: item.userId,
                              }
                            },
                          ) || [],
                        filterSearch: true,
                        onFilter: (value, record) =>
                          record.nameStr
                            ?.toLowerCase()
                            ?.includes((value as string)?.toLowerCase() || ''),
                        sorter: (a, b, sortOrder) => {
                          const aNames = [a.lastName, a.firstName].filter(
                            (v) => v,
                          )
                          const aNameStr = aNames.every(
                            validateChineseCharacters,
                          )
                            ? aNames.join('')
                            : aNames.toReversed().join(' ')
                          const bNames = [b.lastName, b.firstName].filter(
                            (v) => v,
                          )
                          const bNameStr = bNames.every(
                            validateChineseCharacters,
                          )
                            ? bNames.join('')
                            : bNames.toReversed().join(' ')
                          return aNameStr.localeCompare(bNameStr)
                        },
                        sortDirections: ['ascend', 'descend', 'ascend'],
                        render(value, record, index) {
                          const names = [
                            record.lastName,
                            record.firstName,
                          ].filter((v) => v)
                          const isNamesAllChinese = names.every(
                            validateChineseCharacters,
                          )
                          return (
                            <div className={`flex flex-col`}>
                              {isNamesAllChinese ? (
                                <Typography.Text>
                                  {names.join('')}
                                </Typography.Text>
                              ) : (
                                <>
                                  <Typography.Text>
                                    {record.firstName}
                                  </Typography.Text>
                                  <Typography.Text type="secondary">
                                    {record.lastName}
                                  </Typography.Text>
                                </>
                              )}
                            </div>
                          )
                        },
                      },
                      {
                        dataIndex: 'Total Lesson',
                        title: 'Total Lesson',
                        align: 'center',
                        width: 100,
                        sorter: (a, b, sortOrder) => {
                          return (
                            (a.practiceLesson ?? 0) - (b.practiceLesson ?? 0)
                          )
                        },
                        sortDirections: ['ascend', 'descend', 'ascend'],
                        render(value, record, index) {
                          return (
                            <div>
                              <Typography.Text>
                                {'number' !== typeof record.practiceLesson ||
                                Number.isNaN(record.practiceLesson)
                                  ? 0
                                  : record.practiceLesson}
                              </Typography.Text>
                              <Typography.Text type="secondary">{`/${
                                'number' !== typeof record.totalLesson ||
                                Number.isNaN(record.totalLesson)
                                  ? 0
                                  : record.totalLesson
                              }`}</Typography.Text>
                            </div>
                          )
                        },
                      },
                      {
                        dataIndex: 'Average Score',
                        title: 'Average Score',
                        align: 'center',
                        width: 80,
                        sorter: (a, b, sortOrder) => {
                          return (a.averageScore ?? 0) - (b.averageScore ?? 0)
                        },
                        sortDirections: ['ascend', 'descend', 'ascend'],
                        render(value, record, index) {
                          const averageScore = record['averageScore']
                          if (
                            'number' !== typeof averageScore ||
                            Number.isNaN(averageScore)
                          ) {
                            return PLACEHOLDER
                          } else {
                            return <ScoreBadge score={averageScore} />
                          }
                        },
                      },
                      {
                        dataIndex: 'Archived Word',
                        title: 'Archived Word',
                        align: 'center',
                        width: 100,
                        sorter: (a, b, sortOrder) => {
                          return (a.passWord ?? 0) - (b.passWord ?? 0)
                        },
                        sortDirections: ['ascend', 'descend', 'ascend'],
                        render(value, record, index) {
                          return (
                            <div>
                              <Typography.Text>
                                {'number' !== typeof record.passWord ||
                                Number.isNaN(record.passWord)
                                  ? 0
                                  : record.passWord}
                              </Typography.Text>
                              <Typography.Text type="secondary">{`/${
                                'number' !== typeof record.totalWord ||
                                Number.isNaN(record.totalWord)
                                  ? 0
                                  : record.totalWord
                              }`}</Typography.Text>
                            </div>
                          )
                        },
                      },
                      {
                        dataIndex:
                          'Practice Time In Personalized Scripts (minute)',
                        title: 'Practice Time In Personalized Scripts (minute)',
                        align: 'center',
                        width: 120,
                        sorter: (a, b, sortOrder) => {
                          return (
                            (a.scriptCostSecond ?? 0) -
                            (b.scriptCostSecond ?? 0)
                          )
                        },
                        sortDirections: ['ascend', 'descend', 'ascend'],
                        render(value, record, index) {
                          const { scriptCostSecond } = record
                          if (
                            'number' !== typeof scriptCostSecond ||
                            Number.isNaN(scriptCostSecond)
                          ) {
                            return PLACEHOLDER
                          }
                          const scriptCostMinute = scriptCostSecond / 60
                          if (scriptCostMinute > 0 && scriptCostMinute < 1) {
                            return '< 1'
                          } else {
                            return Math.round(scriptCostSecond / 60)
                          }
                        },
                      },
                      {
                        title: 'Last Practice Time',
                        align: 'center',
                        children: [
                          {
                            dataIndex: 'Speak',
                            title: 'Speak',
                            align: 'center',
                            width: 110,
                            sorter: (a, b, sortOrder) => {
                              return (a.speakLastPracticeTime ?? 0) >
                                (b.speakLastPracticeTime ?? '')
                                ? 1
                                : -1
                            },
                            sortDirections: ['ascend', 'descend', 'ascend'],
                            render(value, record, index) {
                              const lastPracticeTime =
                                record.speakLastPracticeTime
                              return lastPracticeTime
                                ? format(
                                    parse(
                                      lastPracticeTime,
                                      `yyyy-MM-dd'T'HH:mm:ss`,
                                      new Date(),
                                    ),
                                    'yyyy-MM-dd HH:mm',
                                  )
                                : PLACEHOLDER
                            },
                          },
                          {
                            dataIndex: 'Word List',
                            title: 'Word List',
                            align: 'center',
                            width: 110,
                            sorter: (a, b, sortOrder) => {
                              return (a.wordLastPracticeTime ?? '') >
                                (b.wordLastPracticeTime ?? '')
                                ? 1
                                : -1
                            },
                            sortDirections: ['ascend', 'descend', 'ascend'],
                            render(value, record, index) {
                              const lastPracticeTime =
                                record.wordLastPracticeTime
                              return lastPracticeTime
                                ? format(
                                    parse(
                                      lastPracticeTime,
                                      `yyyy-MM-dd'T'HH:mm:ss`,
                                      new Date(),
                                    ),
                                    'yyyy-MM-dd HH:mm',
                                  )
                                : PLACEHOLDER
                            },
                          },
                          {
                            dataIndex: 'Personalized Scripts',
                            title: 'Personalized Scripts',
                            align: 'center',
                            width: 110,
                            sorter: (a, b, sortOrder) => {
                              return (a.scriptLastPracticeTime ?? '') >
                                (b.scriptLastPracticeTime ?? '')
                                ? 1
                                : -1
                            },
                            sortDirections: ['ascend', 'descend', 'ascend'],
                            render(value, record, index) {
                              const lastPracticeTime =
                                record.scriptLastPracticeTime
                              return lastPracticeTime
                                ? format(
                                    parse(
                                      lastPracticeTime,
                                      `yyyy-MM-dd'T'HH:mm:ss`,
                                      new Date(),
                                    ),
                                    'yyyy-MM-dd HH:mm',
                                  )
                                : PLACEHOLDER
                            },
                          },
                        ],
                      },
                      {
                        dataIndex: 'Last Active Time',
                        title: 'Last Active Time',
                        align: 'center',
                        width: 110,
                        sorter: (a, b, sortOrder) => {
                          return (a.lastActiveTime ?? '') >
                            (b.lastActiveTime ?? '')
                            ? 1
                            : -1
                        },
                        sortDirections: ['ascend', 'descend', 'ascend'],
                        render(value, record, index) {
                          const lastActiveTime = record.lastActiveTime
                          return lastActiveTime
                            ? format(
                                parse(
                                  lastActiveTime,
                                  `yyyy-MM-dd'T'HH:mm:ss`,
                                  new Date(),
                                ),
                                'yyyy-MM-dd HH:mm',
                              )
                            : PLACEHOLDER
                        },
                      },
                      {
                        dataIndex: 'Report',
                        title: 'Report',
                        align: 'center',
                        width: 80,
                        render(value, record, index) {
                          return (
                            <Button
                              className={`p-0`}
                              type="link"
                              onClick={() => handleListStudentItemView(record)}
                            >{`view details`}</Button>
                          )
                        },
                      },
                    ]}
                  />
                </Card>
              </div>
            </div>
          </div>
        </div>
        <LoadingOverlay
          isLoading={
            isLoadingGetListSchoolClass || isLoadingGetProgressReportClass
          }
        />
      </div>
      <LoadingOverlay
        isLoading={isExportingAllData}
        content={<div>Exporting All Data...</div>}
      />
    </PageLayout>
  )
}

export default StudentProgressPage
