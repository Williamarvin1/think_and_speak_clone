import React, { useMemo, useState, useRef, useEffect } from 'react'
import styles from './index.module.scss'
import classNames from 'classnames'
import { Lesson } from '~/api/call/studentPlatform/callThinkAndSpeakApi'
import { TaskType } from '../../constant'
import IconTaskText from '../../assets/icons/IconTaskText'
import IconTaskVideo from '../../assets/icons/IconTaskVideo'
import IconTaskQuiz from '../../assets/icons/IconTaskQuiz'
import IconTaskDownload from '../../assets/icons/IconTaskDownload'
import IconTaskSpeaking from '../../assets/icons/IconTaskSpeaking'
import { useSelector } from 'react-redux'
import { selectThinkAndSpeak } from '../../slice'
import { Form, Select, Progress, Tooltip } from 'antd'
import {
  CheckCircleFilled,
  CaretUpFilled,
  CheckOutlined,
  ExclamationOutlined,
  ExclamationCircleOutlined,
  ExclamationCircleFilled,
} from '@ant-design/icons'
import { capitalize, upperCase } from 'lodash'
import { secondsToMinutes } from 'date-fns'

export interface CourseOverviewProps {
  lessonListData: Lesson[]
  onLessonSwitch: (lessonId: number, lesson: any) => void
  onTaskSwitch: (task: any, lesson: any) => void
}

const CourseOverview: React.FC<CourseOverviewProps> = (props) => {
  const { lessonListData, onLessonSwitch, onTaskSwitch } = props

  const [formSearchLesson] = Form.useForm()

  const { practicingCourse, practicingLessonId, practicingTaskId } =
    useSelector(selectThinkAndSpeak)

  const currentLessonId = practicingLessonId
  const currentTaskId = practicingTaskId

  const elemSidebarMainRef = useRef<HTMLDivElement>(null)

  const [collapsedLessonIds, setCollapsedLessonIds] = useState<number[]>([])

  const courseName = practicingCourse?.name
  const lessonListCompleted = useMemo(
    () => lessonListData?.filter((lesson) => lesson.isCompleted),
    [lessonListData],
  )
  const taskCompleted = useMemo(() => {
    return lessonListData.reduce((acc, lesson) => {
      return (
        acc + (lesson.taskList?.filter((task) => task.isCompleted)?.length ?? 0)
      )
    }, 0)
  }, [lessonListData])
  const taskTotal = useMemo(() => {
    return lessonListData.reduce((acc, lesson) => {
      return acc + (lesson.taskList?.length ?? 0)
    }, 0)
  }, [lessonListData])
  const lessonProgress = Math.round((taskCompleted / taskTotal) * 100)

  const optionsLessonSearch = useMemo(
    () =>
      lessonListData.map((lesson, index, arr) => {
        const isLessonLocked = lesson.isLocked
        const lessonTitle = [lesson.shortName, lesson.name]
          .filter((v) => v)
          .map((v) => capitalize(v))
          .join(' - ')
        return {
          label: lessonTitle + (isLessonLocked ? ' (Locked)' : ''),
          value: lesson.id,
          disabled: currentLessonId === lesson.id || isLessonLocked,
        }
      }),
    [lessonListData, currentLessonId],
  )

  const handleFormSearchLessonValuesChange = (
    changedValues: any,
    allValues: any,
  ) => {
    console.log('handleFormSearchLessonValuesChange', changedValues, allValues)
    if (changedValues.search) {
      const lessonItem = lessonListData.find(
        (lesson) => lesson.id === Number(changedValues.search),
      )
      if (lessonItem && lessonItem.id !== currentLessonId) {
        onLessonSwitch(lessonItem.id as number, lessonItem)
        formSearchLesson.setFieldsValue({ search: null })
      }
    }
  }

  const handleLessonProgressMenuCollapse = (item: any) => {
    console.log('handleLessonProgressMenuCollapse', item)
    setCollapsedLessonIds((prev) => {
      if (prev.includes(item.id)) {
        return prev.filter((id) => id !== item.id)
      }
      return [...prev, item.id]
    })
  }

  // keep lesson in view when change lesson
  useEffect(() => {
    if (!currentLessonId) {
      return
    }
    const elemSidebarMain = elemSidebarMainRef.current
    if (elemSidebarMain) {
      const lessonItem = elemSidebarMain.querySelector(
        `[data-id="${currentLessonId}"]`,
      )
      if (!lessonItem) {
        return
      }
      lessonItem.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
  }, [currentLessonId])

  return (
    <div className={classNames(styles.courseOverview)}>
      <div className={styles.courseOverviewHeading}>
        <div className={styles.courseInfo}>
          <div className={styles.courseInfoTitle}>{courseName}</div>
          <div className={styles.courseInfoProgress}>
            <div className={styles.courseInfoProgressBar}>
              <Progress
                percent={lessonProgress}
                type="line"
                showInfo={false}
                // strokeColor="#31D05B"
                // trailColor="#D9D9D9"
              />
            </div>
            <div className={styles.courseInfoProgressText}>
              {lessonProgress}% Completed
            </div>
          </div>
        </div>
        <div className={styles.lessonSearchForm}>
          <Form
            form={formSearchLesson}
            onValuesChange={handleFormSearchLessonValuesChange}
          >
            <Form.Item name="search" noStyle>
              <Select
                placeholder="Select based on level"
                showSearch
                allowClear
                options={optionsLessonSearch}
              />
            </Form.Item>
          </Form>
        </div>
      </div>
      <div className={styles.courseOverviewMain} ref={elemSidebarMainRef}>
        <div className={styles.lessonProgressMenu}>
          {lessonListData.map((lesson) => {
            // const isLessonCompleted = false
            const taskCompleted =
              lesson.taskList?.filter((task) => task.isCompleted)?.length ?? 0
            const taskTotal = lesson.taskList?.length ?? 0
            const isTasksCollapsed = collapsedLessonIds.includes(
              lesson.id as number,
            )
            const isLessonCompleted =
              taskCompleted === taskTotal && taskTotal > 0
            const isLessonLocked = lesson.isLocked

            // const shortNameBySeparator =
            //   lesson.name?.split(/[:-]/)[0] ?? ''
            // const isSeparatorExist =
            //   shortNameBySeparator !== lesson.name
            // const separator = lesson.name?.slice(
            //   shortNameBySeparator.length,
            //   shortNameBySeparator.length + 1,
            // )
            // const isSeparatorBeforeSpace =
            //   lesson.name?.slice(
            //     shortNameBySeparator.length - 1,
            //     shortNameBySeparator.length,
            //   ) === ' '
            // const isSeparatorAfterSpace =
            //   lesson.name?.slice(
            //     shortNameBySeparator.length + 1,
            //     shortNameBySeparator.length + 2,
            //   ) === ' '
            // const shortName = capitalize(
            //   isSeparatorExist
            //     ? shortNameBySeparator
            //     : lesson.name?.split(/\s+/)[0],
            // )
            const lessonTitle = [lesson.shortName, lesson.name]
              .filter((v) => v)
              .map((v) => capitalize(v))
              .join(' - ')

            return (
              <React.Fragment key={lesson.id}>
                <div
                  className={styles.lessonProgressMenuItem}
                  data-id={lesson.id}
                >
                  <div className={styles.lessonProgressMenuItemInfo}>
                    <div className={styles.layout}>
                      <div className={styles.heading}>
                        <CheckCircleFilled
                          className={classNames(styles.icon, {
                            [styles.active]: isLessonCompleted,
                          })}
                        />
                      </div>
                      <div className={styles.main}>
                        <div className={styles.lessonProgressMenuItemInfoTitle}>
                          {lessonTitle}
                        </div>
                      </div>
                      <div className={styles.trailing}>
                        <div
                          className={styles.lessonProgressMenuItemInfoAction}
                          onClick={() =>
                            handleLessonProgressMenuCollapse(lesson)
                          }
                        >
                          <div className={``}>
                            {taskCompleted}/{taskTotal}
                          </div>
                          <div
                            className={classNames(
                              styles.lessonProgressMenuItemInfoActionIcon,
                            )}
                            style={{
                              transform: !isTasksCollapsed
                                ? 'rotateX(180deg)'
                                : '',
                            }}
                          >
                            <CaretUpFilled />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  {!isTasksCollapsed &&
                    (lesson.taskList?.length as number) > 0 && (
                      <div className={styles.lessonProgressMenuItemTaskList}>
                        {lesson.taskList?.map((task) => {
                          const isTaskCompleted = task.isCompleted
                          const isTaskLocked = task.isLocked
                          const isActive = currentTaskId === task.id
                          // const taskTitle = isSeparatorExist
                          //   ? shortName +
                          //     (isSeparatorBeforeSpace
                          //       ? ' '
                          //       : '') +
                          //     separator +
                          //     (isSeparatorAfterSpace ? ' ' : '') +
                          //     capitalize(task.name)
                          //   : capitalize(task.name)
                          const taskTitle = capitalize(task.name)
                          const isLocked = isLessonLocked || isTaskLocked
                          const isTaskSpeaking =
                            TaskType.Speaking.key === task.type
                          const isTaskSpeakingCompleted =
                            task.isCompleted &&
                            (task.archivedWords ?? 0) >= (task.wrongWords ?? 0)
                          return (
                            <React.Fragment key={task.id}>
                              <Tooltip
                                title={
                                  isLocked
                                    ? isLessonLocked
                                      ? `Unlock this lesson by completing all tasks in the earlier ones — keep going!`
                                      : `Great work! Finish the previous task to unlock this one.`
                                    : isTaskSpeaking
                                      ? isTaskSpeakingCompleted
                                        ? isActive
                                          ? ''
                                          : `Click to review`
                                        : `Almost there! Click Word List to review and master all your mispronounced words to complete this task.`
                                      : isActive
                                        ? ''
                                        : isTaskCompleted
                                          ? 'Click to review'
                                          : `Click to start`
                                }
                              >
                                <div
                                  className={classNames(
                                    styles.lessonProgressMenuItemTaskItem,
                                    {
                                      [styles.active]: isActive,
                                      [styles.disabled]: isLocked,
                                    },
                                  )}
                                  onClick={() =>
                                    !isLocked && onTaskSwitch(task, lesson)
                                  }
                                >
                                  <div
                                    className={
                                      styles.lessonProgressMenuItemTaskItemTitle
                                    }
                                  >
                                    <div className={styles.text}>
                                      {taskTitle}
                                    </div>
                                    {(isTaskSpeaking
                                      ? isTaskSpeakingCompleted
                                      : isTaskCompleted) && (
                                      <div className={styles.icon}>
                                        <CheckOutlined />
                                      </div>
                                    )}
                                    {isTaskSpeaking &&
                                      isTaskCompleted &&
                                      !isTaskSpeakingCompleted && (
                                        <div className={styles.icon}>
                                          <ExclamationCircleFilled />
                                        </div>
                                      )}
                                  </div>
                                  <div
                                    className={
                                      styles.lessonProgressMenuItemTaskItemType
                                    }
                                  >
                                    {TaskType.Text.key === task.type && (
                                      <>
                                        <div className={styles.icon}>
                                          <IconTaskText />
                                        </div>
                                        <div className={styles.text}>
                                          {upperCase(TaskType.Text.label)}
                                        </div>
                                      </>
                                    )}
                                    {TaskType.Video.key === task.type && (
                                      <>
                                        <div className={styles.icon}>
                                          <IconTaskVideo />
                                        </div>
                                        <div className={styles.text}>
                                          {upperCase(TaskType.Video.label)} (
                                          {secondsToMinutes(
                                            task.contentObj?.duration,
                                          )}{' '}
                                          MIN)
                                        </div>
                                      </>
                                    )}
                                    {TaskType.Quiz.key === task.type && (
                                      <>
                                        <div className={styles.icon}>
                                          <IconTaskQuiz />
                                        </div>
                                        <div className={styles.text}>
                                          {upperCase(TaskType.Quiz.label)} (
                                          {task.contentObj?.length ?? 0}{' '}
                                          QUESTIONS)
                                        </div>
                                      </>
                                    )}
                                    {TaskType.External.key === task.type && (
                                      <>
                                        <div className={styles.icon}>
                                          <IconTaskQuiz />
                                        </div>
                                        <div className={styles.text}>
                                          {task.contentObj?.externalType
                                            ? upperCase(
                                                task.contentObj.externalType,
                                              )
                                            : upperCase(
                                                TaskType.External.label,
                                              )}
                                        </div>
                                      </>
                                    )}
                                    {TaskType.Download.key === task.type && (
                                      <>
                                        <div className={styles.icon}>
                                          <IconTaskDownload />
                                        </div>
                                        <div className={styles.text}>
                                          {upperCase(TaskType.Download.label)}
                                        </div>
                                      </>
                                    )}
                                    {TaskType.Speaking.key === task.type && (
                                      <>
                                        <div className={styles.icon}>
                                          <IconTaskSpeaking />
                                        </div>
                                        <div
                                          className={classNames(
                                            styles.text,
                                            `flex-auto`,
                                          )}
                                        >
                                          {upperCase(TaskType.Speaking.label)}
                                        </div>
                                        {isTaskCompleted && (
                                          <Tooltip
                                            title={`Passed / Mispronounced`}
                                          >
                                            <div
                                            // className={`py-1 px-3 rounded-full bg-gray-50 hover:bg-gray-200 transition:all 0.2s ease-out`}
                                            >
                                              Words:{' '}
                                              {task.wrongWords
                                                ? `${task.archivedWords ?? 0}/${task.wrongWords ?? 0}`
                                                : 0}
                                            </div>
                                          </Tooltip>
                                        )}
                                      </>
                                    )}
                                    {TaskType.Upload.key === task.type && (
                                      <>
                                        <div className={styles.icon}>
                                          <IconTaskDownload />
                                        </div>
                                        <div className={styles.text}>
                                          {upperCase(TaskType.Upload.label)}
                                        </div>
                                      </>
                                    )}
                                    {TaskType.DragAndDrop.key === task.type && (
                                      <>
                                        <div className={styles.icon}>
                                          <IconTaskQuiz />
                                        </div>
                                        <div className={styles.text}>
                                          {upperCase(
                                            TaskType.DragAndDrop.label,
                                          )}
                                        </div>
                                      </>
                                    )}
                                    {TaskType.FillInTheBlank.key ===
                                      task.type && (
                                      <>
                                        <div className={styles.icon}>
                                          <IconTaskQuiz />
                                        </div>
                                        <div className={styles.text}>
                                          {upperCase(
                                            TaskType.FillInTheBlank.label,
                                          )}
                                        </div>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </Tooltip>
                            </React.Fragment>
                          )
                        })}
                      </div>
                    )}
                </div>
              </React.Fragment>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default CourseOverview
