import React, { useEffect, useMemo, useState } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import classNames from 'classnames'
import { message } from 'antd'
import useBreakpoints from '~/hooks/useBreakpoints'
import PageLayout from '~/components/StudentLayout/PageLayout'
import TaskContainer from '../../components/TaskContainer'
import { useDispatch, useSelector } from 'react-redux'
import { selectThinkAndSpeak, thinkAndSpeakActions } from '../../slice'
import {
  useCallGetCourseById,
  useCallGetListLessonByCourse,
  useCallGetListTaskByLesson,
} from '~/api/call/studentPlatform/callThinkAndSpeakApi'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import LessonNavMenu from '../../components/LessonNavMenu'
import CourseOverview from '../../components/CourseOverview'
import { LeftOutlined, UnorderedListOutlined } from '@ant-design/icons'
import CourseOverviewDialog from '../../components/CourseOverviewDialog'
import { useRouter } from 'next/router'
import { TaskType } from '../../constant'

export interface PracticePageProps {
  courseId: string
}

const PracticePage: React.FC<PracticePageProps> = (props) => {
  const { courseId } = props

  const router = useRouter()
  const dispatch = useDispatch()
  const breakpoints = useBreakpoints()

  const { call: callGetCourseById, isLoading: isLoadingGetCourseById } =
    useCallGetCourseById()
  const {
    call: callGetListLessonByCourse,
    isLoading: isLoadingGetListLessonByCourse,
  } = useCallGetListLessonByCourse()
  const {
    call: callGetListTaskByLesson,
    isLoading: isLoadingGetListTaskByLesson,
  } = useCallGetListTaskByLesson()

  const {
    practicingCourseId,
    practicingCourse,
    lessonListData,
    practicingLessonId,
    practicingTaskId,
  } = useSelector(selectThinkAndSpeak)

  const lessonListDataParsedTaskContent = useMemo(() => {
    return lessonListData.map((lesson, index, arr) => ({
      ...lesson,
      taskList: lesson.taskList?.map((task, taskIndex) => {
        let contentObj = null
        try {
          contentObj = JSON.parse(task.content as string)
        } catch (err: any) {
          console.log(
            `lesson.id: ${lesson.id}, task.id: ${task.id}, parse err: ${err.message}`,
          )
          // TODO: report error
        }
        const isLocked = !(
          task.isCompleted ||
          lesson.taskList?.slice(0, taskIndex).every((task) => task.isCompleted)
        )
        return {
          ...task,
          contentObj,
          isLocked,
        }
      }),
      // isLocked: !arr.slice(0, index).every(
      //   (lesson) =>
      //     lesson.isCompleted ||
      //     lesson.taskList?.every((task) => {
      //       let isCompleted = task.isCompleted
      //       if (isCompleted && TaskType.Speaking.key === task.type) {
      //         isCompleted = (task.archivedWords ?? 0) >= (task.wrongWords ?? 0)
      //       }
      //       return isCompleted
      //     }),
      // ),
      isLocked: false,
    }))
  }, [lessonListData])

  const lessonListDataSorted = useMemo(() => {
    return lessonListDataParsedTaskContent.toSorted(
      (a, b) => (a.sort ?? 0) - (b.sort ?? 0),
    )
  }, [lessonListDataParsedTaskContent])

  const currentLessonId = practicingLessonId
  const currentTaskId = practicingTaskId

  const currentLesson = useMemo(() => {
    return lessonListData.find((lesson) => lesson.id === currentLessonId)
  }, [currentLessonId, lessonListData])
  const currentTask = useMemo(() => {
    return currentLesson?.taskList?.find((task) => task.id === currentTaskId)
  }, [currentTaskId, currentLesson])

  const handleBack = () => {
    router.back()
  }

  const handleLessonSwitch = (lessonId: number, lesson: any) => {
    console.log('handleLessonSwitch', lessonId, lesson)
    if (lessonId === currentLessonId) {
      return
    }
    dispatch(
      thinkAndSpeakActions.setState({
        practicingLessonId: lessonId,
        practicingTaskId: null,
      }),
    )
  }

  const handleTaskSwitch = (task: any, lesson: any) => {
    console.log('handleTaskSwitch', task, lesson)
    dispatch(
      thinkAndSpeakActions.setState({
        practicingTaskId: task.id,
        practicingLessonId: lesson.id,
      }),
    )
  }

  const handleAfterFinishTask = async () => {
    if (!currentTaskId || !currentLessonId) {
      return
    }
    // const currentTaskIndex =
    //   currentLesson?.tasks?.findIndex((task) => task.id === currentTaskId) ?? -1
    // let nextTask = currentLesson?.tasks
    //   ?.slice(currentTaskIndex + 1)
    //   ?.filter((task) => 'completed' !== task.status)?.[0]
    // let nextLesson = currentLesson
    // if (!nextTask) {
    //   const currentLessonIndex = lessons.findIndex(
    //     (lesson) => lesson.id === currentLessonId,
    //   )
    //   nextLesson = lessons
    //     .slice(currentLessonIndex + 1)
    //     .filter((lesson) =>
    //       lesson.tasks?.some((task) => 'completed' !== task.status),
    //     )[0]
    //   if (nextLesson) {
    //     nextTask = nextLesson.tasks?.find((task) => 'completed' !== task.status)
    //   }
    // }
    // if (!nextTask || !nextLesson) {
    //   return
    // }
    // setCurrentTaskId(nextTask.id)
    // setCurrentLessonId(nextLesson.id)

    const fetchListLesson = async () => {
      const msgKey = Date.now().toString()
      try {
        const courseId = practicingCourse?.id as number
        const reqData = {
          courseId,
        }
        const result = await callGetListLessonByCourse(reqData)
        console.log('callGetListLessonByCourse', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        const lessonList = data ?? []
        dispatch(thinkAndSpeakActions.setState({ lessonListData: lessonList }))
        dispatch(
          thinkAndSpeakActions.setState({
            practicingLessonId: null,
            practicingTaskId: null,
          }),
        )
      } catch (err: any) {
        console.log('fetchListLesson err', err)
        message.error({
          content: err?.message || `Request failed`,
          key: msgKey,
        })
      }
    }

    fetchListLesson()
  }

  useEffect(() => {
    if (!courseId) {
      return
    }
    dispatch(
      thinkAndSpeakActions.setState({ practicingCourseId: Number(courseId) }),
    )
  }, [courseId, dispatch])

  useEffect(() => {
    const fetchCourse = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = {
          courseId: practicingCourseId as number,
        }
        const result = await callGetCourseById(reqData)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        const course = data ?? {}
        dispatch(thinkAndSpeakActions.setState({ practicingCourse: course }))
      } catch (err: any) {
        console.log('fetchCourse err', err)
        message.error({
          content: err?.message || `Request failed`,
          key: msgKey,
        })
      }
    }

    if (!practicingCourseId) {
      return
    }
    fetchCourse()
  }, [practicingCourseId, dispatch, callGetCourseById])

  useEffect(() => {
    const fetchListLesson = async () => {
      const msgKey = Date.now().toString()
      try {
        const courseId = practicingCourse?.id as number
        const reqData = {
          courseId,
        }
        const result = await callGetListLessonByCourse(reqData)
        console.log('callGetListLessonByCourse', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        const lessonList = data ?? []
        dispatch(thinkAndSpeakActions.setState({ lessonListData: lessonList }))
      } catch (err: any) {
        console.log('fetchListLesson err', err)
        message.error({
          content: err?.message || `Request failed`,
          key: msgKey,
        })
      }
    }

    if (!practicingCourse) {
      return
    }
    fetchListLesson()
  }, [practicingCourse, callGetListLessonByCourse, dispatch])

  useEffect(() => {
    return () => {
      dispatch(thinkAndSpeakActions.clearCoursePracticeState())
    }
  }, [dispatch])

  // decide practicing lesson
  useEffect(() => {
    if (lessonListDataSorted && !practicingLessonId) {
      if (lessonListDataSorted.length <= 0) {
        return
      }
      const lastPracticeLessonIndex = lessonListDataSorted.findIndex(
        (lesson) => lesson.active,
      )
      const lastPracticeLesson = lessonListDataSorted[lastPracticeLessonIndex]
      // if no active lesson, set uncompleted lesson as practicing lesson
      if (!lastPracticeLesson) {
        const nextPracticeLesson = lessonListDataSorted.filter(
          (lesson) =>
            !(
              lesson.isCompleted ||
              lesson?.taskList?.every((task) => task.isCompleted)
            ),
        )[0]
        // if no uncompleted lesson, set last lesson as practicing lesson
        if (nextPracticeLesson) {
          dispatch(
            thinkAndSpeakActions.setState({
              practicingLessonId: nextPracticeLesson.id,
            }),
          )
        } else {
          dispatch(
            thinkAndSpeakActions.setState({
              practicingLessonId:
                lessonListDataSorted[lessonListDataSorted.length - 1].id,
            }),
          )
        }
        return
      }
      // if last practice lesson is not completed, set it as practicing lesson
      if (
        !(
          lastPracticeLesson.isCompleted ||
          lastPracticeLesson?.taskList?.every((task) => task.isCompleted)
        )
      ) {
        dispatch(
          thinkAndSpeakActions.setState({
            practicingLessonId: lastPracticeLesson.id,
          }),
        )
        return
      }
      const nextPracticeLesson = lessonListDataSorted.filter(
        (lesson) =>
          lesson.id !== lastPracticeLesson.id &&
          !(
            lesson.isCompleted ||
            lesson?.taskList?.every((task) => task.isCompleted)
          ),
      )[0]
      // if there is uncompleted lesson, set it as practicing lesson
      if (nextPracticeLesson) {
        dispatch(
          thinkAndSpeakActions.setState({
            practicingLessonId: nextPracticeLesson.id,
          }),
        )
      } else {
        // if no uncompleted lesson, set last lesson as practicing lesson
        dispatch(
          thinkAndSpeakActions.setState({
            practicingLessonId:
              lessonListDataSorted[lessonListDataSorted.length - 1].id,
          }),
        )
      }
    }
  }, [lessonListDataSorted, practicingLessonId, dispatch])

  // decide practicing task
  useEffect(() => {
    const fetchListTask = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = {
          lessonId: practicingLessonId as number,
        }
        const result = await callGetListTaskByLesson(reqData)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        return data
      } catch (err: any) {
        console.log('fetchListTask err', err)
        message.error({
          content: err?.message || `Request failed`,
          key: msgKey,
        })
      }
    }

    if (practicingLessonId && !practicingTaskId) {
      fetchListTask().then((taskList) => {
        if (taskList && taskList.length > 0) {
          const lastPracticeTaskIndex = taskList.findIndex(
            (task) => task.active,
          )
          const lastPracticeTask = taskList[lastPracticeTaskIndex]
          // if no active task, set uncompleted task as practicing task
          if (!lastPracticeTask) {
            const nextPracticeTask = taskList.filter(
              (task) => !task.isCompleted,
            )[0]
            if (nextPracticeTask) {
              // if there is uncompleted task, set it as practicing task
              dispatch(
                thinkAndSpeakActions.setState({
                  practicingTaskId: nextPracticeTask.id,
                }),
              )
            } else {
              // if no uncompleted task, set last task as practicing task
              dispatch(
                thinkAndSpeakActions.setState({
                  practicingTaskId: taskList[taskList.length - 1].id,
                }),
              )
            }
            return
          }
          // if last practice task is not completed, set it as practicing task
          if (!lastPracticeTask.isCompleted) {
            dispatch(
              thinkAndSpeakActions.setState({
                practicingTaskId: lastPracticeTask.id,
              }),
            )
            return
          }
          const nextPracticeTask = taskList.filter(
            (task) => task.id !== lastPracticeTask.id && !task.isCompleted,
          )[0]
          if (nextPracticeTask) {
            // if there is uncompleted task, set it as practicing task
            dispatch(
              thinkAndSpeakActions.setState({
                practicingTaskId: nextPracticeTask.id,
              }),
            )
          } else {
            // if no uncompleted task, set last task as practicing task
            dispatch(
              thinkAndSpeakActions.setState({
                practicingTaskId: taskList[taskList.length - 1].id,
              }),
            )
          }
        }
      })
    }
  }, [callGetListTaskByLesson, dispatch, practicingLessonId, practicingTaskId])

  return (
    <PageLayout
      headerClassName={`bg-[#3695e5] text-white`}
      headerMain={practicingCourse?.name}
      headerHeading={
        <div
          className={classNames(
            stylesButton['btn-menu-header'],
            `w-[28px] min-h-[28px] py-0.5 px-0 text-center`,
          )}
          onClick={handleBack}
        >
          <LeftOutlined />
        </div>
      }
    >
      <div className={styles.page}>
        {/* <div className={styles.pageBg}></div> */}
        <div className={styles.pageContainer}>
          <div className={styles.pageContent}>
            <div className={styles.pageContentMain}>
              <div className={classNames(styles.card, styles.cardPractice)}>
                <div className={styles.cardMain}>
                  <div className={classNames(styles.practice)}>
                    <div className={styles.practiceHeading}>
                      <LessonNavMenu
                        lessonList={lessonListDataSorted}
                        onLessonNavMenuItemClick={handleLessonSwitch}
                      />
                    </div>
                    <div className={styles.practiceMain}>
                      {currentTask && (
                        <TaskContainer
                          key={currentTask.id}
                          dataId={currentTask.id}
                          dataObj={currentTask}
                          onAfterSkipTask={handleAfterFinishTask}
                          onAfterNextTask={handleAfterFinishTask}
                        />
                      )}
                    </div>
                    {/* <div className={styles.practiceTrailing}>asd</div> */}
                  </div>
                </div>
              </div>
            </div>
            {breakpoints.isDesktop && (
              <div className={styles.pageContentTrailing}>
                <div className={styles.sideBar}>
                  <div className={classNames(styles.card, styles.cardInfo)}>
                    <div className={styles.cardMain}>
                      <CourseOverview
                        lessonListData={lessonListDataSorted}
                        onLessonSwitch={handleLessonSwitch}
                        onTaskSwitch={handleTaskSwitch}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        {!breakpoints.isDesktop && (
          <>
            <div className={styles.courseOverviewDialogTriggerWrapper}>
              <div
                className={styles.courseOverviewDialogTrigger}
                onClick={() => {
                  dispatch(
                    thinkAndSpeakActions.updateCourseOverviewDialogProps({
                      open: true,
                    }),
                  )
                }}
              >
                <div className={styles.icon}>
                  <UnorderedListOutlined />
                </div>
                <div className={styles.label}>{`List`}</div>
              </div>
            </div>
            <CourseOverviewDialog
              lessonListData={lessonListDataSorted}
              onLessonSwitch={handleLessonSwitch}
              onTaskSwitch={handleTaskSwitch}
            />
          </>
        )}
        <LoadingOverlay
          isLoading={
            isLoadingGetCourseById ||
            isLoadingGetListLessonByCourse ||
            isLoadingGetListTaskByLesson
          }
        />
      </div>
    </PageLayout>
  )
}

export default PracticePage
