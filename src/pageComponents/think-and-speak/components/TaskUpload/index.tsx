import React from 'react'

export interface TaskUploadProps {
  taskId?: number
  taskName?: string
  onAfterSkip?: Function
  onAfterNext?: Function
}

const TaskUpload = (props: TaskUploadProps) => {
  const { taskId, taskName, onAfterSkip, onAfterNext } = props

  return <div className={``}>upload</div>
}

export default TaskUpload
