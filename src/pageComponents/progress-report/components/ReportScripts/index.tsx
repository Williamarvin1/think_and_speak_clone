import React, { useCallback, useEffect, useMemo, useState } from 'react'
import styles from './index.module.scss'
import classNames from 'classnames'
import { easeQuadInOut } from 'd3-ease'
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'
import { Divider, Empty, Flex, Form, message, Select, Skeleton } from 'antd'
import SectionBackboard from '../SectionBackboard'
import {
  ArrowUpOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  LineChartOutlined,
  PieChartOutlined,
  ReadOutlined,
  TableOutlined,
} from '@ant-design/icons'
import { optionsTimeRange, tabsDefn } from '../../constants'
import VoicePlayback from '../VoicePlayback'
import imgMascot from '~/assets/images/tommy-cool.png'
import Image from 'next/image'
import useBreakpoints from '~/hooks/useBreakpoints'
import { useDispatch, useSelector } from 'react-redux'
import { progressReportActions, selectProgressReport } from '../../slice'
import {
  ApiRequestGetUserReportCourse,
  useCallGetUserReportScript,
} from '~/api/call/studentPlatform/callDashboardApi'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { format, parse } from 'date-fns'
import imgMascotNew from '~/assets/images/dashboard/dashboard_mascot_excellent_work.jpg'
import imgMascotMain from '~/assets/images/dashboard/dashboard_mascot_amazing.png'
import { useRouter } from 'next/router'
import { useLatest } from 'react-use'
import AnimatedProgressProvider from '~/components/AnimatedProgressProvider'
import {
  getMascotByLevel,
  getMascotByScore,
} from '~/pageComponents/assessment/utils'

const placeholder = '-'

export interface ReportScriptsProps {}

const ReportScripts = (props: ReportScriptsProps) => {
  const {} = props

  const router = useRouter()
  const dispatch = useDispatch()

  const breakpoints = useBreakpoints()

  const [form] = Form.useForm()

  const { call: callGetUserReport, isLoading: isLoadingGetUserReport } =
    useCallGetUserReportScript()
  useEffect(() => {
    dispatch(
      progressReportActions.setState({
        isLoadingReportScript: isLoadingGetUserReport,
      }),
    )
  }, [dispatch, isLoadingGetUserReport])

  const [isRestoreSearchParamsDone, setIsRestoreSearchParamsDone] =
    useState(false)

  const { userInfo, isLoadAppDataDone } = useSelector(selectAppStudentPlatform)
  const {
    dataReportScript,
    reportScriptFiltering,
    reloadReportScript,
    isLoadingReportScript,
  } = useSelector(selectProgressReport)
  const latestReportScriptFiltering = useLatest(reportScriptFiltering)

  const scriptsCompleted = dataReportScript?.scriptCompleted ?? 0
  const scriptsCompletedLastPeriod = dataReportScript?.scriptCompLastPeriod ?? 0
  const scriptsCompletedChange =
    (scriptsCompleted - scriptsCompletedLastPeriod) / scriptsCompletedLastPeriod
  const scriptsCompletedChangeFormatted = !scriptsCompletedLastPeriod
    ? scriptsCompleted
    : `${(scriptsCompletedChange * 100).toFixed(1)}%`

  // const lessonsCompleted = dataReportScript?.lessonCompleted ?? 0

  const timeSpentSeconds = dataReportScript?.timeSpent ?? 0
  const timeSpentMinutes = timeSpentSeconds / 60
  const timeSpentMinutesFormatted =
    timeSpentMinutes > 0 && timeSpentMinutes < 1
      ? `< 1`
      : Math.round(timeSpentMinutes)
  const timeSpentSecondsLastPeriod = dataReportScript?.timeSpentLastPeriod ?? 0
  const timeSpentMinutesLastPeriod = timeSpentSecondsLastPeriod / 60
  const timeSpentMinutesChange =
    (timeSpentMinutes - timeSpentMinutesLastPeriod) / timeSpentMinutesLastPeriod
  const timeSpentMinutesChangeFormatted = !timeSpentSecondsLastPeriod
    ? timeSpentMinutesFormatted
    : `${(timeSpentMinutesChange * 100).toFixed(1)}%`

  const practiceTimes = dataReportScript?.practiceTimes ?? 0
  const practiceTimesLastPeriod = dataReportScript?.practiceTimesLastPeriod ?? 0
  const practiceTimesChange =
    (practiceTimes - practiceTimesLastPeriod) / practiceTimesLastPeriod
  const practiceTimesChangeFormatted = !practiceTimesLastPeriod
    ? practiceTimes
    : `${(practiceTimesChange * 100).toFixed(1)}%`

  const scoreOverall = dataReportScript?.score ?? 0

  const scriptItemBest = dataReportScript?.bestVoices?.[0]
  const scriptItemFavorite = dataReportScript?.bestVoices?.[1]
  const scriptItemMostImproved = dataReportScript?.bestVoices?.[2]

  const mascot = useMemo(() => {
    const level =
      [
        scriptsCompletedChange,
        timeSpentMinutesChange,
        practiceTimesChange,
      ].filter((v) => !!v).length ?? 0
    return getMascotByLevel(level > 0 ? level + 1 : 0)
  }, [scriptsCompletedChange, timeSpentMinutesChange, practiceTimesChange])

  const mascotPerformance = useMemo(() => {
    return getMascotByScore(scoreOverall)
  }, [scoreOverall])

  const lastPracticeTime = dataReportScript?.lastPracticeTime ?? ''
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
      const { timeRange } = reportScriptFiltering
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
            tab: tabsDefn.Scripts.key,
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
          dataReportScript: data,
        }),
      )
    } catch (err: any) {
      console.log('fetchReport err', err)
      message.error({
        content: err?.message || `Request failed`,
        key: msgKey,
      })
    }
  }, [callGetUserReport, dispatch, reportScriptFiltering, router, userInfo?.id])

  const handleFormChange = () => {
    const formValues = form.getFieldsValue()
    const timeRange = optionsTimeRange.find(
      ({ value }) => formValues.timeRange === value,
    )
    dispatch(
      progressReportActions.setState({
        reportScriptFiltering: {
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
          reportScriptFiltering: {
            ...latestReportScriptFiltering.current,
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
    latestReportScriptFiltering,
    router.query,
  ])

  useEffect(() => {
    if (!isRestoreSearchParamsDone) {
      return
    }
    form.setFieldsValue({
      ...reportScriptFiltering,
      timeRange: reportScriptFiltering.timeRange?.value,
    })
    dispatch(progressReportActions.setState({ reloadReportScript: true }))
  }, [dispatch, form, isRestoreSearchParamsDone, reportScriptFiltering])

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
    // const { timeRange } = reportScriptFiltering
    // if (!userInfo?.id || !timeRange) {
    //   return
    // }
    if (!reloadReportScript) {
      return
    }
    fetchReport()
    dispatch(progressReportActions.setState({ reloadReportScript: false }))
  }, [
    dispatch,
    fetchReport,
    isLoadAppDataDone,
    isLoadingGetUserReport,
    isRestoreSearchParamsDone,
    // reportScriptFiltering,
    reloadReportScript,
    // userInfo?.id,
  ])

  useEffect(() => {
    return () => {
      dispatch(progressReportActions.clearReportScriptState())
    }
  }, [dispatch])

  return (
    <SectionBackboard shadow={false}>
      <LoadingOverlay isLoading={!!dataReportScript && isLoadingReportScript} />
      <div className={styles.root}>
        <div className={styles.layout}>
          <div className={styles.heading}>
            <div className={`flex items-center flex-wrap gap-4`}>
              <div className={`flex-auto`}>
                <div className={`flex items-center gap-3`}>
                  <CalendarOutlined
                    style={{ fontSize: 20, color: '#3695E5' }}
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
            {!dataReportScript && isLoadingReportScript ? (
              <Skeleton active />
            ) : lastPracticeTime ? (
              <div className={styles.mainLayout}>
                <div className={classNames(styles.statBoard, styles.colorful)}>
                  <div className={styles.layout}>
                    <div className={styles.heading}>
                      <div className={styles.title}>{`My Progress`}</div>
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
                                >{`Scripts Completed`}</div>
                                <div className={styles.value}>
                                  {scriptsCompleted}
                                </div>
                              </div>
                              <div
                                className={classNames(
                                  styles.changeIndicator,
                                  Number.isNaN(scriptsCompletedChange)
                                    ? ''
                                    : scriptsCompletedChange > 0
                                      ? styles.positive
                                      : scriptsCompletedChange < 0
                                        ? styles.negative
                                        : '',
                                )}
                              >
                                <div className={styles.icon}>
                                  <ArrowUpOutlined />
                                </div>
                                <div className={styles.value}>
                                  {scriptsCompletedChangeFormatted}
                                </div>
                              </div>
                            </div>
                          </div>
                          {/* <Divider
                        type={breakpoints.isMobile ? 'horizontal' : 'vertical'}
                      />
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
                            <div className={styles.value}>{`3`}</div>
                          </div>
                        </div>
                      </div> */}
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
                                >{`Practice Times`}</div>
                                <div className={styles.value}>
                                  {practiceTimes}
                                </div>
                              </div>
                              <div
                                className={classNames(
                                  styles.changeIndicator,
                                  Number.isNaN(practiceTimesChange)
                                    ? ''
                                    : practiceTimesChange > 0
                                      ? styles.positive
                                      : practiceTimesChange < 0
                                        ? styles.negative
                                        : '',
                                )}
                              >
                                <div className={styles.icon}>
                                  <ArrowUpOutlined />
                                </div>
                                <div className={styles.value}>
                                  {practiceTimesChangeFormatted}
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
                                        pathColor: '#3695E5',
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
                                gap={12}
                              >
                                <div
                                  className={styles.overallScoreValue}
                                  // style={{ color: scoreColor }}
                                  style={{ color: '#3695E5' }}
                                >
                                  {scoreOverall}
                                  {/* {92} */}
                                </div>
                                <div className={styles.overallScoreText}>
                                  Score
                                </div>
                              </Flex>
                            </div>
                            <div className={styles.mascot}>
                              {mascotPerformance?.img && (
                                <Image
                                  width={160}
                                  src={mascotPerformance.img}
                                  alt=""
                                />
                              )}
                            </div>
                          </div>
                          <div className={styles.scripts}>
                            {scriptItemBest && (
                              <div className={styles.item}>
                                <div className={styles.layout}>
                                  <div className={styles.heading}>
                                    <div className={styles.label}>
                                      {`The Best Speech`}
                                      {/* <div className={styles.image}>
                                        <Image src={imgMascot} alt="" />
                                      </div> */}
                                    </div>
                                  </div>
                                  <div className={styles.main}>
                                    <div className={styles.content}>
                                      <div className={styles.layout}>
                                        <div className={styles.heading}>
                                          <div
                                            className={`flex items-center gap-2`}
                                          >
                                            <FileTextOutlined
                                              className={`text-[20px] text-[#3695E5]`}
                                            />
                                            <div className={styles.text}>
                                              {scriptItemBest.word}
                                            </div>
                                          </div>
                                        </div>
                                        <div className={styles.main}>
                                          <VoicePlayback
                                            score={scriptItemBest.score || 0}
                                            audioUrl={scriptItemBest.audioUrl}
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                            {scriptItemFavorite && (
                              <div className={styles.item}>
                                <div className={styles.layout}>
                                  <div className={styles.heading}>
                                    <div className={styles.label}>
                                      {`The Favorite Script`}
                                      {/* <div className={styles.image}>
                                        <Image src={imgMascot} alt="" />
                                      </div> */}
                                    </div>
                                  </div>
                                  <div className={styles.main}>
                                    <div className={styles.content}>
                                      <div className={styles.layout}>
                                        <div className={styles.heading}>
                                          <div
                                            className={`flex items-center gap-2`}
                                          >
                                            <FileTextOutlined
                                              className={`text-[20px] text-[#3695E5]`}
                                            />
                                            <div className={styles.text}>
                                              {scriptItemFavorite.word}
                                            </div>
                                          </div>
                                        </div>
                                        <div className={styles.main}>
                                          <VoicePlayback
                                            score={
                                              scriptItemFavorite.score || 0
                                            }
                                            audioUrl={
                                              scriptItemFavorite.audioUrl
                                            }
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                            {scriptItemMostImproved && (
                              <div className={styles.item}>
                                <div className={styles.layout}>
                                  <div className={styles.heading}>
                                    <div className={styles.label}>
                                      {`The Most Improved`}
                                      {/* <div className={styles.image}>
                                        <Image src={imgMascot} alt="" />
                                      </div> */}
                                    </div>
                                  </div>
                                  <div className={styles.main}>
                                    <div className={styles.content}>
                                      <div className={styles.layout}>
                                        <div className={styles.heading}>
                                          <div
                                            className={`flex items-center gap-2`}
                                          >
                                            <FileTextOutlined
                                              className={`text-[20px] text-[#3695E5]`}
                                            />
                                            <div className={styles.text}>
                                              {scriptItemMostImproved.word}
                                            </div>
                                          </div>
                                        </div>
                                        <div className={styles.main}>
                                          <VoicePlayback
                                            score={
                                              scriptItemMostImproved.score || 0
                                            }
                                            audioUrl={
                                              scriptItemMostImproved.audioUrl
                                            }
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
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

export default ReportScripts
