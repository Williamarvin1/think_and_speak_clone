import React, { useEffect, useMemo, useRef, useState } from 'react'
import styles from './index.module.scss'
import { Button, message, Modal, Table } from 'antd'
import {
  GetProgressReportStudentForTeacherManagerResponse,
  GetProgressReportStudentScriptRecordsResponse,
  ScriptProgress,
  useCallGetProgressReportStudentScriptRecords,
} from '~/api/call/adminPlatform/callSchoolApi'
import classNames from 'classnames'
import ReactEcharts from 'echarts-for-react'
import { capitalize } from 'lodash'
import { format, parse } from 'date-fns'
import { useRouter } from 'next/router'
import { scoreSeriesDefn } from '~/constant/appCms'
import { useSelector } from 'react-redux'
import { selectCmsProgressReport } from '~/redux/cmsProgressReport/slice'

const seriesDefn = scoreSeriesDefn.map((item) => {
  if (item.key === 'pronScore') {
    return {
      ...item,
      key: 'pronScore',
    }
  }
  if (item.key === 'prosody') {
    return {
      ...item,
      key: 'prosodyScore',
    }
  }
  if (item.key === 'fluency') {
    return {
      ...item,
      key: 'fluencyScore',
    }
  }
  if (item.key === 'accuracy') {
    return {
      ...item,
      key: 'accuracyScore',
    }
  }
  if (item.key === 'completeness') {
    return {
      ...item,
      key: 'completenessScore',
    }
  }
  return item
})

const placeholder = '-'

export interface ScriptTrendDialogProps {
  open: boolean
  onClose: () => any
  dataObj: ScriptProgress | null
  student: GetProgressReportStudentForTeacherManagerResponse['data'] | null
}

const ScriptTrendDialog = (props: ScriptTrendDialogProps) => {
  const { open, onClose, dataObj, student } = props

  // const router = useRouter()
  // const userId = Number.parseInt(String(router.query.userId))

  const { viewingStudentId: userId } = useSelector(selectCmsProgressReport)

  const [data, setData] = useState<
    GetProgressReportStudentScriptRecordsResponse['data'] | null
  >(null)
  const { call, isLoading } = useCallGetProgressReportStudentScriptRecords()

  const studentName = [student?.userDTO?.lastname, student?.userDTO?.firstname]
    .filter((v) => v)
    .join(' ')
  const scriptName =
    `${['Script'].filter((v) => v).join(' ')}: ` + dataObj?.scriptName

  const practicesSorted = useMemo(() => {
    return data
      ?.map((item) => {
        try {
          const practiceTimeTs = parse(
            item['practiceTime'] as string,
            `yyyy-MM-dd'T'HH:mm:ss`,
            new Date(),
          ).getTime()
          return {
            ...item,
            practiceTimeTs,
          }
        } catch (err: any) {}
        return item
      })
      ?.toSorted((a, b) => {
        const prevTime = a['practiceTimeTs']
        const nextTime = b['practiceTimeTs']
        if ('number' !== prevTime || 'number' !== nextTime) {
          return 0
        }
        return prevTime - nextTime
      })
  }, [data])

  const xAxisData = practicesSorted?.map((item) => {
    try {
      const formatted = format(new Date(item.practiceTimeTs), 'yyyy-MM-dd')
      return formatted
    } catch (err: any) {
      return placeholder
    }
  })
  const chartOption = {
    color: seriesDefn.map(({ color }) => color),
    title: {
      text: `${studentName} - ${scriptName}`,
    },
    grid: {
      top: 80,
      right: 120,
    },
    tooltip: {
      trigger: 'axis',
    },
    toolbox: {
      feature: {
        saveAsImage: {},
      },
    },
    legend: {
      bottom: 0, // 图例距离容器底部距离（0 表示贴底）
      // itemGap: 20,    // 图例项之间的间距
      itemStyle: {
        borderWidth: 0, // 边框宽度为 0（实心）
      },
      // textStyle: {
      //   fontSize: 12,  // 图例文字大小
      // },
      data: seriesDefn.map(({ label }) => label),
    },
    xAxis: {
      type: 'category',
      axisTick: {
        show: false, // 不显示刻度线
        // alignWithLabel: true, // 刻度线与标签中心对齐
        // length: 8, // 刻度线长度（控制两侧突出效果）
        // lineStyle: {
        //   color: '#F1F1F1', // 刻度线颜色
        //   width: 1, // 刻度线粗细
        // },
      },
      axisLabel: { color: '#262626', fontSize: 14 },
      axisLine: {
        show: true, // 是否显示轴线（true 为显示，false 为隐藏）
        lineStyle: {
          color: '#F1F1F1', // 轴线颜色
        },
      },
      splitLine: {
        show: true, // 启用分割线
        lineStyle: {
          type: 'solid', // 实线
          color: '#F1F1F1', // 颜色（浅灰色）
          width: 1, // 线宽
        },
      },
      name: 'Practice Time', // 设置X轴名称
      nameLocation: 'end', // 名称位置（'start'左端，'middle'居中，'end'右端）
      nameTextStyle: {
        color: '#262626',
        fontSize: 14,
      },
      data: xAxisData,
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#262626', fontSize: 14 },
      splitLine: {
        show: true,
        lineStyle: {
          type: 'solid', // 实线
          color: '#F1F1F1', // 颜色（浅灰色）
          width: 1, // 线宽
        },
      },
      name: 'Score', // 设置X轴名称
      nameLocation: 'end', // 名称位置（'start'左端，'middle'居中，'end'右端）
      nameTextStyle: {
        color: '#262626',
        fontSize: 14,
      },
    },
    series: seriesDefn.map(({ key, label }) => {
      return {
        name: label,
        data: practicesSorted?.map((item) => item[key]),
        // stack: 'Score',
        type: 'line',
        symbol: 'circle', // 形状为圆形（默认空心）
        symbolSize: 8, // 点的大小
        label: {
          show: true,
          position: 'end',
          formatter: function (params: { seriesName: any; dataIndex: number }) {
            return params.dataIndex === (xAxisData?.length || 0) - 1
              ? params.seriesName
              : '' // 2是最后一个点的索引
          },
          offset: [10, -10],
          color: '#262626',
          fontSize: 12,
        },
      }
    }),
  }

  useEffect(() => {
    const fetchData = async () => {
      const msgKey = Date.now().toString()
      if (!userId || !dataObj?.id) {
        return
      }
      try {
        const reqData = {
          schoolId: undefined,
          userId,
          scriptId: dataObj.id,
          startDate: undefined,
        }
        const result = await call(reqData)
        console.log('call', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          throw new Error(error?.message)
        }
        setData(Array.isArray(data) ? data : [])
      } catch (err: any) {
        console.log(`call err`, err)
        message.error({
          key: msgKey,
          content: err?.message || 'Request failed',
        })
        setData([])
      }
    }

    if (open && dataObj && !data && !isLoading) {
      fetchData()
    }
    if (!open) {
      setData(null)
    }
  }, [call, data, dataObj, isLoading, open, userId])

  return (
    <Modal
      rootClassName={styles.dialog}
      open={open}
      width={1024}
      title={null}
      footer={null}
      closable={true}
      keyboard={false}
      mask={true}
      destroyOnClose={true}
      forceRender={true}
      onCancel={onClose}
    >
      <div className={`flex flex-col gap-4`}>
        {/* <div className={`text-[16px] font-medium leading-none text-[#000]`}>
          {studentName} - {lessonTitle}
        </div> */}
        <div className={`h-[500px]`}>
          <ReactEcharts className={`h-full`} option={chartOption} />
        </div>
      </div>
    </Modal>
  )
}

export default ScriptTrendDialog
