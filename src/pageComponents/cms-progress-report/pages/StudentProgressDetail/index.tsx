import React, {
  ReactElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import styles from './index.module.scss'
import { useRouter } from 'next/router'
import {
  Button,
  Card,
  Descriptions,
  Divider,
  Form,
  List,
  message,
  Modal,
  Select,
  Table,
  TablePaginationConfig,
  Tag,
  Tooltip,
  Typography,
} from 'antd'
import ScoreLegends from '~/pageComponents/cms-progress-report/ScoreLegends'
import {
  CalendarOutlined,
  CaretLeftFilled,
  CheckCircleOutlined,
  InfoCircleOutlined,
  QuestionCircleOutlined,
  UploadOutlined,
} from '@ant-design/icons'
import ScoreBadge from '~/pageComponents/cms-progress-report/ScoreBadge'
import { useDispatch, useSelector } from 'react-redux'
import {
  CourseProgress,
  CourseProgressLessonTaskQuiz,
  CourseProgressLessonTaskSpeaking,
  LessonProgress,
  ScriptProgress,
  useCallGetProgressReportStudentForTeacherManager,
  useCallLoginStudent,
  WordProgress,
} from '~/api/call/adminPlatform/callSchoolApi'
import { format, parse } from 'date-fns'
import {
  dateCurrentText,
  formatDate,
  optionsProgressSchoolStudentTimeRangeFilter,
} from '~/constant/cmsExercise'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { objectToUrlParams, validateChineseCharacters } from '~/utils/utils'
import LessonDetailDialog from '~/pageComponents/cms-progress-report/LessonDetailDialog'
import EarListening from '~/assets/icons/EarListening'
import { useAudio } from 'react-use'
import VolumeIcon from '~/assets/icons/VolumeIcon'
import LessonTrendDialog from '~/pageComponents/cms-progress-report/LessonTrendDialog'
import StudentValueStatsV2 from '~/pageComponents/cms-progress-report/StudentValueStatsV2'
import StudentSkillChart from '~/pageComponents/cms-progress-report/StudentSkillChart'
import LessonFeedbackDialog from '~/pageComponents/cms-progress-report/LessonFeedbackDialog'
import * as XLSX from 'xlsx'
import { RedirectToStudentPlatformInPreviewParams } from '~/constant/app'
import {
  useProgressReportStudentReviewTracking,
  useProgressReportStudentStayTracking,
} from '~/pageComponents/cms-progress-report/utils'
import { optionsTimeMode, PAGE_TITLE, timeMode } from '../../constant'
import { DatePicker } from 'antd'
import dayjs from 'dayjs'
import { cmsProgressReportActions } from '~/redux/cmsProgressReport/slice'
import ScriptTrendDialog from '../../ScriptTrendDialog'
import classNames from 'classnames'
import PageLayout from '~/components/StudentLayout/PageLayout'
import { TaskType } from '~/pageComponents/think-and-speak/constant'

const PLACEHOLDER = '-'

export interface StudentProgressDetailPageProps {
  userId?: number
  isInsideCMS?: boolean
}

const StudentProgressDetailPage = (props: StudentProgressDetailPageProps) => {
  const { userId, isInsideCMS } = props

  const dispatch = useDispatch()
  const router = useRouter()
  const [form] = Form.useForm()

  useEffect(() => {
    dispatch(cmsProgressReportActions.setState({ viewingStudentId: userId }))
  }, [userId, dispatch])

  const [hasRestoreSearchParams, setHasRestoreSearchParams] = useState(false)

  const optionsTimeRange = optionsProgressSchoolStudentTimeRangeFilter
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

  const [formThinkAndSpeakFiltering] = Form.useForm()
  const formValueThinkAndSpeakCourse = Form.useWatch(
    'course',
    formThinkAndSpeakFiltering,
  )

  const [listThinkAndSpeakCourseProgress, setListThinkAndSpeakCourseProgress] =
    useState<CourseProgress[]>([])
  const [listLessonProgress, setListLessonProgress] = useState<
    LessonProgress[]
  >([])
  const [listWord, setListWord] = useState<WordProgress[]>([])
  const [listScript, setListScript] = useState<ScriptProgress[]>([])

  const [paginationThinkAndSpeakLesson, setPaginationThinkAndSpeakLesson] =
    useState({
      current: 1,
      pageSize: 10,
      pageSizes: [10, 20, 50, 100],
      total: 0,
    })
  const [paginationLesson, setPaginationLesson] = useState({
    current: 1,
    pageSize: 10,
    pageSizes: [10, 20, 50, 100],
    total: 0,
  })
  const [paginationWord, setPaginationWord] = useState({
    current: 1,
    pageSize: 10,
    pageSizes: [10, 20, 50, 100],
    total: 0,
  })
  const [paginationScript, setPaginationScript] = useState({
    current: 1,
    pageSize: 10,
    pageSizes: [10, 20, 50, 100],
    total: 0,
  })

  const [isOpenLessonDetailDialog, setIsOpenLessonDetailDialog] =
    useState(false)
  const [viewingLesson, setViewingLesson] = useState<LessonProgress | null>(
    null,
  )
  const [isOpenLessonTrendDialog, setIsOpenLessonTrendDialog] = useState(false)

  const [isOpenLessonFeedbackDialog, setIsOpenLessonFeedbackDialog] =
    useState(false)

  const [isOpenScriptTrendDialog, setIsOpenScriptTrendDialog] = useState(false)
  const [viewingScript, setViewingScript] = useState<ScriptProgress | null>(
    null,
  )

  const refIsWordAutoPlayed = useRef(false)
  const [activeWord, setActiveWord] = useState<WordProgress | null>(null)
  const [wordAudioUrl, setWordAudioUrl] = useState('')
  const [audio, state, controls, ref] = useAudio({
    src: wordAudioUrl,
    autoPlay: true,
  })

  const optionsThinkAndSpeakCourse = useMemo(() => {
    return listThinkAndSpeakCourseProgress?.map((item) => {
      return {
        value: item.courseId,
        label: item.courseName,
      }
    })
  }, [listThinkAndSpeakCourseProgress])
  useEffect(() => {
    formThinkAndSpeakFiltering.setFieldsValue({
      course: optionsThinkAndSpeakCourse[0]?.value,
    })
  }, [optionsThinkAndSpeakCourse, formThinkAndSpeakFiltering])
  const activeThinkAndSpeakCourse = useMemo(() => {
    return listThinkAndSpeakCourseProgress.find(
      (item) => formValueThinkAndSpeakCourse === item.courseId,
    )
  }, [listThinkAndSpeakCourseProgress, formValueThinkAndSpeakCourse])
  const listLessonProgressThinkAndSpeak = activeThinkAndSpeakCourse?.lessons
  useEffect(() => {
    setPaginationThinkAndSpeakLesson((prev) => ({
      ...prev,
      current: 1,
      total: listLessonProgressThinkAndSpeak?.length || 0,
    }))
  }, [listLessonProgressThinkAndSpeak])

  const {
    call: callGetProgressReportStudent,
    data: dataGetProgressReportStudent,
    isLoading: isLoadingGetProgressReportStudent,
  } = useCallGetProgressReportStudentForTeacherManager()
  const { call: callLoginStudent, isLoading: isLoadingLoginStudent } =
    useCallLoginStudent()

  useProgressReportStudentReviewTracking({
    isEnabled: true,
    studentId: userId as any,
    startTime: queryStartDate,
    endTime: queryEndDate,
    isFetchingData: isLoadingGetProgressReportStudent,
  })
  useProgressReportStudentStayTracking({
    isEnabled: true,
    studentId: userId as any,
    startTime: queryStartDate,
    endTime: queryEndDate,
    isFetchingData: isLoadingGetProgressReportStudent,
  })

  const fetchGetProgressReportStudent = useCallback(async () => {
    try {
      if ('number' !== typeof userId || Number.isNaN(userId)) {
        return
      }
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
      const reqData = {
        schoolId: null,
        userId,
        startDate,
        endDate,
      }

      const searchParams = {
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
            ...(isInsideCMS ? { userId } : { id: userId }),
            // ...router.query,
            ...searchParams,
          },
        },
        undefined,
        {
          shallow: true,
        },
      )

      const result = await callGetProgressReportStudent(reqData)
      console.log('callGetProgressReportStudent', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }

      const isNotPracticed =
        !data?.totalCompletedLesson &&
        !data?.totalFailWord &&
        // data?.courseProgress?.every((item) => )
        data?.lessonProgress?.every((item) => {
          return !item.averageScore
        }) &&
        !data?.wordProgresses?.length &&
        !data?.scriptProgresses?.length
      if (isNotPracticed) {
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

      const listThinkAndSpeakCourseProgress = data?.courseProgress
      if (Array.isArray(listThinkAndSpeakCourseProgress)) {
        setListThinkAndSpeakCourseProgress(listThinkAndSpeakCourseProgress)
      }
      setPaginationThinkAndSpeakLesson((prev) => ({
        ...prev,
        current: 1,
        total: 0,
      }))

      const listLessonProgress = data?.lessonProgress
      // const listLessonProgress = data?.lessonProgress.filter((item) => {
      //   return item.lastPracticeTime && 'number' === typeof item.lastScore
      // })
      if (Array.isArray(listLessonProgress)) {
        setListLessonProgress(listLessonProgress)
      }
      setPaginationLesson((prev) => ({
        ...prev,
        current: 1,
        total: listLessonProgress?.length || 0,
      }))

      const listWordProgress = data?.wordProgresses
      if (Array.isArray(listWordProgress)) {
        setListWord(listWordProgress)
      }
      setPaginationWord((prev) => ({
        ...prev,
        current: 1,
        total: listWordProgress?.length || 0,
      }))

      const listScriptProgress = data?.scriptProgresses
      if (Array.isArray(listScriptProgress)) {
        setListScript(listScriptProgress)
      }
      setPaginationScript((prev) => ({
        ...prev,
        current: 1,
        total: listScriptProgress?.length || 0,
      }))
    } catch (err: any) {
      console.log(`callGetProgressReportStudent err`, err)
      message.error(err?.message || `Request failed`)
    } finally {
      if (!isInitialFetchDone.current) {
        isInitialFetchDone.current = true
      }
    }
  }, [
    callGetProgressReportStudent,
    form,
    isInsideCMS,
    optionsTimeRange,
    router,
    userId,
  ])

  useEffect(() => {
    if (
      router.isReady &&
      hasRestoreSearchParams &&
      !isLoadingGetProgressReportStudent &&
      ((timeMode.ExactDate.value === formValueTimeMode && formValueExactDate) ||
        (timeMode.TimeRange.value === formValueTimeMode &&
          formValueTimeRange)) &&
      !isInitialFetchDone.current
    ) {
      fetchGetProgressReportStudent()
    }
  }, [
    router.isReady,
    fetchGetProgressReportStudent,
    formValueTimeRange,
    formValueTimeMode,
    formValueExactDate,
    hasRestoreSearchParams,
    isLoadingGetProgressReportStudent,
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
    setHasRestoreSearchParams(true)
  }, [
    router.isReady,
    form,
    optionsTimeRange,
    router.query,
    hasRestoreSearchParams,
  ])

  const names = [
    dataGetProgressReportStudent?.userDTO?.lastname,
    dataGetProgressReportStudent?.userDTO?.firstname,
  ].filter((v) => v)
  const fullName =
    names.length > 0
      ? names.join(names.every(validateChineseCharacters) ? '' : ' ')
      : PLACEHOLDER
  const descItems = [
    {
      key: 'schoolName',
      label: 'School Name',
      children: dataGetProgressReportStudent?.school?.name || PLACEHOLDER,
    },
    // {
    //   key: 'grade',
    //   label: 'Grade',
    //   children: dataGetProgressReportStudent?.schoolClass?.grade || PLACEHOLDER,
    // },
    {
      key: 'class',
      label: 'Group',
      children: dataGetProgressReportStudent?.schoolClass?.name || PLACEHOLDER,
    },
    // {
    //   key: 'contactNumber',
    //   label: 'Contact Number',
    //   children: PLACEHOLDER,
    // },
    {
      key: 'email',
      label: 'E-Mail',
      children: dataGetProgressReportStudent?.userDTO?.email || PLACEHOLDER,
    },
  ]

  const mostPracticedWord =
    dataGetProgressReportStudent?.wordProgresses?.toSorted(
      (a, b) => b.attempts - a.attempts,
    )?.[0]

  const handleBack = () => {
    router.back()
  }

  const handlePreviewStudent = async () => {
    const msgKey = Date.now().toString()
    try {
      if ('number' !== typeof userId || Number.isNaN(userId)) {
        return
      }
      const reqData = {
        // schoolId: null,
        userId,
      }
      const result = await callLoginStudent(reqData)
      console.log('callLoginStudent', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode || !data) {
        throw new Error(error?.message)
      }
      const params: RedirectToStudentPlatformInPreviewParams = {
        mode: 'preview',
        operatorRole: 'teacher',
        studentId: data['userId'],
        studentFirstName: data['firstName'],
        ott: btoa(data['token']),
      }
      const url =
        window.location.origin + `/dashboard?${objectToUrlParams(params)}`
      window.open(url, '_blank')
    } catch (err: any) {
      message.error({ key: msgKey, content: err?.message || `Request failed` })
    }
  }

  const handlePaginationThinkAndSpeakLessonChange: TablePaginationConfig['onChange'] =
    (page, size) => {
      setPaginationThinkAndSpeakLesson((prev) => {
        return {
          ...prev,
          current: page,
          pageSize: size,
        }
      })
    }

  const handlePaginationLessonChange: TablePaginationConfig['onChange'] = (
    page,
    size,
  ) => {
    setPaginationLesson((prev) => {
      return {
        ...prev,
        current: page,
        pageSize: size,
      }
    })
  }
  const handlePaginationWordChange: TablePaginationConfig['onChange'] = (
    page,
    size,
  ) => {
    setPaginationWord((prev) => {
      return {
        ...prev,
        current: page,
        pageSize: size,
      }
    })
  }

  const handlePaginationScriptChange: TablePaginationConfig['onChange'] = (
    page,
    size,
  ) => {
    setPaginationScript((prev) => {
      return {
        ...prev,
        current: page,
        pageSize: size,
      }
    })
  }

  const handleViewLessonDetail = (item: LessonProgress) => {
    console.log('handleViewLessonDetail', item)
    setIsOpenLessonDetailDialog(true)
    setViewingLesson(item)
  }

  const handleViewLessonDetailDialogClose = () => {
    setIsOpenLessonDetailDialog(false)
  }

  const handleViewLessonTrend = (item: LessonProgress) => {
    console.log('handleViewLessonTrend', item)
    setIsOpenLessonTrendDialog(true)
    setViewingLesson(item)
  }

  const handleViewLessonTrendDialogClose = () => {
    setIsOpenLessonTrendDialog(false)
  }

  const handleViewLessonFeedback = (item: LessonProgress) => {
    console.log('handleViewLessonTrend', item)
    setIsOpenLessonFeedbackDialog(true)
    setViewingLesson(item)
  }

  const handleViewLessonFeedbackDialogClose = () => {
    setIsOpenLessonFeedbackDialog(false)
  }

  const handleViewScriptTrend = (item: ScriptProgress) => {
    console.log('handleViewScriptTrend', item)
    setIsOpenScriptTrendDialog(true)
    setViewingScript(item)
  }

  const handleViewScriptTrendDialogClose = () => {
    setIsOpenScriptTrendDialog(false)
  }

  const handleExportThinkAndSpeak = () => {
    const data = listLessonProgressThinkAndSpeak ?? []
    if (data.length === 0) {
      return
    }
    const exportColumns = [{ key: 'name', label: 'Lesson' }]
    const exportData = data.map((item) => {
      return Object.fromEntries(
        exportColumns.map(({ key, label }) => {
          const value = item[key]
          const isValueValid = undefined !== value && null !== value
          return [label, isValueValid ? value : '']
        }),
      )
    })
    const ws = XLSX.utils.json_to_sheet(exportData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Video Adventure')
    const studentName = [
      dataGetProgressReportStudent?.userDTO?.lastname,
      dataGetProgressReportStudent?.userDTO?.firstname,
    ]
      .filter((v) => v)
      .join('_')
    const startTimeFormatted = format(
      parse(
        currentOptionTimeRange?.data.startDate as string,
        formatDate,
        new Date(),
      ),
      'yyyyMMdd',
    )
    const endTimeFormatted = format(new Date(), 'yyyyMMdd')
    const filename = `${studentName}_${startTimeFormatted}_${endTimeFormatted}_${activeThinkAndSpeakCourse?.courseName}.xlsx`
    XLSX.writeFile(wb, filename)
  }

  const handleExportWords = () => {
    if (!Array.isArray(dataGetProgressReportStudent?.wordProgresses)) {
      return
    }
    const exportColumns = [
      { key: 'vocabulary', label: 'Word' },
      { key: 'audioUrl', label: 'Student Pronunciation' },
      { key: 'attempts', label: 'Practice Attempts' },
      { key: 'lowestScore', label: 'Lowest Score' },
      { key: 'highestScore', label: 'Highest Score' },
      { key: 'sentenceText', label: 'Learning Context' },
      { key: 'lastPracticeTime', label: 'Last Attempt Time' },
    ]
    const data = dataGetProgressReportStudent.wordProgresses.map((item) => {
      return Object.fromEntries(
        exportColumns.map(({ key, label }) => {
          const value = item[key]
          const isValueValid = undefined !== value && null !== value
          return [label, isValueValid ? value : '']
        }),
      )
    })
    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Word Performance')
    const studentName = [
      dataGetProgressReportStudent?.userDTO?.lastname,
      dataGetProgressReportStudent?.userDTO?.firstname,
    ]
      .filter((v) => v)
      .join('_')
    const startTimeFormatted = format(
      parse(
        currentOptionTimeRange?.data.startDate as string,
        formatDate,
        new Date(),
      ),
      'yyyyMMdd',
    )
    const endTimeFormatted = format(new Date(), 'yyyyMMdd')
    const filename = `${studentName}_${startTimeFormatted}_${endTimeFormatted}.xlsx`
    XLSX.writeFile(wb, filename)
  }

  const handleWordAudio = (item: WordProgress) => {
    console.log('handleWordAudio', item)
    if (!activeWord) {
      if (item.audioUrl) {
        setActiveWord(item)
        setWordAudioUrl(item.audioUrl)
        refIsWordAutoPlayed.current = false
      }
      return
    }
    if (activeWord.vocabulary === item.vocabulary) {
      if (state.playing) {
        controls.pause()
        controls.seek(0)
      } else {
        controls.play()
      }
      return
    }

    if (state.playing) {
      controls.pause()
      controls.seek(0)
    }
    if (item.audioUrl) {
      setActiveWord(item)
      setWordAudioUrl(item.audioUrl)
      refIsWordAutoPlayed.current = false
    }
  }

  // Autoplay word audio on fetching word audio url done
  useEffect(() => {
    if (activeWord && wordAudioUrl && !refIsWordAutoPlayed.current) {
      controls.play()
      refIsWordAutoPlayed.current = true
    }
  }, [activeWord, wordAudioUrl, controls])

  // Display word audio playing state
  useEffect(() => {
    const msgKey = 'playingWordAudio'
    // if (isLoading) {
    //   message.loading({
    //     key: msgKey,
    //     content: `Loading word pronunciation`,
    //     duration: 0,
    //   })
    //   return
    // }
    if (state.playing) {
      message.info({
        key: msgKey,
        icon: (
          <VolumeIcon className="*:*:fill-[#1890ff] w-[16px] h-[16px] mr-1" />
        ),
        content: `Playing word: ${activeWord?.vocabulary}`,
        duration: 0,
      })
    } else {
      message.destroy(msgKey)
    }
    return () => {
      message.destroy(msgKey)
    }
  }, [state.playing, activeWord?.vocabulary])

  useEffect(() => {
    return () => {
      if (!ref.current?.paused) {
        ref.current?.pause()
      }
    }
  }, [ref])

  return (
    <PageLayout headerMain={PAGE_TITLE}>
      <div className={`${styles.page} px-6 py-5 relative`}>
        <div className={`flex flex-col gap-4`}>
          <div className={`p-6 bg-white rounded-[10px]`}>
            <Descriptions
              title={
                <div className={`flex items-center gap-3`}>
                  <Button
                    variant="filled"
                    color="default"
                    icon={<CaretLeftFilled className={`text-gray-500`} />}
                    size="small"
                    shape="round"
                    onClick={handleBack}
                  ></Button>
                  <div className={`flex-auto`}>{fullName}</div>
                  <Button
                    type="default"
                    onClick={handlePreviewStudent}
                  >{`Preview Student Interface`}</Button>
                </div>
              }
              items={descItems}
              column={2}
              layout="horizontal"
            />
          </div>
          <div className={`p-6 bg-white rounded-[10px]`}>
            <div className={`flex flex-col gap-9`}>
              <div>
                <Form layout="inline" colon form={form}>
                  <Form.Item
                    name="timeMode"
                    // label="Time Mode"
                    label={
                      <div className={`flex gap-2 items-center`}>
                        <Tooltip
                          title={
                            <>
                              {Object.entries(timeMode).map(([key, value]) => (
                                <div key={key}>
                                  {value.label}: {value.helper}
                                </div>
                              ))}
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
                      onChange={fetchGetProgressReportStudent}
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
                      onChange={fetchGetProgressReportStudent}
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
                      onChange={fetchGetProgressReportStudent}
                    />
                  </Form.Item>
                </Form>
              </div>
              <div className={`flex flex-col gap-4`}>
                <div>
                  <div className={`flex flex-col gap-4`}>
                    <Typography.Title
                      style={{ marginBottom: 0 }}
                      level={5}
                    >{`Basic Statistics`}</Typography.Title>
                    <div>
                      <div className={`flex items-center gap-3`}>
                        <CalendarOutlined
                          style={{ fontSize: 20, color: '#ff7300' }}
                        />
                        <div>
                          <Typography.Text type="secondary">{`Last Practiced Time: `}</Typography.Text>
                          <Typography.Text>
                            {dataGetProgressReportStudent?.lastPracticeTime
                              ? format(
                                  parse(
                                    dataGetProgressReportStudent?.lastPracticeTime,
                                    `yyyy-MM-dd'T'HH:mm:ss`,
                                    new Date(),
                                  ),
                                  'yyyy-MM-dd HH:mm',
                                )
                              : PLACEHOLDER}
                          </Typography.Text>
                        </div>
                      </div>
                    </div>
                    <div>
                      {/* <StudentValueStats data={dataGetProgressReportStudent} /> */}
                      <div className={`flex items-stretch gap-4`}>
                        <div className={`flex-auto`}>
                          <StudentSkillChart
                            data={dataGetProgressReportStudent}
                            timeRange={currentOptionTimeRange}
                          />
                        </div>
                        <div className={``}>
                          <StudentValueStatsV2
                            data={dataGetProgressReportStudent}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <div className={`flex justify-end`}>
                    <ScoreLegends />
                  </div>
                </div>
                <div className={styles.panel}>
                  <Card
                    title={`Video Adventure`}
                    extra={
                      <div className={`flex gap-3`}>
                        <Form form={formThinkAndSpeakFiltering}>
                          <Form.Item name="course" noStyle>
                            <Select
                              placeholder="Video Adventure Course"
                              options={optionsThinkAndSpeakCourse}
                            />
                          </Form.Item>
                        </Form>
                        {/* <Button
                          className={`p-0`}
                          type="link"
                          icon={<UploadOutlined />}
                          onClick={handleExportThinkAndSpeak}
                        >{`Export`}</Button> */}
                      </div>
                    }
                  >
                    <div className={`flex flex-col gap-3`}>
                      <Table
                        className={styles.thinkAndSpeakTable}
                        rowKey={`id`}
                        tableLayout="fixed"
                        scroll={{ x: true }}
                        dataSource={listLessonProgressThinkAndSpeak}
                        pagination={{
                          align: 'center',
                          current: paginationThinkAndSpeakLesson.current,
                          pageSize: paginationThinkAndSpeakLesson.pageSize,
                          pageSizeOptions:
                            paginationThinkAndSpeakLesson.pageSizes,
                          total: paginationThinkAndSpeakLesson.total,
                          showTotal: (total, range) =>
                            `${range[0]}-${range[1]} of ${total}`,
                          onChange: handlePaginationThinkAndSpeakLessonChange,
                          hideOnSinglePage: true,
                        }}
                        columns={[
                          {
                            dataIndex: 'Lesson',
                            title: 'Lesson',
                            width: 280,
                            filters: listLessonProgressThinkAndSpeak?.map(
                              (item) => ({
                                text: item.name ?? '',
                                value: item.id as number,
                              }),
                            ),
                            filterSearch: true,
                            onFilter: (value, record) =>
                              (record.name ?? '')
                                .toLowerCase()
                                .includes(
                                  (value as string)?.toLowerCase() || '',
                                ),
                            sorter: (a, b, sortOrder) => {
                              return (a.id ?? '') > (b.id ?? '') ? 1 : -1
                            },
                            sortDirections: ['ascend', 'descend', 'ascend'],
                            render(value, record, index) {
                              return record.name
                            },
                          },
                          {
                            dataIndex: '(Quiz) Correct answers',
                            title: '(Quiz) Correct Answers',
                            width: 120,
                            align: 'center',
                            render(value, record, index) {
                              const tasksQuiz = record.tasks?.filter(
                                (task) => task.type === TaskType.Quiz.key,
                              ) as CourseProgressLessonTaskQuiz[]
                              const questionTotal =
                                tasksQuiz?.reduce(
                                  (acc, task) =>
                                    acc + (task.totalQuestions ?? 0),
                                  0,
                                ) ?? 0
                              const questionCorrect =
                                tasksQuiz?.reduce(
                                  (acc, task) =>
                                    acc +
                                    (task.answerReportList?.filter(
                                      (answer) => answer.isCorrect,
                                    ).length ?? 0),
                                  0,
                                ) ?? 0
                              return `${questionCorrect}/${questionTotal}`
                            },
                          },
                          {
                            dataIndex: '(Quiz) Tries to answer correctly',
                            title: '(Quiz) Tries to answer correctly',
                            width: 240,
                            render(value, record, index) {
                              const tasksQuiz = record.tasks?.filter(
                                (task) => task.type === TaskType.Quiz.key,
                              ) as CourseProgressLessonTaskQuiz[]
                              return (
                                <div className={`flex flex-col gap-2`}>
                                  {tasksQuiz?.map((task, index) => {
                                    return (
                                      <React.Fragment key={task.id}>
                                        <div className={`flex flex-wrap gap-1`}>
                                          {task.answerReportList
                                            ?.toSorted(
                                              (a, b) =>
                                                (a.index ?? 0) - (b.index ?? 0),
                                            )
                                            ?.map((answer) => {
                                              const tryTimes =
                                                answer.tryTimes ?? 0
                                              return (
                                                <React.Fragment
                                                  key={answer.index}
                                                >
                                                  <Tooltip
                                                    title={
                                                      answer.isCorrect
                                                        ? 'Correct'
                                                        : tryTimes > 0
                                                          ? 'Incorrect'
                                                          : 'Not answered'
                                                    }
                                                  >
                                                    <Tag
                                                      className={`m-0`}
                                                      color={
                                                        tryTimes > 0
                                                          ? answer.isCorrect
                                                            ? 'success'
                                                            : 'error'
                                                          : 'default'
                                                      }
                                                      // bordered={!tryTimes}
                                                    >
                                                      {`Question ${(answer.index ?? 0) + 1}: ${tryTimes}`}
                                                    </Tag>
                                                  </Tooltip>
                                                </React.Fragment>
                                              )
                                            })}
                                        </div>
                                        {index !== tasksQuiz.length - 1 && (
                                          <Divider
                                            className={`m-0`}
                                            type="horizontal"
                                          />
                                        )}
                                      </React.Fragment>
                                    )
                                  })}
                                </div>
                              )
                            },
                          },
                          {
                            dataIndex: '(Speaking) Mispronounced words',
                            title: '(Speaking) Mispronounced words',
                            width: 120,
                            align: 'center',
                            render(value, record, index) {
                              const tasksSpeaking = record.tasks?.filter(
                                (task) => task.type === TaskType.Speaking.key,
                              ) as CourseProgressLessonTaskSpeaking[]
                              const wrongWordsNum =
                                tasksSpeaking?.reduce(
                                  (acc, task) =>
                                    acc + (task.wrongWordsNum ?? 0),
                                  0,
                                ) ?? 0
                              const archivedWordsNum =
                                tasksSpeaking?.reduce(
                                  (acc, task) =>
                                    acc + (task.archivedWordsNum ?? 0),
                                  0,
                                ) ?? 0
                              return `${archivedWordsNum}/${wrongWordsNum}`
                            },
                          },
                          {
                            dataIndex: 'Status',
                            title: 'Status',
                            width: 120,
                            align: 'center',
                            render(value, record, index) {
                              return record.isCompleted ? (
                                <Tag
                                  className={`m-0`}
                                  color="success"
                                  bordered={false}
                                >
                                  {'Completed'}
                                </Tag>
                              ) : (
                                <Tag
                                  className={`m-0`}
                                  color="warning"
                                  bordered={false}
                                >
                                  {'Not completed'}
                                </Tag>
                              )
                            },
                          },
                        ]}
                      />
                    </div>
                  </Card>
                </div>
                <div className={styles.panel}>
                  <Card title={`Pronunciation Break down (Per Lesson)`}>
                    <Table<LessonProgress>
                      className={styles.lessonTable}
                      rowKey={'contentId'}
                      tableLayout="fixed"
                      scroll={{ x: true }}
                      // dataSource={dataGetProgressReportStudent?.lessonProgress}
                      dataSource={listLessonProgress}
                      pagination={{
                        align: 'center',
                        current: paginationLesson.current,
                        pageSize: paginationLesson.pageSize,
                        pageSizeOptions: paginationLesson.pageSizes,
                        total: paginationLesson.total,
                        showTotal: (total, range) =>
                          `${range[0]}-${range[1]} of ${total}`,
                        onChange: handlePaginationLessonChange,
                        hideOnSinglePage: true,
                      }}
                      columns={[
                        {
                          dataIndex: `Lesson`,
                          title: `Lesson`,
                          width: 280,
                          // fixed: 'left',
                          filters: listLessonProgress.map((item) => ({
                            text: item.name,
                            value: item.contentId || item.name,
                          })),
                          filterSearch: true,
                          onFilter: (value, record) =>
                            record.name
                              ?.toLowerCase()
                              ?.includes(
                                (value as string)?.toLowerCase() || '',
                              ),
                          sorter: (a, b, sortOrder) => {
                            return (a.name ?? '') > (b.name ?? '') ? 1 : -1
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            return (
                              <div className={`flex flex-col min-w-[240px]`}>
                                <Typography.Text type="secondary">
                                  {`${['Lesson', record?.sequence]
                                    .filter((v) => v)
                                    .join(' ')}: `}
                                </Typography.Text>
                                <Typography.Text>
                                  {record?.name}
                                </Typography.Text>
                              </div>
                            )
                          },
                        },
                        {
                          className: classNames(`text-nowrap`),
                          dataIndex: `Latest Practice Time`,
                          title: `Latest Practice Time`,
                          width: 120,
                          sorter: (a, b, sortOrder) => {
                            return (a.lastPracticeTime ?? '') >
                              (b.lastPracticeTime ?? '')
                              ? 1
                              : -1
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            let lastPracticeTimeFormatted = ''
                            try {
                              lastPracticeTimeFormatted = format(
                                parse(
                                  record['lastPracticeTime'] || '',
                                  `yyyy-MM-dd'T'HH:mm:ss`,
                                  new Date(),
                                ),
                                'yyyy-MM-dd HH:mm',
                              )
                            } catch (err: any) {}
                            return lastPracticeTimeFormatted || PLACEHOLDER
                          },
                        },
                        {
                          dataIndex: 'Completion',
                          title: `Completion`,
                          align: 'center',
                          width: 90,
                          sorter: (a, b, sortOrder) => {
                            const aPracticed = a.practiceSentence ?? 0
                            const aTotal = a.totalSentence ?? 0
                            const bPracticed = b.practiceSentence ?? 0
                            const bTotal = b.totalSentence ?? 0
                            const aPercent =
                              aTotal > 0 ? (aPracticed / aTotal) * 100 : 0
                            const bPercent =
                              bTotal > 0 ? (bPracticed / bTotal) * 100 : 0
                            return aPercent - bPercent
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            const practiced = record.practiceSentence
                            const total = record.totalSentence
                            if (
                              'number' !== typeof practiced ||
                              'number' !== typeof total
                            ) {
                              return (
                                <div
                                  className={`flex justify-center items-center gap-1`}
                                >
                                  <div>⏳</div>
                                  <div>0%</div>
                                </div>
                              )
                            }
                            const percentValue = (practiced / total) * 100
                            const percentText = `${Number.parseInt(percentValue.toString())}%`
                            return (
                              <div
                                className={`flex justify-center items-center gap-1`}
                              >
                                {100 === percentValue ? (
                                  <CheckCircleOutlined
                                    className={`text-[16px] text-[#00C4A4]`}
                                  />
                                ) : (
                                  '⏳'
                                )}
                                <div>{percentText}</div>
                              </div>
                            )
                          },
                        },
                        {
                          dataIndex: 'Score',
                          // title: `Score`,
                          title: (
                            <div className={`flex items-center gap-1`}>
                              <div>{`Score`}</div>
                              <Tooltip title="Scores are the average of all practice attempts.">
                                <QuestionCircleOutlined />
                              </Tooltip>
                            </div>
                          ),
                          align: 'center',
                          width: 90,
                          sorter: (a, b, sortOrder) => {
                            return (a.averageScore ?? 0) - (b.averageScore ?? 0)
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            if (
                              'number' !== typeof record.averageScore ||
                              Number.isNaN(record.averageScore)
                            ) {
                              return PLACEHOLDER
                            } else {
                              return <ScoreBadge score={record?.averageScore} />
                            }
                          },
                        },
                        {
                          dataIndex: 'Fluency',
                          // title: `Fluency`,
                          title: (
                            <div className={`flex items-center gap-1`}>
                              <div>{`Fluency`}</div>
                              <Tooltip title="Scores are the average of all practice attempts.">
                                <QuestionCircleOutlined />
                              </Tooltip>
                            </div>
                          ),
                          align: 'center',
                          width: 90,
                          sorter: (a, b, sortOrder) => {
                            return (a.fluency ?? 0) - (b.fluency ?? 0)
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            if (
                              'number' !== typeof record.fluency ||
                              Number.isNaN(record.fluency)
                            ) {
                              return PLACEHOLDER
                            } else {
                              return <ScoreBadge score={record?.fluency} />
                            }
                          },
                        },
                        {
                          dataIndex: 'Accuracy',
                          // title: `Accuracy`,
                          title: (
                            <div className={`flex items-center gap-1`}>
                              <div>{`Accuracy`}</div>
                              <Tooltip title="Scores are the average of all practice attempts.">
                                <QuestionCircleOutlined />
                              </Tooltip>
                            </div>
                          ),
                          align: 'center',
                          width: 100,
                          sorter: (a, b, sortOrder) => {
                            return (a.accuracy ?? 0) - (b.accuracy ?? 0)
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            if (
                              'number' !== typeof record.accuracy ||
                              Number.isNaN(record.accuracy)
                            ) {
                              return PLACEHOLDER
                            } else {
                              return <ScoreBadge score={record?.accuracy} />
                            }
                          },
                        },
                        {
                          dataIndex: 'Intonation',
                          // title: `Intonation`,
                          title: (
                            <div className={`flex items-center gap-1`}>
                              <div>{`Intonation`}</div>
                              <Tooltip title="Scores are the average of all practice attempts.">
                                <QuestionCircleOutlined />
                              </Tooltip>
                            </div>
                          ),
                          align: 'center',
                          width: 100,
                          sorter: (a, b, sortOrder) => {
                            return (a.prosody ?? 0) - (b.prosody ?? 0)
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            if (
                              'number' !== typeof record.prosody ||
                              Number.isNaN(record.prosody)
                            ) {
                              return PLACEHOLDER
                            } else {
                              return <ScoreBadge score={record?.prosody} />
                            }
                          },
                        },
                        {
                          dataIndex: 'Completeness',
                          // title: `Completeness`,
                          title: (
                            <div className={`flex items-center gap-1`}>
                              <div>{`Completeness`}</div>
                              <Tooltip title="Scores are the average of all practice attempts.">
                                <QuestionCircleOutlined />
                              </Tooltip>
                            </div>
                          ),
                          align: 'center',
                          width: 125,
                          sorter: (a, b, sortOrder) => {
                            return (a.completeness ?? 0) - (b.completeness ?? 0)
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            if (
                              'number' !== typeof record.completeness ||
                              Number.isNaN(record.completeness)
                            ) {
                              return PLACEHOLDER
                            } else {
                              return <ScoreBadge score={record?.completeness} />
                            }
                          },
                        },
                        {
                          dataIndex: 'Attempts',
                          title: 'Attempts',
                          align: 'center',
                          width: 100,
                          sorter: (a, b, sortOrder) => {
                            return (a.attempts ?? 0) - (b.attempts ?? 0)
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            if (
                              'number' !== typeof record.attempts ||
                              Number.isNaN(record.attempts)
                            ) {
                              return PLACEHOLDER
                            } else {
                              return record?.attempts
                            }
                          },
                        },
                        {
                          dataIndex: 'Latest Score',
                          title: `Latest Score`,
                          align: 'center',
                          width: 100,
                          sorter: (a, b, sortOrder) => {
                            return (a.lastScore ?? 0) - (b.lastScore ?? 0)
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            if (
                              'number' !== typeof record.lastScore ||
                              Number.isNaN(record.lastScore)
                            ) {
                              return PLACEHOLDER
                            } else {
                              return <ScoreBadge score={record?.lastScore} />
                            }
                          },
                        },
                        {
                          dataIndex: 'Lowest Score',
                          title: 'Lowest Score',
                          align: 'center',
                          width: 100,
                          sorter: (a, b, sortOrder) => {
                            return (a.lowestScore ?? 0) - (b.lowestScore ?? 0)
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            if (
                              'number' !== typeof record.lowestScore ||
                              Number.isNaN(record.lowestScore)
                            ) {
                              return PLACEHOLDER
                            } else {
                              return <ScoreBadge score={record?.lowestScore} />
                            }
                          },
                        },
                        {
                          dataIndex: 'Highest Score',
                          title: 'Highest Score',
                          align: 'center',
                          width: 100,
                          sorter: (a, b, sortOrder) => {
                            return (a.highestScore ?? 0) - (b.highestScore ?? 0)
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            if (
                              'number' !== typeof record.highestScore ||
                              Number.isNaN(record.highestScore)
                            ) {
                              return PLACEHOLDER
                            } else {
                              return <ScoreBadge score={record?.highestScore} />
                            }
                          },
                        },
                        {
                          dataIndex: 'Wrong words',
                          title: 'Wrong words',
                          fixed: 'right',
                          align: 'center',
                          width: 120,
                          render(value, record, index) {
                            return (
                              <Tooltip
                                title={`Wrong Words: ${record['wrongWordNum'] ?? 0}`}
                              >
                                <Button
                                  className={`p-0 underline`}
                                  type="link"
                                  onClick={() => handleViewLessonDetail(record)}
                                >{`Detail`}</Button>
                              </Tooltip>
                            )
                          },
                        },
                        {
                          dataIndex: 'Trends',
                          title: 'Trends',
                          fixed: 'right',
                          align: 'center',
                          width: 120,
                          render(value, record, index) {
                            return (
                              <Button
                                className={`p-0 underline`}
                                type="link"
                                onClick={() => handleViewLessonTrend(record)}
                              >{`View`}</Button>
                            )
                          },
                        },
                        {
                          dataIndex: 'AI Feedback',
                          title: 'AI Feedback',
                          fixed: 'right',
                          align: 'center',
                          width: 120,
                          render(value, record, index) {
                            const practiced = record.practiceSentence
                            const total = record.totalSentence
                            const percentValue =
                              ((practiced as number) / (total as number)) * 100
                            return (
                              <Button
                                className={`p-0 underline`}
                                type="link"
                                disabled={
                                  !record['lastPracticeTime'] &&
                                  ('number' !== typeof practiced ||
                                    'number' !== typeof total ||
                                    100 !== percentValue)
                                }
                                onClick={() => handleViewLessonFeedback(record)}
                              >{`View`}</Button>
                            )
                          },
                        },
                      ]}
                    />
                  </Card>
                </div>
                <div className={styles.panel}>
                  <Card
                    title={`Word Performance`}
                    extra={
                      <Button
                        className={`p-0`}
                        type="link"
                        icon={<UploadOutlined />}
                        onClick={handleExportWords}
                      >{`Export`}</Button>
                    }
                  >
                    <Table<WordProgress>
                      className={styles.wordTable}
                      rowKey={'id'}
                      tableLayout="fixed"
                      // dataSource={dataGetProgressReportStudent?.wordProgresses}
                      dataSource={listWord}
                      pagination={{
                        align: 'center',
                        current: paginationWord.current,
                        pageSize: paginationWord.pageSize,
                        pageSizeOptions: paginationWord.pageSizes,
                        total: paginationWord.total,
                        showTotal: (total, range) =>
                          `${range[0]}-${range[1]} of ${total}`,
                        onChange: handlePaginationWordChange,
                        hideOnSinglePage: true,
                      }}
                      columns={[
                        {
                          dataIndex: 'Word',
                          title: 'Word',
                          align: 'center',
                          width: '15%',
                          filters: listWord.map((item) => ({
                            text: item.vocabulary,
                            value: item.id || item.vocabulary,
                          })),
                          filterSearch: true,
                          onFilter: (value, record) =>
                            record.vocabulary
                              ?.toLowerCase()
                              ?.includes(
                                (value as string)?.toLowerCase() || '',
                              ),
                          sorter: (a, b, sortOrder) => {
                            return (a.vocabulary ?? '').localeCompare(
                              b.vocabulary ?? '',
                            )
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            return record.vocabulary || PLACEHOLDER
                          },
                        },
                        {
                          dataIndex: 'Student Pronunciation',
                          title: 'Student Pronunciation',
                          align: 'center',
                          width: '15%',
                          render(value, record, index) {
                            const audioUrl = record.audioUrl
                            if (!audioUrl) {
                              return PLACEHOLDER
                            }
                            return (
                              <Button
                                className={`p-0 underline`}
                                type="link"
                                onClick={() => handleWordAudio(record)}
                              >
                                <div className={`flex items-center gap-1`}>
                                  <div>{record.vocabulary || PLACEHOLDER}</div>
                                  <EarListening />
                                </div>
                              </Button>
                            )
                          },
                        },
                        {
                          dataIndex: 'Practice Attempts',
                          title: 'Practice Attempts',
                          align: 'center',
                          // width: '20%',
                          width: '80px',
                          sorter: (a, b, sortOrder) => {
                            return (a.attempts ?? 0) - (b.attempts ?? 0)
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            if (
                              'number' !== typeof record.attempts ||
                              Number.isNaN(record.attempts)
                            ) {
                              return PLACEHOLDER
                            } else {
                              return record.attempts
                            }
                          },
                        },
                        {
                          dataIndex: 'Lowest Score',
                          title: 'Lowest Score',
                          align: 'center',
                          // width: '20%',
                          width: '80px',
                          sorter: (a, b, sortOrder) => {
                            return (a.lowestScore ?? 0) - (b.lowestScore ?? 0)
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            if (
                              'number' !== typeof record.lowestScore ||
                              Number.isNaN(record.lowestScore)
                            ) {
                              return PLACEHOLDER
                            } else {
                              return <ScoreBadge score={record.lowestScore} />
                            }
                          },
                        },
                        {
                          dataIndex: 'Highest Score',
                          title: 'Highest Score',
                          align: 'center',
                          // width: '20%',
                          width: '80px',
                          sorter: (a, b, sortOrder) => {
                            return (a.highestScore ?? 0) - (b.highestScore ?? 0)
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            if (
                              'number' !== typeof record.highestScore ||
                              Number.isNaN(record.highestScore)
                            ) {
                              return PLACEHOLDER
                            } else {
                              return <ScoreBadge score={record.highestScore} />
                            }
                          },
                        },
                        {
                          dataIndex: 'Learning Context',
                          title: 'Learning Context',
                          align: 'center',
                          width: '25%',
                          render(value, record, index) {
                            return (
                              <div className={`text-[#666] text-left`}>
                                {record.sentenceText
                                  ?.split(record.vocabulary)
                                  ?.map((value, index, arr) => {
                                    return (
                                      <>
                                        {value}
                                        {arr.length - 1 === index ? null : (
                                          <span
                                            className={`font-medium text-[#222] underline`}
                                          >
                                            {record.vocabulary}
                                          </span>
                                        )}
                                      </>
                                    )
                                  })}
                              </div>
                            )
                          },
                        },
                        {
                          dataIndex: 'Latest Practice Time',
                          title: 'Latest Practice Time',
                          align: 'center',
                          width: '120px',
                          sorter: (a, b, sortOrder) => {
                            return (a.lastPracticeTime ?? '') >
                              (b.lastPracticeTime ?? '')
                              ? 1
                              : -1
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            try {
                              return format(
                                parse(
                                  record.lastPracticeTime || '',
                                  formatDate,
                                  new Date(),
                                ),
                                'yyyy-MM-dd',
                              )
                            } catch (err: any) {
                              return PLACEHOLDER
                            }
                          },
                        },
                      ]}
                    />
                    {audio}
                  </Card>
                </div>
                <div className={styles.panel}>
                  <Card title={`Script Performance`}>
                    <Table<ScriptProgress>
                      className={styles.scriptTable}
                      rowKey={'id'}
                      tableLayout="fixed"
                      // dataSource={dataGetProgressReportStudent?.scriptProgresses}
                      dataSource={listScript}
                      pagination={{
                        align: 'center',
                        current: paginationScript.current,
                        pageSize: paginationScript.pageSize,
                        pageSizeOptions: paginationScript.pageSizes,
                        total: paginationScript.total,
                        showTotal: (total, range) =>
                          `${range[0]}-${range[1]} of ${total}`,
                        onChange: handlePaginationScriptChange,
                        hideOnSinglePage: true,
                      }}
                      columns={[
                        {
                          dataIndex: 'Script',
                          title: 'Script',
                          align: 'center',
                          width: '20%',
                          filters: listScript.map((item) => ({
                            text: item.scriptName,
                            value: item.id || item.scriptName,
                          })),
                          filterSearch: true,
                          onFilter: (value, record) =>
                            record.scriptName
                              ?.toLowerCase()
                              ?.includes(
                                (value as string)?.toLowerCase() || '',
                              ),
                          sorter: (a, b, sortOrder) => {
                            return (a.scriptName ?? '').localeCompare(
                              b.scriptName ?? '',
                            )
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            return record?.scriptName || PLACEHOLDER
                          },
                        },
                        {
                          dataIndex: 'Practice Attempts',
                          title: 'Practice Attempts',
                          align: 'center',
                          width: '20%',
                          sorter: (a, b, sortOrder) => {
                            return (a.attempts ?? 0) - (b.attempts ?? 0)
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            if (
                              'number' !== typeof record.attempts ||
                              Number.isNaN(record.attempts)
                            ) {
                              return PLACEHOLDER
                            } else {
                              return record?.attempts
                            }
                          },
                        },
                        {
                          dataIndex: 'Lowest Score',
                          title: 'Lowest Score',
                          align: 'center',
                          width: '20%',
                          sorter: (a, b, sortOrder) => {
                            return (a.lowestScore ?? 0) - (b.lowestScore ?? 0)
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            if (
                              'number' !== typeof record.lowestScore ||
                              Number.isNaN(record.lowestScore)
                            ) {
                              return PLACEHOLDER
                            } else {
                              return <ScoreBadge score={record?.lowestScore} />
                            }
                          },
                        },
                        {
                          dataIndex: 'Highest Score',
                          title: 'Highest Score',
                          align: 'center',
                          width: '20%',
                          sorter: (a, b, sortOrder) => {
                            return (a.highestScore ?? 0) - (b.highestScore ?? 0)
                          },
                          sortDirections: ['ascend', 'descend', 'ascend'],
                          render(value, record, index) {
                            if (
                              'number' !== typeof record.highestScore ||
                              Number.isNaN(record.highestScore)
                            ) {
                              return PLACEHOLDER
                            } else {
                              return <ScoreBadge score={record?.highestScore} />
                            }
                          },
                        },
                        {
                          dataIndex: 'Trends',
                          title: 'Trends',
                          fixed: 'right',
                          align: 'center',
                          width: '20%',
                          render(value, record, index) {
                            return (
                              <Button
                                className={`p-0 underline`}
                                type="link"
                                onClick={() => handleViewScriptTrend(record)}
                              >{`View`}</Button>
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
          <div className={`p-6 bg-white rounded-[10px]`}>
            <div className={`flex flex-col gap-2`}>
              <Typography.Title
                level={5}
              >{`Additional Insights`}</Typography.Title>
              <Table
                tableLayout="fixed"
                columns={[
                  {
                    key: 'field',
                    title: null,
                    align: 'right',
                    width: 250,
                    render(value, record, index) {
                      return [
                        'Most Practice Word',
                        'Most Practiced Script',
                        // 'Most clicked Word for AI Listening',
                        // 'Most Clicked Script for AI Listening',
                      ][index]
                    },
                  },
                  {
                    key: 'value',
                    title: null,
                    align: 'left',
                    render(value, record, index) {
                      return [
                        mostPracticedWord?.vocabulary || PLACEHOLDER,
                        dataGetProgressReportStudent?.mostPracticeScript
                          ?.scriptContext || PLACEHOLDER,
                        // '', ''
                      ][index]
                    },
                  },
                  {
                    key: 'Practice Attempts',
                    title: `Practice Attempts`,
                    align: 'center',
                    width: 200,
                    render(value, record, index) {
                      return [
                        `${mostPracticedWord?.attempts || PLACEHOLDER} attempts`,
                        `${dataGetProgressReportStudent?.mostPracticeScript?.attempts || PLACEHOLDER} attempts`,
                        // `${''} times`, `${''} times`
                      ][index]
                    },
                  },
                ]}
                dataSource={Array.from({ length: 2 })}
                pagination={false}
                bordered
              />
            </div>
          </div>
        </div>
        <LoadingOverlay
          isLoading={isLoadingGetProgressReportStudent || isLoadingLoginStudent}
        />
        <LessonDetailDialog
          open={isOpenLessonDetailDialog}
          onClose={handleViewLessonDetailDialogClose}
          dataObj={viewingLesson}
        />
        <LessonTrendDialog
          open={isOpenLessonTrendDialog}
          onClose={handleViewLessonTrendDialogClose}
          student={dataGetProgressReportStudent}
          dataObj={viewingLesson}
        />
        <ScriptTrendDialog
          open={isOpenScriptTrendDialog}
          onClose={handleViewScriptTrendDialogClose}
          student={dataGetProgressReportStudent}
          dataObj={viewingScript}
        />
        <LessonFeedbackDialog
          open={isOpenLessonFeedbackDialog}
          onClose={handleViewLessonFeedbackDialogClose}
          dataObj={viewingLesson}
        />
      </div>
    </PageLayout>
  )
}

export default StudentProgressDetailPage
