import React, { useCallback, useEffect, useMemo, useState } from 'react'
import styles from './index.module.scss'
import classNames from 'classnames'
import SectionBackboard from '../SectionBackboard'
import {
  ArrowUpOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  LineChartOutlined,
  PieChartOutlined,
  ReadOutlined,
  TableOutlined,
} from '@ant-design/icons'
import { Divider, Empty, Flex, Form, message, Select, Skeleton } from 'antd'
import { optionsTimeRange, tabsDefn } from '../../constants'
import { easeQuadInOut } from 'd3-ease'
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'
import ScoreLegends from '../ScoreLegends'
import { getScoreColor } from '~/constant/speakExercise'
import VoicePlayback from '../VoicePlayback'
import useBreakpoints from '~/hooks/useBreakpoints'
import {
  ApiRequestGetUserReportCourse,
  useCallGetUserReportCourse,
} from '~/api/call/studentPlatform/callDashboardApi'
import { useDispatch, useSelector } from 'react-redux'
import { progressReportActions, selectProgressReport } from '../../slice'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { useLatest } from 'react-use'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { format, parse } from 'date-fns'
import Image from 'next/image'
import imgMascotMain from '~/assets/images/dashboard/dashboard_mascot_amazing.png'
import { useRouter } from 'next/router'
import AnimatedProgressProvider from '~/components/AnimatedProgressProvider'
import {
  getMascotByLevel,
  getMascotByScore,
} from '~/pageComponents/assessment/utils'

const placeholder = '-'

export interface ReportCoursesProps {}

const ReportCourses = (props: ReportCoursesProps) => {
  const {} = props

  const router = useRouter()
  const dispatch = useDispatch()

  const breakpoints = useBreakpoints()

  const [form] = Form.useForm()

  const { call: callGetUserReport, isLoading: isLoadingGetUserReport } =
    useCallGetUserReportCourse()
  useEffect(() => {
    dispatch(
      progressReportActions.setState({
        isLoadingReportCourse: isLoadingGetUserReport,
      }),
    )
  }, [dispatch, isLoadingGetUserReport])

  const [isRestoreSearchParamsDone, setIsRestoreSearchParamsDone] =
    useState(false)

  const { userInfo, isLoadAppDataDone } = useSelector(selectAppStudentPlatform)
  const {
    dataReportCourse,
    reportCourseFiltering,
    reloadReportCourse,
    isLoadingReportCourse,
  } = useSelector(selectProgressReport)
  const latestReportCourseFiltering = useLatest(reportCourseFiltering)

  const coursesCompleted = dataReportCourse?.courseComp ?? 0
  const coursesCompletedLastPeriod = dataReportCourse?.courseCompLastPeriod ?? 0
  const coursesCompletedChange =
    (coursesCompleted - coursesCompletedLastPeriod) / coursesCompletedLastPeriod
  const coursesCompletedChangeFormatted = !coursesCompletedLastPeriod
    ? coursesCompleted
    : `${(coursesCompletedChange * 100).toFixed(1)}%`

  const lessonsCompleted = dataReportCourse?.lessonComp ?? 0
  const lessonsCompletedLastPeriod = dataReportCourse?.lessonCompLastPeriod ?? 0
  const lessonsCompletedChange =
    (lessonsCompleted - lessonsCompletedLastPeriod) / lessonsCompletedLastPeriod
  const lessonsCompletedChangeFormatted = !lessonsCompletedLastPeriod
    ? lessonsCompleted
    : `${(lessonsCompletedChange * 100).toFixed(1)}%`

  const timeSpentSeconds = dataReportCourse?.timeSpent ?? 0
  const timeSpentMinutes = timeSpentSeconds / 60
  const timeSpentMinutesFormatted =
    timeSpentMinutes > 0 && timeSpentMinutes < 1
      ? `< 1`
      : Math.round(timeSpentMinutes)
  const timeSpentSecondsLastPeriod = dataReportCourse?.timeSpentLastPeriod ?? 0
  const timeSpentMinutesLastPeriod = timeSpentSecondsLastPeriod / 60
  const timeSpentMinutesChange =
    (timeSpentMinutes - timeSpentMinutesLastPeriod) / timeSpentMinutesLastPeriod
  const timeSpentMinutesChangeFormatted = !timeSpentSecondsLastPeriod
    ? timeSpentMinutesFormatted
    : `${(timeSpentMinutesChange * 100).toFixed(1)}%`

  const wordsToImprove = dataReportCourse?.words2Improve || 0
  const wordsToImproveLastPeriod =
    dataReportCourse?.words2ImproveLastPeriod ?? 0
  const wordsToImproveChange =
    (wordsToImprove - wordsToImproveLastPeriod) / wordsToImproveLastPeriod
  const wordsToImproveChangeFormatted = !wordsToImproveLastPeriod
    ? wordsToImprove
    : `${(wordsToImproveChange * 100).toFixed(1)}%`

  const scoreOverall = dataReportCourse?.score ?? 0
  const scoreFluency = dataReportCourse?.fluency ?? 0
  const scoreAccuracy = dataReportCourse?.accuracy ?? 0
  const scoreCompleteness = dataReportCourse?.completeness ?? 0
  const scoreIntonation = dataReportCourse?.intonation ?? 0

  const mascot = useMemo(() => {
    return getMascotByLevel(
      [
        coursesCompletedChange,
        lessonsCompletedChange,
        timeSpentMinutesChange,
        wordsToImproveChange,
      ].filter((v) => !!v).length ?? 0,
    )
  }, [
    coursesCompletedChange,
    lessonsCompletedChange,
    timeSpentMinutesChange,
    wordsToImproveChange,
  ])

  const lastPracticeTime = dataReportCourse?.lastPracticeTime ?? ''
  const lastPracticeTimeFormatted = useMemo(() => {
    try {
      const date = parse(
        lastPracticeTime || '',
        `yyyy-MM-dd'T'HH:mm:ss`,
        new Date(),
      )
      return format(date, 'yyyy-MM-dd HH:mm')
    } catch (err: any) {}
    return null
  }, [lastPracticeTime])

  const fetchReport = useCallback(async () => {
    const msgKey = Date.now().toString()
    try {
      // const reportCourseFiltering = latestReportCourseFiltering.current
      const { timeRange } = reportCourseFiltering
      if (!userInfo?.id || !timeRange) {
        return
      }

      const optionTimeRange = optionsTimeRange.find(
        ({ value }) => value === timeRange.value,
      )
      const searchParams = {
        timeRange: optionTimeRange?.value,
      }
      router.replace(
        {
          pathname: router.pathname ?? '',
          query: {
            ...router.query,
            tab: tabsDefn.Courses.key,
            ...searchParams,
          },
        },
        undefined,
        { shallow: true },
      )

      const reqData: ApiRequestGetUserReportCourse = {
        userId: userInfo?.id,
        startDate: timeRange.data.startDate,
        // endDate: null,
      }
      const result = await callGetUserReport(reqData)
      console.log(`callGetUserReport`, reqData, result)
      const { data, statusCode, error } = result ?? {}
      if (200 !== statusCode || !data) {
        throw new Error(error?.message)
      }
      dispatch(
        progressReportActions.setState({
          dataReportCourse: data,
        }),
      )
    } catch (err: any) {
      console.log('fetchReport err', err)
      message.error({
        content: err?.message || `Request failed`,
        key: msgKey,
      })
    }
  }, [callGetUserReport, dispatch, reportCourseFiltering, router, userInfo?.id])

  const handleFormChange = () => {
    const formValues = form.getFieldsValue()
    const timeRange = optionsTimeRange.find(
      ({ value }) => formValues.timeRange === value,
    )
    dispatch(
      progressReportActions.setState({
        reportCourseFiltering: {
          ...formValues,
          timeRange,
        },
        // reloadReportCourse: true,
      }),
    )
  }

  useEffect(() => {
    if (!router.isReady) {
      return
    }
    if (isRestoreSearchParamsDone) {
      return
    }
    const { timeRange } = router.query
    const formValues: any = {}
    const optionTimeRange = optionsTimeRange.find(
      ({ value }) => value === timeRange,
    )
    if (optionTimeRange) {
      formValues.timeRange = optionTimeRange
    }
    if (Object.keys(formValues).length > 0) {
      dispatch(
        progressReportActions.setState({
          reportCourseFiltering: {
            ...latestReportCourseFiltering.current,
            ...formValues,
          },
        }),
      )
    }
    setIsRestoreSearchParamsDone(true)
  }, [
    dispatch,
    isRestoreSearchParamsDone,
    router.isReady,
    latestReportCourseFiltering,
    router.query,
  ])

  useEffect(() => {
    if (!isRestoreSearchParamsDone) {
      return
    }
    form.setFieldsValue({
      ...reportCourseFiltering,
      timeRange: reportCourseFiltering.timeRange?.value,
    })
    dispatch(progressReportActions.setState({ reloadReportCourse: true }))
  }, [dispatch, form, isRestoreSearchParamsDone, reportCourseFiltering])

  useEffect(() => {
    if (!isLoadAppDataDone) {
      return
    }
    if (!isRestoreSearchParamsDone) {
      return
    }
    if (isLoadingGetUserReport) {
      return
    }
    // const { timeRange } = reportCourseFiltering
    // if (!userInfo?.id || !timeRange) {
    //   return
    // }
    if (!reloadReportCourse) {
      return
    }
    fetchReport()
    dispatch(progressReportActions.setState({ reloadReportCourse: false }))
  }, [
    dispatch,
    fetchReport,
    isLoadAppDataDone,
    isLoadingGetUserReport,
    isRestoreSearchParamsDone,
    // reportCourseFiltering,
    reloadReportCourse,
    // userInfo?.id,
  ])

  useEffect(() => {
    return () => {
      dispatch(progressReportActions.clearReportCourseState())
    }
  }, [dispatch])

  return (
    <SectionBackboard shadow={false}>
      <LoadingOverlay isLoading={!!dataReportCourse && isLoadingReportCourse} />
      <div className={styles.root}>
        <div className={styles.layout}>
          <div className={styles.heading}>
            <div className={`flex items-center flex-wrap gap-4`}>
              <div className={`flex-auto`}>
                <div className={`flex items-center gap-3`}>
                  <CalendarOutlined
                    style={{ fontSize: 20, color: '#26A347' }}
                  />
                  <div>
                    <span className={``}>{`Last Practiced Time: `}</span>
                    <span className={`font-medium text-[#262626]`}>
                      {lastPracticeTimeFormatted || placeholder}
                    </span>
                  </div>
                </div>
              </div>
              <div className={styles.searchForm}>
                <Form layout="inline" colon form={form}>
                  <Form.Item name="timeRange" label="Select Time Range" noStyle>
                    <Select
                      style={{ minWidth: 180 }}
                      options={optionsTimeRange}
                      placeholder="Please select"
                      onChange={handleFormChange}
                    />
                  </Form.Item>
                </Form>
              </div>
            </div>
          </div>
          <div className={styles.main}>
            {!dataReportCourse && isLoadingReportCourse ? (
              <Skeleton active />
            ) : lastPracticeTime ? (
              <div className={styles.mainLayout}>
                <div className={classNames(styles.statBoard, styles.colorful)}>
                  <div className={styles.layout}>
                    <div className={styles.heading}>
                      <div
                        className={styles.title}
                      >{`Comprehensive Skills`}</div>
                    </div>
                    <div className={styles.main}>
                      <div className={styles.mainMascot}>
                        {mascot?.img && (
                          <Image width={120} src={mascot?.img} alt="" />
                        )}
                      </div>
                      <div className={styles.mainContent}>
                        <div className={styles.skills}>
                          <div className={styles.item}>
                            <div className={styles.layout}>
                              <div className={styles.heading}>
                                <div className={styles.iconWrapper}>
                                  <ReadOutlined />
                                </div>
                              </div>
                              <div className={styles.main}>
                                <div
                                  className={styles.label}
                                >{`Courses Completed`}</div>
                                <div className={styles.value}>
                                  {coursesCompleted}
                                </div>
                              </div>
                              <div
                                className={classNames(
                                  styles.changeIndicator,
                                  Number.isNaN(coursesCompletedChange)
                                    ? ''
                                    : coursesCompletedChange > 0
                                      ? styles.positive
                                      : coursesCompletedChange < 0
                                        ? styles.negative
                                        : '',
                                )}
                              >
                                <div className={styles.icon}>
                                  <ArrowUpOutlined />
                                </div>
                                <div className={styles.value}>
                                  {coursesCompletedChangeFormatted}
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className={styles.item}>
                            <div className={styles.layout}>
                              <div className={styles.heading}>
                                <div className={styles.iconWrapper}>
                                  <TableOutlined />
                                </div>
                              </div>
                              <div className={styles.main}>
                                <div
                                  className={styles.label}
                                >{`Lessons Completed`}</div>
                                <div className={styles.value}>
                                  {lessonsCompleted}
                                </div>
                              </div>
                              <div
                                className={classNames(
                                  styles.changeIndicator,
                                  Number.isNaN(lessonsCompletedChange)
                                    ? ''
                                    : lessonsCompletedChange > 0
                                      ? styles.positive
                                      : lessonsCompletedChange < 0
                                        ? styles.negative
                                        : '',
                                )}
                              >
                                <div className={styles.icon}>
                                  <ArrowUpOutlined />
                                </div>
                                <div className={styles.value}>
                                  {lessonsCompletedChangeFormatted}
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className={styles.item}>
                            <div className={styles.layout}>
                              <div className={styles.heading}>
                                <div className={styles.iconWrapper}>
                                  <ClockCircleOutlined />
                                </div>
                              </div>
                              <div className={styles.main}>
                                <div
                                  className={styles.label}
                                >{`Time Spent (minutes)`}</div>
                                <div className={styles.value}>
                                  {timeSpentMinutesFormatted}
                                </div>
                              </div>
                              <div
                                className={classNames(
                                  styles.changeIndicator,
                                  Number.isNaN(timeSpentMinutesChange)
                                    ? ''
                                    : timeSpentMinutesChange > 0
                                      ? styles.positive
                                      : timeSpentMinutesChange < 0
                                        ? styles.negative
                                        : '',
                                )}
                              >
                                <div className={styles.icon}>
                                  <ArrowUpOutlined />
                                </div>
                                <div className={styles.value}>
                                  {timeSpentMinutesChangeFormatted}
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className={styles.item}>
                            <div className={styles.layout}>
                              <div className={styles.heading}>
                                <div className={styles.iconWrapper}>
                                  <LineChartOutlined />
                                </div>
                              </div>
                              <div className={styles.main}>
                                <div
                                  className={styles.label}
                                >{`Words to Improve`}</div>
                                <div className={styles.value}>
                                  {wordsToImprove}
                                </div>
                              </div>
                              <div
                                className={classNames(
                                  styles.changeIndicator,
                                  Number.isNaN(wordsToImproveChange)
                                    ? ''
                                    : wordsToImproveChange > 0
                                      ? styles.positive
                                      : wordsToImproveChange < 0
                                        ? styles.negative
                                        : '',
                                )}
                              >
                                <div className={styles.icon}>
                                  <ArrowUpOutlined />
                                </div>
                                <div className={styles.value}>
                                  {wordsToImproveChangeFormatted}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className={classNames(styles.statBoard)}>
                  <div className={styles.layout}>
                    <div className={styles.heading}>
                      <div className={styles.title}>{`My Performance`}</div>
                    </div>
                    <div className={styles.main}>
                      <div className={styles.performance}>
                        <div className={styles.main}>
                          <div className={styles.chart}>
                            <div className={styles.progressWrapper}>
                              <AnimatedProgressProvider
                                valueStart={0}
                                valueEnd={scoreOverall ?? 0}
                                // valueEnd={92}
                                duration={1.4}
                                easingFunction={easeQuadInOut}
                                repeat={false}
                              >
                                {(value) => {
                                  const roundedValue = Math.round(value)
                                  return (
                                    <CircularProgressbar
                                      value={value}
                                      strokeWidth={12}
                                      /* This is important to include, because if you're fully managing the
            animation yourself, you'll want to disable the CSS animation. */
                                      styles={buildStyles({
                                        pathTransition: 'none',
                                        strokeLinecap: 'round',
                                        pathColor: '#31d05b',
                                        // pathColor: scoreColor,
                                        trailColor: '#f0f0f0',
                                      })}
                                    />
                                  )
                                }}
                              </AnimatedProgressProvider>
                              <Flex
                                className={styles.overallScoreWrapper}
                                vertical={true}
                                align="center"
                                gap={breakpoints.isMobile ? 6 : 12}
                              >
                                <div
                                  className={styles.overallScoreValue}
                                  // style={{ color: scoreColor }}
                                  style={{ color: '#31d05b' }}
                                >
                                  {scoreOverall}
                                  {/* {92} */}
                                </div>
                                <div className={styles.overallScoreText}>
                                  Score
                                </div>
                              </Flex>
                            </div>
                          </div>
                          <div className={styles.scores}>
                            <div
                              className={`flex flex-col gap-${
                                breakpoints.isMobile ? 3 : 6
                              }`}
                            >
                              <div
                                className={`flex justify-center gap-${
                                  breakpoints.isMobile ? 3 : 6
                                }`}
                              >
                                <div className={styles.item}>
                                  <div
                                    className={styles.label}
                                  >{`Fluency`}</div>
                                  <div
                                    className={classNames(styles.value)}
                                    style={{
                                      color: getScoreColor(scoreFluency),
                                    }}
                                  >
                                    {scoreFluency}
                                  </div>
                                </div>
                                <div className={styles.item}>
                                  <div
                                    className={styles.label}
                                  >{`Accuracy`}</div>
                                  <div
                                    className={classNames(styles.value)}
                                    style={{
                                      color: getScoreColor(scoreAccuracy),
                                    }}
                                  >
                                    {scoreAccuracy}
                                  </div>
                                </div>
                              </div>
                              <div
                                className={`flex justify-center gap-${
                                  breakpoints.isMobile ? 3 : 6
                                }`}
                              >
                                <div className={styles.item}>
                                  <div
                                    className={styles.label}
                                  >{`Completeness`}</div>
                                  <div
                                    className={classNames(styles.value)}
                                    style={{
                                      color: getScoreColor(scoreCompleteness),
                                    }}
                                  >
                                    {scoreCompleteness}
                                  </div>
                                </div>
                                <div className={styles.item}>
                                  <div
                                    className={styles.label}
                                  >{`Intonation`}</div>
                                  <div
                                    className={classNames(styles.value)}
                                    style={{
                                      color: getScoreColor(scoreIntonation),
                                    }}
                                  >
                                    {scoreIntonation}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className={styles.extra}>
                          <ScoreLegends />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className={classNames(styles.statBoard)}>
                  <div className={styles.layout}>
                    <div className={styles.heading}>
                      <div className={styles.title}>{`The Best Voice`}</div>
                    </div>
                    <div className={styles.main}>
                      <div className={styles.voices}>
                        {(dataReportCourse?.bestVoices?.length as number) >
                        0 ? (
                          dataReportCourse?.bestVoices
                            ?.slice(0, 3)
                            ?.map((v) => {
                              return (
                                <React.Fragment key={v.word}>
                                  <div className={styles.item}>
                                    <div className={styles.layout}>
                                      <div className={styles.heading}>
                                        <div className={styles.title}>
                                          {v.word || placeholder}
                                        </div>
                                      </div>
                                      <div className={styles.main}>
                                        <VoicePlayback
                                          score={v.score ?? 0}
                                          audioUrl={v.audioUrl}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </React.Fragment>
                              )
                            })
                        ) : (
                          <Empty />
                        )}
                        {/* <div className={styles.item}>
                        <div className={styles.layout}>
                          <div className={styles.heading}>
                            <div className={styles.title}>{`word 1`}</div>
                          </div>
                          <div className={styles.main}>
                            <VoicePlayback
                              score={96}
                              audioUrl={`https://github.com/mdn/webaudio-examples/raw/refs/heads/main/audio-basics/outfoxing.mp3`}
                            />
                          </div>
                        </div>
                      </div>
                      <div className={styles.item}>
                        <div className={styles.layout}>
                          <div className={styles.heading}>
                            <div className={styles.title}>{`word 2`}</div>
                          </div>
                          <div className={styles.main}>
                            <VoicePlayback
                              score={72}
                              audioUrl={`https://github.com/mdn/webaudio-examples/raw/refs/heads/main/audio-basics/outfoxing.mp3`}
                            />
                          </div>
                        </div>
                      </div>
                      <div className={styles.item}>
                        <div className={styles.layout}>
                          <div className={styles.heading}>
                            <div className={styles.title}>{`word 3`}</div>
                          </div>
                          <div className={styles.main}>
                            <VoicePlayback
                              score={61}
                              audioUrl={`https://github.com/mdn/webaudio-examples/raw/refs/heads/main/audio-basics/outfoxing.mp3`}
                            />
                          </div>
                        </div>
                      </div> */}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div>{`You haven't practiced yet`}</div>
            )}
          </div>
        </div>
      </div>
    </SectionBackboard>
  )
}

export default ReportCourses
