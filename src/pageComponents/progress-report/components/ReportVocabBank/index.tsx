import React, { useCallback, useEffect, useMemo, useState } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import classNames from 'classnames'
import 'react-circular-progressbar/dist/styles.css'
import {
  Divider,
  Empty,
  Flex,
  Form,
  message,
  Progress,
  Select,
  Skeleton,
  Steps,
} from 'antd'
import SectionBackboard from '../SectionBackboard'
import {
  ArrowUpOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  LineChartOutlined,
  PieChartOutlined,
  ReadOutlined,
  TableOutlined,
} from '@ant-design/icons'
import { optionsTimeRange, tabsDefn } from '../../constants'
import VoicePlayback from '../VoicePlayback'
import Image from 'next/image'
import useBreakpoints from '~/hooks/useBreakpoints'
import { useDispatch, useSelector } from 'react-redux'
import { progressReportActions, selectProgressReport } from '../../slice'
import {
  ApiRequestGetUserReportVocabBank,
  useCallGetUserReportVocabBank,
} from '~/api/call/studentPlatform/callDashboardApi'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { useLatest } from 'react-use'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { format, parse } from 'date-fns'
import ReactECharts from 'echarts-for-react'
import imgMascotMain from '~/assets/images/dashboard/dashboard_mascot_amazing.png'
import imgCompanies from '~/assets/images/plan-usage-cover.png'
import { useRouter } from 'next/router'
import { RoutePatterns } from '~/pageComponents/vocab-bank/constant'
import AISummary from '~/pageComponents/chat/AISummary'
import {
  getMascotByLevel,
  getMascotByScore,
} from '~/pageComponents/assessment/utils'
import { Image as AntdImage } from 'antd'

const placeholder = '-'

export interface ReportVocabBankProps {}

const ReportVocabBank = (props: ReportVocabBankProps) => {
  const {} = props

  const router = useRouter()
  const dispatch = useDispatch()

  const breakpoints = useBreakpoints()

  const [form] = Form.useForm()

  const { call: callGetUserReport, isLoading: isLoadingGetUserReport } =
    useCallGetUserReportVocabBank()
  useEffect(() => {
    dispatch(
      progressReportActions.setState({
        isLoadingReportVocabBank: isLoadingGetUserReport,
      }),
    )
  }, [dispatch, isLoadingGetUserReport])

  const [isRestoreSearchParamsDone, setIsRestoreSearchParamsDone] =
    useState(false)

  const { userInfo, isLoadAppDataDone } = useSelector(selectAppStudentPlatform)
  const {
    dataReportVocabBank,
    reportVocabBankFiltering,
    reloadReportVocabBank,
    isLoadingReportVocabBank,
  } = useSelector(selectProgressReport)
  const latestReportVocabBankFiltering = useLatest(reportVocabBankFiltering)

  const lastPracticeTime = dataReportVocabBank?.lastPracticeTime ?? ''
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

  const skillWordsCompleted = dataReportVocabBank?.wordListCompleted ?? 0
  const skillWordsCompletedLastPeriod = dataReportVocabBank?.wordListChange ?? 0
  const skillWordsCompletedChange =
    (skillWordsCompleted - skillWordsCompletedLastPeriod) /
    skillWordsCompletedLastPeriod
  const skillWordsCompletedChangeFormatted = !skillWordsCompletedLastPeriod
    ? skillWordsCompleted
    : `${(skillWordsCompletedChange * 100).toFixed(1)}%`

  const skillWordsLearned = dataReportVocabBank?.wordsLearned ?? 0
  const skillWordsLearnedLastPeriod = dataReportVocabBank?.wordsLearnChange ?? 0
  const skillWordsLearnedChange =
    (skillWordsLearned - skillWordsLearnedLastPeriod) /
    skillWordsLearnedLastPeriod
  const skillWordsLearnedChangeFormatted = !skillWordsLearnedLastPeriod
    ? skillWordsLearned
    : `${(skillWordsLearnedChange * 100).toFixed(1)}%`

  const skillTimeSpentSeconds = dataReportVocabBank?.timeSpent ?? 0
  const skillTimeSpentSecondsLastPeriod =
    dataReportVocabBank?.timeSpentChange ?? 0
  const skillTimeSpentMinutes = skillTimeSpentSeconds / 60
  const skillTimeSpentMinutesFormatted =
    skillTimeSpentMinutes > 0 && skillTimeSpentMinutes < 1
      ? `< 1`
      : Math.round(skillTimeSpentMinutes)
  const skillTimeSpentMinutesLastPeriod = skillTimeSpentSecondsLastPeriod / 60
  const skillTimeSpentMinutesChange =
    (skillTimeSpentMinutes - skillTimeSpentMinutesLastPeriod) /
    skillTimeSpentMinutesLastPeriod
  const skillTimeSpentMinutesChangeFormatted = !skillTimeSpentSecondsLastPeriod
    ? skillTimeSpentMinutesFormatted
    : `${(skillTimeSpentMinutesChange * 100).toFixed(1)}%`

  const skillMastered = dataReportVocabBank?.mastered ?? 0
  const skillMasteredLastPeriod = dataReportVocabBank?.masteredChange ?? 0
  const skillMasteredChange =
    (skillMastered - skillMasteredLastPeriod) / skillMasteredLastPeriod
  const skillMasteredChangeFormatted = !skillMasteredLastPeriod
    ? skillMastered
    : `${(skillMasteredChange * 100).toFixed(1)}%`

  const mascot = useMemo(() => {
    return getMascotByLevel(
      [
        skillWordsCompletedChange,
        skillWordsLearnedChange,
        skillTimeSpentMinutesChange,
        skillMasteredChange,
      ].filter((v) => !!v).length ?? 0,
    )
  }, [
    skillWordsCompletedChange,
    skillWordsLearnedChange,
    skillTimeSpentMinutesChange,
    skillMasteredChange,
  ])

  const steps = useMemo(() => {
    const vocabTrainerCategories = (
      dataReportVocabBank?.vocabTrainerCategories ?? []
    )?.map((category) => {
      let categoryLastPracticeTime: Date | null = null
      let categoryId = category.id
      let categoryName = category.name
      let levelTotalAmount = category.levels?.length ?? 0
      let levelFinishedAmount = 0
      let categoryPracticedWordAmount = 0
      let isCategoryPracticed = false
      let isCategoryFinished = true
      let startPracticeLevelId = null
      let practicingLevelId = null
      const categoryImageUrl = category.imageUrl
      category?.levels
        ?.toSorted((a, b) => {
          if (a.id && b.id) {
            return a.id - b.id
          } else if (a.id) {
            return 1
          } else if (b.id) {
            return -1
          } else {
            return 0
          }
        })
        ?.forEach((level) => {
          let isLevelFinished = false
          let isLevelPracticed = false
          level?.rounds?.forEach((round) => {
            categoryPracticedWordAmount += round.wordPracticed ?? 0
            if (round.lastPracticeTime) {
              let roundLastPracticeTime: Date | null = null
              try {
                roundLastPracticeTime = parse(
                  round.lastPracticeTime || '',
                  `yyyy-MM-dd'T'HH:mm:ss`,
                  new Date(),
                )
              } catch (err: any) {}
              if (
                !categoryLastPracticeTime ||
                (roundLastPracticeTime &&
                  roundLastPracticeTime > categoryLastPracticeTime)
              ) {
                categoryLastPracticeTime = roundLastPracticeTime
              }
            }
            if (round.wordPracticed || round.lastPracticeTime) {
              isLevelPracticed = true
            }
            if (
              (round.wordPracticed &&
                round.wordTarget &&
                round.wordPracticed >= round.wordTarget) ||
              round.isCompleted
            ) {
              isLevelFinished = true
            }
          })
          if (isLevelPracticed) {
            isCategoryPracticed = true
          } else {
            startPracticeLevelId = level.id
          }
          if (isLevelFinished) {
            levelFinishedAmount++
          } else {
            isCategoryFinished = false
          }
          if (isLevelPracticed && !isLevelFinished) {
            practicingLevelId = level.id
          }
        })
      return {
        categoryId,
        categoryName,
        levelTotalAmount,
        levelFinishedAmount,
        categoryPracticedWordAmount,
        categoryLastPracticeTime,
        isCategoryPracticed,
        isCategoryFinished,
        startPracticeLevelId,
        practicingLevelId,
        categoryImageUrl,
      }
    })
    // console.log(`vocabTrainerCategories`, vocabTrainerCategories)
    const steps = vocabTrainerCategories
      .toSorted((a, b) => {
        if (a.categoryLastPracticeTime && b.categoryLastPracticeTime) {
          return (
            (b.categoryLastPracticeTime as Date).getTime() -
            (a.categoryLastPracticeTime as Date).getTime()
          )
        } else if (a.categoryLastPracticeTime) {
          return -1
        } else if (b.categoryLastPracticeTime) {
          return 1
        } else {
          return 0
        }
      })
      .map((category) => {
        const isCategoryFinished =
          category.isCategoryPracticed && category.isCategoryFinished
        const isCategoryPracticed =
          category.isCategoryPracticed && !category.isCategoryFinished
        return {
          className: classNames(
            isCategoryFinished
              ? styles['step-done']
              : isCategoryPracticed
                ? styles['step-doing']
                : styles['step-done'],
          ),
          description: (
            <div className={styles.stepContent}>
              <div className={styles.layout}>
                <div className={styles.heading}>
                  {category.categoryImageUrl && (
                    <AntdImage src={category.categoryImageUrl} alt="" />
                  )}
                </div>
                <div className={styles.main}>
                  <div className={styles.mainLayout}>
                    <div className={styles.heading}>
                      <div className={styles.title}>
                        {category.categoryName}
                      </div>
                      <div className={styles.progress}>
                        <div className={styles.layout}>
                          <div className={styles.main}>
                            <Progress
                              percent={
                                (category.levelFinishedAmount /
                                  category.levelTotalAmount) *
                                100
                              }
                              type="line"
                              showInfo={false}
                              // strokeColor="#31D05B"
                              trailColor="#fff"
                            />
                          </div>
                          <div className={styles.trailing}>
                            <span
                              className={`text-[#FD7A24]`}
                            >{`${category.levelFinishedAmount}/${category.levelTotalAmount}`}</span>{' '}
                            Level
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className={styles.main}>
                      <div className={styles.desc}>
                        <div className={styles.item}>
                          <div className={styles.layout}>
                            <div className={styles.label}>{`Word Count:`}</div>
                            <div>{category.categoryPracticedWordAmount}</div>
                          </div>
                        </div>
                        <div className={styles.item}>
                          <div className={styles.layout}>
                            <div
                              className={styles.label}
                            >{`Last Practice:`}</div>
                            <div>
                              {category.categoryLastPracticeTime
                                ? format(
                                    category.categoryLastPracticeTime as Date,
                                    'yyyy.MM.dd HH:mm',
                                  )
                                : placeholder}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className={styles.extra}>
                  <button
                    className={stylesButton['btn-primary']}
                    disabled={isCategoryFinished}
                    onClick={() => {
                      if (isCategoryFinished) {
                        // TODO:
                      } else if (isCategoryPracticed) {
                        router.push({
                          pathname: RoutePatterns.practice,
                          query: {
                            id: category.categoryId,
                            levelId: category.practicingLevelId,
                          },
                        })
                      } else {
                        router.push({
                          pathname: RoutePatterns.practice,
                          query: {
                            id: category.categoryId,
                            levelId: category.startPracticeLevelId,
                          },
                        })
                      }
                    }}
                  >
                    {isCategoryFinished
                      ? `Practice Done`
                      : category.practicingLevelId
                        ? `Keep Going`
                        : `Start Practice`}
                  </button>
                </div>
              </div>
            </div>
          ),
          icon: (
            <div className={styles.stepMarker}>
              <div className={styles.layout}>
                <div className={styles.textPrimary}>
                  {category.categoryLastPracticeTime
                    ? format(category.categoryLastPracticeTime as Date, 'dd')
                    : placeholder}
                </div>
                <div className={``}>
                  {category.categoryLastPracticeTime
                    ? format(category.categoryLastPracticeTime as Date, 'MMM')
                    : placeholder}
                </div>
                <div className={styles.textSecondary}>
                  {category.categoryLastPracticeTime
                    ? format(category.categoryLastPracticeTime as Date, 'yyyy')
                    : placeholder}
                </div>
              </div>
            </div>
          ),
        }
      })
    return steps

    // return [
    //   {
    //     className: classNames(styles['step-doing']),
    //     description: (
    //       <div className={styles.stepContent}>
    //         <div className={styles.layout}>
    //           <div className={styles.heading}></div>
    //           <div className={styles.main}>
    //             <div className={styles.mainLayout}>
    //               <div className={styles.heading}>
    //                 <div className={styles.title}>{`HKDSE`}</div>
    //                 <div className={styles.progress}>
    //                   <div className={styles.layout}>
    //                     <div className={styles.main}>
    //                       <Progress
    //                         percent={(2 / 5) * 100}
    //                         type="line"
    //                         showInfo={false}
    //                         // strokeColor="#31D05B"
    //                         trailColor="#D9D9D9"
    //                       />
    //                     </div>
    //                     <div className={styles.trailing}>
    //                       <span
    //                         className={`text-[#FD7A24]`}
    //                       >{`${2}/${5}`}</span>{' '}
    //                       Level
    //                     </div>
    //                   </div>
    //                 </div>
    //               </div>
    //               <div className={styles.main}>
    //                 <div className={styles.desc}>
    //                   <div className={styles.item}>
    //                     <div className={styles.layout}>
    //                       <div className={styles.label}>{`Word Count:`}</div>
    //                       {/* <div>{210 || placeholder}</div> */}
    //                       <div>{210}</div>
    //                     </div>
    //                   </div>
    //                   <div className={styles.item}>
    //                     <div className={styles.layout}>
    //                       <div className={styles.label}>{`Last Practice:`}</div>
    //                       {/* <div>{'2025.05.18 21:16' || placeholder}</div> */}
    //                       <div>{'2025.05.18 21:16'}</div>
    //                     </div>
    //                   </div>
    //                 </div>
    //               </div>
    //             </div>
    //           </div>
    //           <div className={styles.extra}>
    //             <button
    //               className={stylesButton['btn-primary']}
    //               onClick={() => null}
    //             >{`Keep Going`}</button>
    //           </div>
    //         </div>
    //       </div>
    //     ),
    //     icon: (
    //       <div className={styles.stepMarker}>
    //         <div className={styles.layout}>
    //           <div className={styles.textPrimary}>{`18`}</div>
    //           <div className={``}>{`Oct`}</div>
    //           <div className={styles.textSecondary}>{`2025`}</div>
    //         </div>
    //       </div>
    //     ),
    //   },
    //   {
    //     className: classNames(styles['step-done']),
    //     description: (
    //       <div className={styles.stepContent}>
    //         <div className={styles.layout}>
    //           <div className={styles.heading}></div>
    //           <div className={styles.main}>
    //             <div className={styles.mainLayout}>
    //               <div className={styles.heading}>
    //                 <div className={styles.title}>{`HKDSE`}</div>
    //                 <div className={styles.progress}>
    //                   <div className={styles.layout}>
    //                     <div className={styles.main}>
    //                       <Progress
    //                         percent={(5 / 5) * 100}
    //                         type="line"
    //                         showInfo={false}
    //                         // strokeColor="#31D05B"
    //                         trailColor="#D9D9D9"
    //                       />
    //                     </div>
    //                     <div className={styles.trailing}>
    //                       <span
    //                         className={`text-[#FD7A24]`}
    //                       >{`${5}/${5}`}</span>{' '}
    //                       Level
    //                     </div>
    //                   </div>
    //                 </div>
    //               </div>
    //               <div className={styles.main}>
    //                 <div className={styles.desc}>
    //                   <div className={styles.item}>
    //                     <div className={styles.layout}>
    //                       <div className={styles.label}>{`Word Count:`}</div>
    //                       {/* <div>{210 || placeholder}</div> */}
    //                       <div>{210}</div>
    //                     </div>
    //                   </div>
    //                   <div className={styles.item}>
    //                     <div className={styles.layout}>
    //                       <div className={styles.label}>{`Last Practice:`}</div>
    //                       {/* <div>{'2025.05.18 21:16' || placeholder}</div> */}
    //                       <div>{'2025.05.18 21:16'}</div>
    //                     </div>
    //                   </div>
    //                 </div>
    //               </div>
    //             </div>
    //           </div>
    //           <div className={styles.extra}>
    //             <button
    //               className={stylesButton['btn-primary']}
    //               onClick={() => null}
    //             >{`Practice Again`}</button>
    //           </div>
    //         </div>
    //       </div>
    //     ),
    //     icon: (
    //       <div className={styles.stepMarker}>
    //         <div className={styles.layout}>
    //           <div className={styles.textPrimary}>{`01`}</div>
    //           <div className={``}>{`Oct`}</div>
    //           <div className={styles.textSecondary}>{`2025`}</div>
    //         </div>
    //       </div>
    //     ),
    //   },
    // ]
  }, [dataReportVocabBank?.vocabTrainerCategories])

  const chartOption = useMemo(() => {
    const scoreTaskWordInfo =
      dataReportVocabBank?.averagePronunciationScore ?? 0
    const scoreTaskWordUsage = dataReportVocabBank?.sentenceUsageScore ?? 0
    const scoreTaskWordSpelling1 =
      dataReportVocabBank?.sentenceSpelling1Score ?? 0
    const scoreTaskWordSpelling2 =
      dataReportVocabBank?.sentenceSpelling2Score ?? 0
    const scoreTaskWordDictation = dataReportVocabBank?.guessImageScore ?? 0

    const data = [
      { name: 'Vocab Guide', value: scoreTaskWordInfo },
      { name: 'Spelling-1', value: scoreTaskWordSpelling1 },
      { name: 'Vocab Usage', value: scoreTaskWordUsage },
      { name: 'Dictation', value: scoreTaskWordDictation },
      { name: 'Spelling-2', value: scoreTaskWordSpelling2 },
    ]

    return {
      title: {
        show: false,
      },
      tooltip: {
        trigger: 'item',
        // position: function (point, params, dom, rect, size) {
        //   // point: 鼠标的位置 [x, y]
        //   // size: { contentSize: [width, height], viewSize: [width, height] }
        //   const x = point[0] + 20 // 鼠标右侧 20px
        //   const y = point[1] - size.contentSize[1] - 20 // 鼠标上方 20px
        //   return [x, y]
        // },
      },
      legend: {
        show: false,
      },
      radar: {
        // shape: 'circle',
        center: ['50%', '45%'], // 垂直方向稍微下移，避免顶部溢出
        radius: '50%', // 缩小半径，留出边距
        nameGap: 6, // 标签与轴的距离，适当加大
        indicator: data.map(({ name }) => ({ name })),
        name: {
          color: '#6c757d',
          fontSize: 15,
          fontWeight: 500,
          lineHeight: 21,
        },
        splitLine: {
          lineStyle: {
            color: '#EAEAEA', // 分隔线颜色
          },
        },
        splitArea: {
          areaStyle: {
            color: ['#fff'], // 间隔背景色
          },
        },
      },
      series: [
        {
          name: 'Vocabulary Trainer',
          type: 'radar',
          lineStyle: {
            color: '#FD7A24', // 设置线条颜色
          },
          itemStyle: {
            color: '#FD7A24', // 设置拐点颜色
          },
          areaStyle: {
            color: 'rgba(253, 122, 36, 0.5)', // 可选：设置区域填充色
          },
          data: [
            {
              value: data.map(({ value }) => value),
              // name: '预算分配',
            },
          ],
        },
      ],
    }
  }, [dataReportVocabBank])

  const fetchReport = useCallback(async () => {
    const msgKey = Date.now().toString()
    try {
      // const reportCourseFiltering = latestReportCourseFiltering.current
      const { timeRange } = reportVocabBankFiltering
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
            tab: tabsDefn.VocabBank.key,
            ...searchParams,
          },
        },
        undefined,
        { shallow: true },
      )

      const reqData: ApiRequestGetUserReportVocabBank = {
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
          dataReportVocabBank: data,
        }),
      )
    } catch (err: any) {
      console.log('fetchReport err', err)
      message.error({
        content: err?.message || `Request failed`,
        key: msgKey,
      })
    }
  }, [
    callGetUserReport,
    dispatch,
    reportVocabBankFiltering,
    router,
    userInfo?.id,
  ])

  const handleFormChange = () => {
    const formValues = form.getFieldsValue()
    const timeRange = optionsTimeRange.find(
      ({ value }) => formValues.timeRange === value,
    )
    dispatch(
      progressReportActions.setState({
        reportVocabBankFiltering: {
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
          reportVocabBankFiltering: {
            ...latestReportVocabBankFiltering.current,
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
    latestReportVocabBankFiltering,
    router.query,
  ])

  useEffect(() => {
    if (!isRestoreSearchParamsDone) {
      return
    }
    form.setFieldsValue({
      ...reportVocabBankFiltering,
      timeRange: reportVocabBankFiltering.timeRange?.value,
    })
    dispatch(progressReportActions.setState({ reloadReportVocabBank: true }))
  }, [dispatch, form, isRestoreSearchParamsDone, reportVocabBankFiltering])

  useEffect(() => {
    if (!isLoadAppDataDone) {
      return
    }
    if (!isRestoreSearchParamsDone) {
      return
    }
    if (isLoadingReportVocabBank) {
      return
    }
    // const { timeRange } = reportVocabBankFiltering
    // if (!userInfo?.id || !timeRange) {
    //   return
    // }
    if (!reloadReportVocabBank) {
      return
    }
    fetchReport()
    dispatch(progressReportActions.setState({ reloadReportVocabBank: false }))
  }, [
    dispatch,
    fetchReport,
    isLoadAppDataDone,
    isLoadingReportVocabBank,
    isRestoreSearchParamsDone,
    // reportVocabBankFiltering,
    reloadReportVocabBank,
    // userInfo?.id,
  ])

  useEffect(() => {
    return () => {
      dispatch(progressReportActions.clearReportVocabBankState())
    }
  }, [dispatch])

  return (
    <SectionBackboard shadow={false}>
      <LoadingOverlay
        isLoading={!!dataReportVocabBank && isLoadingReportVocabBank}
      />
      <div className={styles.root}>
        <div className={styles.layout}>
          <div className={styles.heading}>
            <div className={`flex items-center flex-wrap gap-4`}>
              <div className={`flex-auto`}>
                <div className={`flex items-center gap-3`}>
                  <CalendarOutlined
                    style={{ fontSize: 20, color: '#FF8A00' }}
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
            {!dataReportVocabBank && isLoadingReportVocabBank ? (
              <Skeleton active />
            ) : lastPracticeTime ? (
              <div className={styles.mainLayout}>
                <div className={classNames(styles.statBoard, styles.colorful)}>
                  <div className={styles.layout}>
                    <div className={styles.heading}>
                      <div className={styles.title}>{`My Journey`}</div>
                    </div>
                    <div className={styles.main}>
                      <div className={styles.mainContent}>
                        <div className={styles.mainMascot}>
                          {mascot?.img && (
                            <Image width={120} src={mascot.img} alt="" />
                          )}
                        </div>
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
                                >{`Words Completed`}</div>
                                <div className={styles.value}>
                                  {skillWordsCompleted}
                                </div>
                              </div>
                              <div
                                className={classNames(
                                  styles.changeIndicator,
                                  Number.isNaN(skillWordsCompletedChange)
                                    ? ''
                                    : skillWordsCompletedChange > 0
                                      ? styles.positive
                                      : skillWordsCompletedChange < 0
                                        ? styles.negative
                                        : '',
                                )}
                              >
                                <div className={styles.icon}>
                                  <ArrowUpOutlined />
                                </div>
                                <div className={styles.value}>
                                  {skillWordsCompletedChangeFormatted}
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className={styles.item}>
                            <div className={styles.layout}>
                              <div className={styles.heading}>
                                <div className={styles.iconWrapper}>
                                  <PieChartOutlined />
                                </div>
                              </div>
                              <div className={styles.main}>
                                <div
                                  className={styles.label}
                                >{`Words Learned`}</div>
                                <div className={styles.value}>
                                  {skillWordsLearned}
                                </div>
                              </div>
                              <div
                                className={classNames(
                                  styles.changeIndicator,
                                  Number.isNaN(skillWordsLearnedChange)
                                    ? ''
                                    : skillWordsLearnedChange > 0
                                      ? styles.positive
                                      : skillWordsLearnedChange < 0
                                        ? styles.negative
                                        : '',
                                )}
                              >
                                <div className={styles.icon}>
                                  <ArrowUpOutlined />
                                </div>
                                <div className={styles.value}>
                                  {skillWordsLearnedChangeFormatted}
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
                                  {skillTimeSpentMinutesFormatted}
                                </div>
                              </div>
                              <div
                                className={classNames(
                                  styles.changeIndicator,
                                  Number.isNaN(skillTimeSpentMinutesChange)
                                    ? ''
                                    : skillTimeSpentMinutesChange > 0
                                      ? styles.positive
                                      : skillTimeSpentMinutesChange < 0
                                        ? styles.negative
                                        : '',
                                )}
                              >
                                <div className={styles.icon}>
                                  <ArrowUpOutlined />
                                </div>
                                <div className={styles.value}>
                                  {skillTimeSpentMinutesChangeFormatted}
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className={styles.item}>
                            <div className={styles.layout}>
                              <div className={styles.heading}>
                                <div className={styles.iconWrapper}>
                                  <CheckCircleOutlined />
                                </div>
                              </div>
                              <div className={styles.main}>
                                <div className={styles.label}>{`Mastered`}</div>
                                <div className={styles.value}>
                                  {skillMastered}
                                </div>
                              </div>
                              <div
                                className={classNames(
                                  styles.changeIndicator,
                                  Number.isNaN(skillMasteredChange)
                                    ? ''
                                    : skillMasteredChange > 0
                                      ? styles.positive
                                      : skillMasteredChange < 0
                                        ? styles.negative
                                        : '',
                                )}
                              >
                                <div className={styles.icon}>
                                  <ArrowUpOutlined />
                                </div>
                                <div className={styles.value}>
                                  {skillMasteredChangeFormatted}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      {/* <div className={styles.extraContent}>
                        <div className={styles.layout}>
                          <div className={styles.main}>
                            Nice work! You’ve got
                            {` `}
                            <span
                              className={styles.textHighlight}
                            >{`156`}</span>
                            {` `}
                            points already. Just
                            {` `}
                            <span className={styles.textHighlight}>{`44`}</span>
                            {` `}
                            more to go and the next Word List is yours! You’re
                            so close — keep it up!
                          </div>
                          <div className={styles.extra}>
                            <Image width={240} src={imgCompanies} alt="" />
                          </div>
                        </div>
                      </div> */}
                    </div>
                  </div>
                </div>
                <div className={classNames(styles.statBoard)}>
                  <div className={styles.layout}>
                    <div className={styles.heading}>
                      <div className={styles.title}>{`My Progress`}</div>
                    </div>
                    <div className={styles.main}>
                      <div className={styles.steps}>
                        <Steps
                          direction="vertical"
                          current={1000}
                          items={steps}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className={classNames(styles.statBoard)}>
                  <div className={styles.layout}>
                    <div className={styles.heading}>
                      <div className={styles.title}>{`Smart Tips`}</div>
                    </div>
                    <div className={styles.main}>
                      <div className={styles.smartTips}>
                        <div className={styles.chart}>
                          <ReactECharts option={chartOption} />
                        </div>
                        <div className={styles.tips}>
                          <div className={styles.main}>
                            <AISummary
                              summaryContent={dataReportVocabBank?.aiSummary}
                              summaryDefaultOpen={true}
                              suggestionContent={
                                dataReportVocabBank?.aiSuggestion
                              }
                              suggestionDefaultOpen={true}
                            />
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

export default ReportVocabBank
