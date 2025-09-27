import React from 'react'
import styles from './index.module.scss'
import { Card, Col, Row, Typography } from 'antd'
import {
  ClockCircleOutlined,
  PieChartOutlined,
  TableOutlined,
} from '@ant-design/icons'
import { GetProgressReportStudentForTeacherManagerResponse } from '~/api/call/adminPlatform/callSchoolApi'

const PLACEHOLDER = '-'

export interface StudentValueStatsProps {
  data?: GetProgressReportStudentForTeacherManagerResponse['data'] | null
}

export default function StudentValueStats(props: StudentValueStatsProps) {
  const { data } = props

  let timeSpendSeconds = 0
  data?.lessonProgress?.forEach((item) => {
    if ('number' === typeof item.costSecond && !Number.isNaN(item.costSecond)) {
      timeSpendSeconds += item.costSecond
    }
  })
  data?.wordProgresses?.forEach((item) => {
    if ('number' === typeof item.costSecond && !Number.isNaN(item.costSecond)) {
      timeSpendSeconds += item.costSecond
    }
  })
  data?.scriptProgresses?.forEach((item) => {
    if ('number' === typeof item.costSecond && !Number.isNaN(item.costSecond)) {
      timeSpendSeconds += item.costSecond
    }
  })
  let timeSpendHours = timeSpendSeconds / (60 * 60)

  return (
    <Row gutter={[24, 24]}>
      {/* <Col flex={'auto'}>
                      <Card className={styles.statCard}>
                        <div className={`flex items-center gap-4`}>
                          <div className={styles.iconWrapper}>
                            <ReadOutlined />
                          </div>
                          <div
                            className={`flex-1 flex flex-col justify-center items-center gap-3`}
                          >
                            <Typography.Title level={1}>
                              {PLACEHOLDER}
                            </Typography.Title>
                            <Typography.Text type="secondary">{`Courses Completed`}</Typography.Text>
                          </div>
                        </div>
                      </Card>
                    </Col> */}
      <Col flex={'auto'}>
        <Card className={styles.statCard}>
          <div className={`flex items-center gap-4`}>
            <div className={styles.iconWrapper}>
              <TableOutlined />
            </div>
            <div
              className={`flex-1 flex flex-col justify-center items-center gap-3`}
            >
              <Typography.Title level={1}>
                {'number' !== typeof data?.totalCompletedLesson ||
                Number.isNaN(data?.totalCompletedLesson)
                  ? PLACEHOLDER
                  : data?.totalCompletedLesson}
              </Typography.Title>
              <Typography.Text type="secondary">{`Lessons Completed`}</Typography.Text>
            </div>
          </div>
        </Card>
      </Col>
      <Col flex={'auto'}>
        <Card className={styles.statCard}>
          <div className={`flex items-center gap-4`}>
            <div className={styles.iconWrapper}>
              <ClockCircleOutlined />
            </div>
            <div
              className={`flex-1 flex flex-col justify-center items-center gap-3`}
            >
              <Typography.Title level={1}>
                {timeSpendHours > 0 && timeSpendHours < 1
                  ? '< 1'
                  : Math.round(timeSpendHours)}
              </Typography.Title>
              <Typography.Text type="secondary">{`Time Spent (hours)`}</Typography.Text>
            </div>
          </div>
        </Card>
      </Col>
      <Col flex={'auto'}>
        <Card className={styles.statCard}>
          <div className={`flex items-center gap-4`}>
            <div className={styles.iconWrapper}>
              <PieChartOutlined />
            </div>
            <div
              className={`flex-1 flex flex-col justify-center items-center gap-3`}
            >
              <Typography.Title level={1}>
                {'number' !== typeof data?.totalFailWord ||
                Number.isNaN(data?.totalFailWord)
                  ? PLACEHOLDER
                  : data?.totalFailWord}
              </Typography.Title>
              <Typography.Text type="secondary">{`Words to Improve`}</Typography.Text>
            </div>
          </div>
        </Card>
      </Col>
    </Row>
  )
}
