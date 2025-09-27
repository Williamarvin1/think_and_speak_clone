import React, { useEffect, useMemo, useRef } from 'react'
import styles from './index.module.scss'
import ReactEcharts from 'echarts-for-react'
import { Card } from 'antd'
import { scoreSeriesDefn } from '~/constant/appCms'
import { GetProgressReportStudentForTeacherManagerResponse } from '~/api/call/adminPlatform/callSchoolApi'
import { optionsProgressSchoolStudentTimeRangeFilter } from '~/constant/cmsExercise'

const seriesDefn = scoreSeriesDefn.filter(({ key }) =>
  ['fluency', 'accuracy', 'completeness', 'prosody'].includes(key),
)
const dataCalculationDefn = [
  ...seriesDefn,
  { key: 'averageScore', label: 'Overall', color: '#76D076' },
]

export interface StudentSkillChartProps {
  data?: GetProgressReportStudentForTeacherManagerResponse['data'] | null
  timeRange?: (typeof optionsProgressSchoolStudentTimeRangeFilter)[number]
}

export default function StudentSkillChart(props: StudentSkillChartProps) {
  const { data, timeRange } = props

  const chartRef = useRef<ReactEcharts>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const scores = useMemo(() => {
    const scores = Object.fromEntries(
      dataCalculationDefn.map((defn) => {
        return [defn.key, { amount: 0, total: 0, average: 0 }]
      }),
    )
    data?.lessonProgress?.forEach((lesson) => {
      dataCalculationDefn.forEach((defn) => {
        const score = lesson[defn.key]
        if ('number' !== typeof score) {
          return
        }
        scores[defn.key].amount += 1
        scores[defn.key].total += score
      })
    })
    Object.values(scores).forEach((item) => {
      if (item.amount > 0) {
        item.average = Number.parseFloat((item.total / item.amount).toFixed(1))
      }
    })
    return scores
  }, [data?.lessonProgress])

  const serieData = {
    type: 'gauge',
    min: 0,
    max: 100,
    startAngle: -135,
    endAngle: 315,
    // radius: '100%',
    center: ['25%', '50%'], // 圆心左移
    pointer: { show: false },
    progress: {
      show: true,
      overlap: false,
      roundCap: true,
      clip: false,
      // itemStyle: {
      //   borderWidth: 1,
      //   borderColor: '#fff',
      // },
    },
    axisLine: {
      roundCap: true,
      lineStyle: {
        width: 10,
      },
    },
    splitLine: { show: false },
    axisTick: { show: false },
    axisLabel: { show: false },
    detail: { show: false },
    // data: [
    //   {
    //     value: 20,
    //     name: 'Perfect',
    //     title: {
    //       show: false,
    //     },
    //   },
    // ],
  }
  const series = dataCalculationDefn.map((defn, index, arr) => {
    const score = scores[defn.key].average
    const isAverageScore = 'averageScore' === defn.key
    const data = [
      {
        value: score,
        name: defn.label,
        title: { show: false },
      },
    ]
    const progress = isAverageScore ? { show: false } : serieData.progress
    const axisLine = isAverageScore ? { show: false } : serieData.axisLine
    const axisLabel =
      arr.length - 1 === index
        ? {
            show: true,
            distance: -15,
            formatter: (value: any) => {
              return value === 0 ? 0 : value === 100 ? 100 : ''
            },
          }
        : serieData.axisLabel
    const extraOption = isAverageScore
      ? {
          detail: {
            formatter: [
              `{title|${score}}`,
              `{content|${timeRange?.value}}`,
            ].join('\n'),
            rich: {
              title: {
                fontSize: 20,
                color: '#444',
                fontWeight: 700,
              },
              content: {
                fontSize: 16,
                color: '#666',
                fontWeight: 500,
                // padding: [5, 0], // 调整行间距
              },
            },
            offsetCenter: [0, 0], // 居中显示
          },
        }
      : {}

    return {
      ...serieData,
      name: defn.label,
      radius: `${100 - index * 10}%`,
      axisLabel,
      axisLine,
      progress,
      data,
      ...extraOption,
    }
  })

  const option = {
    color: dataCalculationDefn.map(({ color }) => color),
    legend: {
      show: true,
      top: 'center',
      // bottom: 0, // 图例距离容器底部距离（0 表示贴底）
      right: '5%',
      orient: 'vertical',
      icon: 'circle',
      itemGap: 20, // 图例项之间的间距
      itemStyle: {
        borderWidth: 0, // 边框宽度为 0（实心）
      },
      formatter: (name: any) => {
        const defn = dataCalculationDefn.find((defn) => name === defn.label)
        const item = scores[defn?.key!]
        return `{name|${name}}{value|${item.average}}`
      },
      textStyle: {
        rich: {
          name: { width: 120, fontSize: 14, color: '#666' },
          value: { fontSize: 16, color: '#222', align: 'right' },
        },
      },
      data: seriesDefn.map(({ label }) => label),
    },
    series,
  }

  // // 监听容器尺寸变化并重绘图表
  // useEffect(() => {
  //   if (!containerRef.current || !chartRef.current) return

  //   const resizeObserver = new ResizeObserver(() => {
  //     const echartsInstance = chartRef.current?.getEchartsInstance()
  //     echartsInstance?.resize() // 触发重绘
  //   })

  //   resizeObserver.observe(containerRef.current)

  //   return () => {
  //     resizeObserver.disconnect() // 清理监听
  //   }
  // }, [])

  return (
    <Card
      className={`h-full *:h-full overflow-hidden`}
      style={{
        boxShadow: '0px 0px 4px 0px rgba(0, 0, 0, 0.1)',
      }}
    >
      <div className={`h-full flex flex-col gap-4`}>
        <div className={`flex gap-4`}>
          <div className={`flex-auto`}>
            <div
              className={`text-[16px] font-medium leading-[24px] text-[#000000D9]`}
            >
              {`Comprehensive Skills`}
            </div>
          </div>
        </div>
        <div ref={containerRef} className={`flex-auto`}>
          <ReactEcharts
            ref={chartRef}
            className={`w-full h-full`}
            option={option}
          />
        </div>
      </div>
    </Card>
  )
}
