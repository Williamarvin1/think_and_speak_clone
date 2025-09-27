import React from 'react'
import styles from './index.module.scss'
import { Card, Col, Row, Typography } from 'antd'
import {
  ClockCircleOutlined,
  PieChartOutlined,
  ReadOutlined,
  TableOutlined,
} from '@ant-design/icons'
import { GetProgressReportStudentForTeacherManagerResponse } from '~/api/call/adminPlatform/callSchoolApi'

const PLACEHOLDER = '-'

export interface StudentValueStatsProps {
  data?: GetProgressReportStudentForTeacherManagerResponse['data'] | null
}

export default function StudentValueStatsV2(props: StudentValueStatsProps) {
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
    <div className={`flex flex-col gap-6`}>
      <div className={`flex gap-6`}>
        {/* <div className={`flex-1`}>
          <Card className={styles.statCard}>
            <div className={`flex flex-col gap-4 px-4`}>
              <div className={`flex items-start gap-4`}>
                <div className={`min-w-[150px] flex flex-col gap-4`}>
                  <Typography.Text type="secondary">{`Courses Completed`}</Typography.Text>
                  <Typography.Title className={`m-0`} level={1}>
                    {PLACEHOLDER}
                  </Typography.Title>
                </div>
                <div className={styles.iconWrapper}>
                  <ReadOutlined />
                </div>
              </div>
              <div className={``}></div>
            </div>
          </Card>
        </div> */}
        <div className={`flex-1`}>
          <Card className={styles.statCard}>
            <div className={`flex flex-col gap-4 px-4`}>
              <div className={`flex items-start gap-4`}>
                <div className={`min-w-[150px] flex flex-col gap-4`}>
                  <Typography.Text type="secondary">{`Lessons Completed`}</Typography.Text>
                  <Typography.Title className={`m-0`} level={1}>
                    {'number' !== typeof data?.totalCompletedLesson ||
                    Number.isNaN(data?.totalCompletedLesson)
                      ? PLACEHOLDER
                      : data?.totalCompletedLesson}
                  </Typography.Title>
                </div>
                <div className={styles.iconWrapper}>
                  <TableOutlined />
                </div>
              </div>
              <div className={``}></div>
            </div>
          </Card>
        </div>
        <div className={`flex-1`}>
          <Card className={styles.statCard}>
            <div className={`flex flex-col gap-4 px-4`}>
              <div className={`flex items-start gap-4`}>
                <div className={`min-w-[150px] flex flex-col gap-4`}>
                  <Typography.Text type="secondary">{`Time Spent (hours)`}</Typography.Text>
                  <Typography.Title className={`m-0`} level={1}>
                    {timeSpendHours > 0 && timeSpendHours < 1
                      ? '< 1'
                      : Math.round(timeSpendHours)}
                  </Typography.Title>
                </div>
                <div className={styles.iconWrapper}>
                  <ClockCircleOutlined />
                </div>
              </div>
              <div className={``}></div>
            </div>
          </Card>
        </div>
      </div>
      <div className={`flex gap-6`}>
        <div className={`flex-1`}>
          <Card className={styles.statCard}>
            <div className={`flex flex-col gap-4 px-4`}>
              <div className={`flex items-start gap-4`}>
                <div className={`min-w-[150px] flex flex-col gap-4`}>
                  <Typography.Text type="secondary">{`Words to Improve`}</Typography.Text>
                  <Typography.Title className={`m-0`} level={1}>
                    {'number' !== typeof data?.totalFailWord ||
                    Number.isNaN(data?.totalFailWord)
                      ? PLACEHOLDER
                      : data?.totalFailWord}
                  </Typography.Title>
                </div>
                <div className={styles.iconWrapper}>
                  <PieChartOutlined />
                </div>
              </div>
              <div className={``}></div>
            </div>
          </Card>
        </div>
        <div className={`flex-1`}></div>
      </div>
    </div>
    // <Row gutter={[24, 24]}>
    //   <Col span={12} flex={'none'}>
    //     <Card className={styles.statCard}>
    //       <div className={`flex flex-col gap-4 px-4`}>
    //         <div className={`flex items-start gap-4`}>
    //           <div className={`min-w-[150px] flex flex-col gap-4`}>
    //             <Typography.Text type="secondary">{`Courses Completed`}</Typography.Text>
    //             <Typography.Title className={`m-0`} level={1}>
    //               {PLACEHOLDER}
    //             </Typography.Title>
    //           </div>
    //           <div className={styles.iconWrapper}>
    //             <ReadOutlined />
    //           </div>
    //         </div>
    //         <div className={``}></div>
    //       </div>
    //     </Card>
    //   </Col>
    //   <Col span={12} flex={'none'}>
    //     <Card className={styles.statCard}>
    //       <div className={`flex flex-col gap-4 px-4`}>
    //         <div className={`flex items-start gap-4`}>
    //           <div className={`min-w-[150px] flex flex-col gap-4`}>
    //             <Typography.Text type="secondary">{`Lessons Completed`}</Typography.Text>
    //             <Typography.Title className={`m-0`} level={1}>
    //               {'number' !== typeof data?.totalCompletedLesson ||
    //               Number.isNaN(data?.totalCompletedLesson)
    //                 ? PLACEHOLDER
    //                 : data?.totalCompletedLesson}
    //             </Typography.Title>
    //           </div>
    //           <div className={styles.iconWrapper}>
    //             <TableOutlined />
    //           </div>
    //         </div>
    //         <div className={``}></div>
    //       </div>
    //     </Card>
    //   </Col>
    //   <Col span={12} flex={'none'}>
    //     <Card className={styles.statCard}>
    //       <div className={`flex flex-col gap-4 px-4`}>
    //         <div className={`flex items-start gap-4`}>
    //           <div className={`min-w-[150px] flex flex-col gap-4`}>
    //             <Typography.Text type="secondary">{`Time Spent (hours)`}</Typography.Text>
    //             <Typography.Title className={`m-0`} level={1}>
    //               {timeSpendHours > 0 && timeSpendHours < 1
    //                 ? '< 1'
    //                 : Math.round(timeSpendHours)}
    //             </Typography.Title>
    //           </div>
    //           <div className={styles.iconWrapper}>
    //             <ClockCircleOutlined />
    //           </div>
    //         </div>
    //         <div className={``}></div>
    //       </div>
    //     </Card>
    //   </Col>
    //   <Col span={12} flex={'none'}>
    //     <Card className={styles.statCard}>
    //       <div className={`flex flex-col gap-4 px-4`}>
    //         <div className={`flex items-start gap-4`}>
    //           <div className={`min-w-[150px] flex flex-col gap-4`}>
    //             <Typography.Text type="secondary">{`Words to Improve`}</Typography.Text>
    //             <Typography.Title className={`m-0`} level={1}>
    //               {'number' !== typeof data?.totalFailWord ||
    //               Number.isNaN(data?.totalFailWord)
    //                 ? PLACEHOLDER
    //                 : data?.totalFailWord}
    //             </Typography.Title>
    //           </div>
    //           <div className={styles.iconWrapper}>
    //             <PieChartOutlined />
    //           </div>
    //         </div>
    //         <div className={``}></div>
    //       </div>
    //     </Card>
    //   </Col>
    // </Row>
  )
}
