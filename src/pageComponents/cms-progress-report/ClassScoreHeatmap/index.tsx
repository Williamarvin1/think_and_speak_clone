import React, { useMemo } from 'react'
import styles from './index.module.scss'
import ReactEcharts from 'echarts-for-react'
import { scoreSeriesDefn } from '~/constant/appCms'
import classNames from 'classnames'
import { GetProgressReportClassForTeacherManagerResponse } from '~/api/call/adminPlatform/callSchoolApi'

const seriesDefn = scoreSeriesDefn
  .filter(({ key }) =>
    ['fluency', 'accuracy', 'completeness', 'prosody'].includes(key),
  )
  .map((item) => {
    return {
      ...item,
      key: item.key + 'Score',
    }
  })

const assessStyles = [
  { color: '#00c4a4', min: 91, max: 100 },
  { color: '#8eb42e', min: 71, max: 90 },
  { color: '#e6c000', min: 61, max: 70 },
  { color: '#ff8200', min: 51, max: 60 },
  { color: '#ff0000', min: 0, max: 50 },
  // { style: classNames(styles.assessRed), min: 1, max: 50 },
  // { style: classNames(styles.assessGray), min: 0, max: 0 },
]
  .map((item) => ({ ...item, name: `${item.min}~${item.max}` }))
  .toReversed()
const getAssessPropsByScore = (score: number) => {
  const target = assessStyles.find(
    ({ min, max }) => Math.floor(score) >= min && Math.floor(score) <= max,
  )
  return {
    color: target?.color,
  }
}

export interface ClassScoreHeatmapProps {
  className?: string
  data?: GetProgressReportClassForTeacherManagerResponse['data']['classStudentProgresses']
}

export default function ClassScoreHeatmap(props: ClassScoreHeatmapProps) {
  const { className, data } = props

  const scores = useMemo(() => {
    const scores: {
      [k: string]: {
        levels: { [k: string]: { student: any; score: number }[] }
      }
    } = Object.fromEntries(
      seriesDefn.map((defn) => {
        return [
          defn.key,
          {
            defn,
            levels: Object.fromEntries(
              assessStyles.map((assess) => [`${assess.min}~${assess.max}`, []]),
            ),
          },
        ]
      }),
    )
    data?.forEach((student) => {
      seriesDefn.forEach((defn) => {
        const score = student[defn.key]
        if ('number' !== typeof score) {
          return
        }
        const targetAssess = assessStyles.find(
          ({ min, max }) =>
            Math.floor(score) >= min && Math.floor(score) <= max,
        )
        if (!targetAssess) {
          return
        }
        scores[defn.key].levels[targetAssess.name].push({ student, score })
      })
    })
    return scores
  }, [data])
  const chartData = seriesDefn.map((defn) => {
    const percentageValues = assessStyles.map((assess, index, arr) => {
      const amount = scores[defn.key].levels[assess.name].length
      if ('number' !== typeof amount || 'number' !== typeof data?.length) {
        return 0
      }
      const value = Number.parseFloat(((amount / data.length) * 100).toFixed(1))
      if (Number.isNaN(value)) {
        return 0
      }
      return value
    })
    const values = assessStyles.map(
      (assess) => scores[defn.key].levels[assess.name].length ?? 0,
    )

    return {
      category: defn.label,
      percentageValues,
      values,
      total: values.reduce((acc, curr) => acc + curr, 0),
    }
  })

  // 计算所有 values 中的最大值
  const maxValue = Math.max(...chartData.flatMap((item) => item.total))

  const colors = assessStyles.map((item) => item.color)
  // 提取分类名称和分段数据
  const categories = chartData.map((item) => item.category)
  const seriesData = assessStyles.map((item, idx) => ({
    name: `${item.min}~${item.max}`,
    type: 'bar',
    stack: 'total', // 堆叠柱状图
    data: chartData.map((item) => item.values[idx]),
    label: {
      show: true,
      position: 'inside', // 文字显示在柱状图分段内部
      // formatter: (params: any) => params.value + '%',
      formatter: (params: any) => params.value,
    },
    itemStyle: {
      color: colors[idx], // 分段颜色
    },
    barWidth: 16,
  }))

  const option = {
    title: {
      text: `Overall Class Heatmap`,
      left: 'left',
      top: 0,
      textStyle: {
        fontWeight: 500,
        fontSize: 16,
        lineHeight: 24,
        color: '#000000D9',
      },
    },
    tooltip: {
      trigger: 'axis',
      // axisPointer: { type: 'shadow' },
      // valueFormatter: (value: any) => `${value}%`,
      // valueFormatter: (value: any) => `${value}`,
      valueFormatter: (value: any, index: any) => {
        // console.log(value, index, chartData[index], seriesData[index])
        const total = chartData[index].total
        const percentage = Number.parseFloat(((value / total) * 100).toFixed(1))
        return `${value}(${percentage}%)`
      },
    },
    legend: {
      data: seriesData.map((item) => item.name),
      bottom: 0, // 图例在底部
      icon: 'circle', // 圆形实心
      itemWidth: 10,
      itemHeight: 10,
      textStyle: { padding: [0, 5] },
    },
    grid: {
      top: 48,
      left: '3%',
      right: '4%',
      bottom: '15%', // 为图例留空间
      containLabel: true,
    },
    yAxis: [
      {
        type: 'category',
        data: categories,
        axisLine: { show: true, lineStyle: { color: '#cdcdcd' } },
        axisTick: { show: false },
        axisLabel: {
          show: true,
          fontSize: 12,
          fontWeight: 600,
          color: '#6C757D',
        },
      },
    ],
    xAxis: [
      {
        // 下横轴
        type: 'value',
        min: 0,
        max: maxValue, // 使用计算出的最大值
        position: 'bottom',
        axisLine: { show: true, lineStyle: { color: '#cdcdcd' } },
        axisTick: { show: false },
        axisLabel: {
          show: true,
          fontSize: 12,
          fontWeight: 600,
          color: '#6C757D',
        },
      },
      {
        // 上横轴（复制下横轴配置）
        type: 'value',
        min: 0,
        max: maxValue, // 使用计算出的最大值
        position: 'top',
        axisLine: { show: true, lineStyle: { color: '#cdcdcd' } },
        axisTick: { show: false },
        axisLabel: {
          show: false,
          fontSize: 12,
          fontWeight: 600,
          color: '#6C757D',
        },
      },
    ],
    series: seriesData,
  }

  return <ReactEcharts className={classNames(className)} option={option} />
}
