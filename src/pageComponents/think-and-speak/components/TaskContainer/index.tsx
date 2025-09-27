import React from 'react'
import dynamic from 'next/dynamic'
import { TaskType } from '../../constant'
import TaskText from '../TaskText'
// import TaskVideo from '../TaskVideo'
const TaskVideo = dynamic(() => import('../TaskVideo'), { ssr: false })
import TaskQuiz from '../TaskQuiz'
import TaskExternal from '../TaskExternal'
// import TaskDownload from '../TaskDownload'
const TaskDownload = dynamic(() => import('../TaskDownload'), { ssr: false })
import TaskUpload from '../TaskUpload'
import TaskSpeaking from '../TaskSpeaking'
import TaskDragAndDrop from '../TaskDragAndDrop'
import { Task } from '~/api/call/studentPlatform/callThinkAndSpeakApi'

export interface TaskContainerProps {
  dataId?: number
  dataObj?: Task
  onAfterSkipTask?: Function
  onAfterNextTask?: Function
}

const TaskContainer = (props: TaskContainerProps) => {
  const { dataId, dataObj, onAfterSkipTask, onAfterNextTask } = props

  return (
    <div className={`w-full h-full overflow-auto`}>
      {dataObj?.type === TaskType.Text.key && (
        <TaskText
          taskId={dataId}
          taskName={dataObj?.name}
          onAfterSkip={onAfterSkipTask}
          onAfterNext={onAfterNextTask}
        />
      )}
      {dataObj?.type === TaskType.Video.key && (
        <TaskVideo
          taskId={dataId}
          taskName={dataObj?.name}
          onAfterSkip={onAfterSkipTask}
          onAfterNext={onAfterNextTask}
        />
      )}
      {dataObj?.type === TaskType.Quiz.key && (
        <TaskQuiz
          taskId={dataId}
          taskName={dataObj?.name}
          onAfterSkip={onAfterSkipTask}
          onAfterNext={onAfterNextTask}
        />
      )}
      {dataObj?.type === TaskType.External.key && (
        <TaskExternal
          taskId={dataId}
          taskName={dataObj?.name}
          onAfterSkip={onAfterSkipTask}
          onAfterNext={onAfterNextTask}
        />
      )}
      {dataObj?.type === TaskType.Download.key && (
        <TaskDownload
          taskId={dataId}
          taskName={dataObj?.name}
          onAfterSkip={onAfterSkipTask}
          onAfterNext={onAfterNextTask}
        />
      )}
      {dataObj?.type === TaskType.Upload.key && (
        <TaskUpload
          taskId={dataId}
          taskName={dataObj?.name}
          onAfterSkip={onAfterSkipTask}
          onAfterNext={onAfterNextTask}
        />
      )}
      {dataObj?.type === TaskType.Speaking.key && (
        <TaskSpeaking
          taskId={dataId}
          taskName={dataObj?.name}
          onAfterSkip={onAfterSkipTask}
          onAfterNext={onAfterNextTask}
        />
      )}
      {dataObj?.type === TaskType.DragAndDrop.key && (
        <TaskDragAndDrop
          taskId={dataId}
          taskName={dataObj?.name}
          onAfterSkip={onAfterSkipTask}
          onAfterNext={onAfterNextTask}
        />
      )}
    </div>
  )
}

export default TaskContainer
