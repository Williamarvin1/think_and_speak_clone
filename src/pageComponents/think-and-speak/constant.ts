export const moduleName = 'Course Adventure'

export const PracticeStatus = {
  NotStarted: { key: 'NotStarted', label: 'Not Started' },
  InProgress: { key: 'NotOverYet', label: 'In Progress' },
  Completed: { key: 'Practiced', label: 'Completed' },
}

export const TaskStatus = {
  Archived: { key: 'Archived', label: 'Archived' },
  Fail: { key: 'Fail', label: 'Fail' },
  Pass: { key: 'Pass', label: 'Pass' },
  Skip: { key: 'Skip', label: 'Skip' },
}

export const TaskType = {
  Text: { key: 'Text', label: 'Text' },
  Video: { key: 'Video', label: 'Video' },
  Quiz: { key: 'Quiz', label: 'Quiz' },
  External: { key: 'External', label: 'External' },
  Download: { key: 'Download', label: 'Download' },
  Upload: { key: 'Upload', label: 'Upload' },
  Speaking: { key: 'Speaking', label: 'Speaking' },
  DragAndDrop: { key: 'Drag', label: 'Drag and Drop' },
  FillInTheBlank: { key: 'Fill', label: 'Fill in the Blank' },
}

export const QuizType = {
  MC: { key: 'SINGLE_CHOICE', helping: 'Choose only one best answer.' },
  MCS: { key: 'MULTIPLE_CHOICE', helping: 'Choose all best answers.' },
}

export const subtitleLanguages = {
  en: { key: 'eng', lang: 'en', label: 'English' },
}
