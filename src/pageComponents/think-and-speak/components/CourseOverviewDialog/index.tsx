import React from 'react'
import styles from './index.module.scss'
import { Modal } from 'antd'
import CourseOverview from '../CourseOverview'
import { Lesson } from '~/api/call/studentPlatform/callThinkAndSpeakApi'
import { useSelector } from 'react-redux'
import { selectThinkAndSpeak } from '../../slice'
import { useDispatch } from 'react-redux'
import { thinkAndSpeakActions } from '../../slice'

interface CourseOverviewDialogProps {
  lessonListData: Lesson[]
  onLessonSwitch: (lessonId: number, lesson: Lesson) => void
  onTaskSwitch: (task: any, lesson: Lesson) => void
}

const CourseOverviewDialog: React.FC<CourseOverviewDialogProps> = (props) => {
  const { lessonListData, onLessonSwitch, onTaskSwitch } = props

  const dispatch = useDispatch()

  const { courseOverviewDialogProps } = useSelector(selectThinkAndSpeak)

  const { open } = courseOverviewDialogProps

  const handleClose = () => {
    dispatch(
      thinkAndSpeakActions.updateCourseOverviewDialogProps({ open: false }),
    )
  }

  const handleLessonSwitch = (lessonId: number, lesson: Lesson) => {
    onLessonSwitch(lessonId, lesson)
    handleClose()
  }
  const handleTaskSwitch = (task: any, lesson: Lesson) => {
    onTaskSwitch(task, lesson)
    handleClose()
  }

  return (
    <Modal
      className={styles.dialog}
      open={open}
      centered={true}
      closable={true}
      keyboard={false}
      mask={true}
      footer={null}
      title={null}
      onCancel={handleClose}
    >
      <CourseOverview
        lessonListData={lessonListData}
        onLessonSwitch={handleLessonSwitch}
        onTaskSwitch={handleTaskSwitch}
      />
    </Modal>
  )
}
export default CourseOverviewDialog
