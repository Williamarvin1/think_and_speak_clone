import { useCallback, useMemo, useState } from 'react'
import {
  CourseProgress,
  CourseProgressLesson,
  CourseProgressLessonTaskQuiz,
  CourseProgressLessonTaskSpeaking,
  GetProgressReportClassForSchoolManagerResponse,
  GetProgressReportClassForTeacherManagerResponse,
  LessonProgress,
  ScriptProgress,
  StudentProgress,
  useCallGetProgressReportStudentForTeacherManager,
  WordProgress,
} from '~/api/call/adminPlatform/callSchoolApi'
import * as XLSX from 'xlsx'
import { TaskType } from '~/pageComponents/think-and-speak/constant'
import { validateChineseCharacters } from '~/utils/utils'
import { format, parse, secondsToMinutes } from 'date-fns'
import { timeMode } from '../constant'
import { formatDate } from '~/constant/cmsExercise'
import dayjs from 'dayjs'

export const useExportStudentsAllDataInSchool = (
  school:
    | GetProgressReportClassForSchoolManagerResponse['data']
    | GetProgressReportClassForTeacherManagerResponse['data']
    | null,
  queryTimeMode: string,
  queryExactDate: any,
  queryTimeRangeOption: any,
  placeholder: string,
) => {
  const { call: callGetProgressReportStudent } =
    useCallGetProgressReportStudentForTeacherManager()

  const [isExportingAllData, setIsExportingAllData] = useState(false)

  const queryStartDate = useMemo(() => {
    if (queryTimeMode === timeMode.ExactDate.value && queryExactDate) {
      return queryExactDate
        .set('hour', 0)
        .set('minute', 0)
        .set('second', 0)
        .set('millisecond', 0)
        .format('YYYY-MM-DDTHH:mm:ss')
    }
    if (queryTimeMode === timeMode.TimeRange.value) {
      return queryTimeRangeOption?.data?.startDate as any
    }
    return null
  }, [queryTimeMode, queryExactDate, queryTimeRangeOption])
  const queryEndDate = useMemo(() => {
    if (queryTimeMode === timeMode.ExactDate.value && queryExactDate) {
      return queryExactDate
        .set('hour', 0)
        .set('minute', 0)
        .set('second', 0)
        .set('millisecond', 0)
        .add(1, 'day')
        .format('YYYY-MM-DDTHH:mm:ss')
    }
    if (queryTimeMode === timeMode.TimeRange.value) {
      return null
    }
    return null
  }, [queryTimeMode, queryExactDate])

  const exportAllData = useCallback(() => {
    setIsExportingAllData(true)
    const students = school?.classStudentProgresses ?? []
    const startDate = queryStartDate
    const endDate = queryEndDate
    const fetchAllStudentsDetail = Promise.allSettled(
      students.map((student) => {
        return callGetProgressReportStudent({
          schoolId: null,
          userId: student.userId,
          startDate,
          endDate,
        })
      }),
    )
    fetchAllStudentsDetail
      .then((results) => {
        const wb = XLSX.utils.book_new()
        const columnsOverview = [
          {
            key: 'studentName',
            label: 'Student Name',
            render: (record: any) => {
              const names = [record.lastName, record.firstName].filter((v) => v)
              const isNamesAllChinese = names.every(validateChineseCharacters)
              return isNamesAllChinese
                ? names.join('')
                : names.toReversed().join(' ')
            },
          },
          {
            key: 'completedLesson',
            label: 'Completed Lesson',
            render: (record: any) => {
              return 'number' !== typeof record.practiceLesson ||
                Number.isNaN(record.practiceLesson)
                ? 0
                : record.practiceLesson
            },
          },
          {
            key: 'totalLesson',
            label: 'Total Lesson',
            render: (record: any) => {
              return 'number' !== typeof record.totalLesson ||
                Number.isNaN(record.totalLesson)
                ? 0
                : record.totalLesson
            },
          },
          {
            key: 'averageScore',
            label: 'Average Score',
            render: (record: any) => {
              return 'number' !== typeof record.averageScore ||
                Number.isNaN(record.averageScore)
                ? placeholder
                : record.averageScore
            },
          },
          {
            key: 'accuracyScore',
            label: 'Accuracy Score',
            render: (record: any) => {
              return 'number' !== typeof record.accuracyScore ||
                Number.isNaN(record.accuracyScore)
                ? placeholder
                : record.accuracyScore
            },
          },
          {
            key: 'completenessScore',
            label: 'Completeness Score',
            render: (record: any) => {
              return 'number' !== typeof record.completenessScore ||
                Number.isNaN(record.completenessScore)
                ? placeholder
                : record.completenessScore
            },
          },
          {
            key: 'fluencyScore',
            label: 'Fluency Score',
            render: (record: any) => {
              return 'number' !== typeof record.fluencyScore ||
                Number.isNaN(record.fluencyScore)
                ? placeholder
                : record.fluencyScore
            },
          },
          {
            key: 'intonationScore',
            label: 'Intonation Score',
            render: (record: any) => {
              return 'number' !== typeof record.prosodyScore ||
                Number.isNaN(record.prosodyScore)
                ? placeholder
                : record.prosodyScore
            },
          },
          {
            key: 'passedWords',
            label: 'Passed Words',
            render: (record: any) => {
              return 'number' !== typeof record.passWord ||
                Number.isNaN(record.passWord)
                ? 0
                : record.passWord
            },
          },
          {
            key: 'mispronouncedWords',
            label: 'Mispronounced Words',
            render: (record: any) => {
              return 'number' !== typeof record.totalWord ||
                Number.isNaN(record.totalWord)
                ? 0
                : record.totalWord
            },
          },
          {
            key: 'practiceTimeInPersonalizedScripts',
            label: 'Practice Time In Personalized Scripts (minute)',
            render: (record: any) => {
              const { scriptCostSecond } = record
              if (
                'number' !== typeof scriptCostSecond ||
                Number.isNaN(scriptCostSecond)
              ) {
                return placeholder
              }
              const scriptCostMinute = scriptCostSecond / 60
              if (scriptCostMinute > 0 && scriptCostMinute < 1) {
                return '< 1'
              } else {
                return Math.round(scriptCostSecond / 60)
              }
            },
          },
          {
            key: 'latestPracticeTimeInSpeak',
            label: 'Speak',
            render: (record: any) => {
              const lastPracticeTime = record.speakLastPracticeTime
              let lastPracticeTimeFormatted = placeholder
              try {
                lastPracticeTimeFormatted = format(
                  parse(lastPracticeTime, `yyyy-MM-dd'T'HH:mm:ss`, new Date()),
                  'yyyy-MM-dd HH:mm',
                )
              } catch (err: any) {}
              return lastPracticeTimeFormatted
            },
          },
          {
            key: 'latestPracticeTimeInWord',
            label: 'Word',
            render: (record: any) => {
              const lastPracticeTime = record.wordLastPracticeTime
              let lastPracticeTimeFormatted = placeholder
              try {
                lastPracticeTimeFormatted = format(
                  parse(lastPracticeTime, `yyyy-MM-dd'T'HH:mm:ss`, new Date()),
                  'yyyy-MM-dd HH:mm',
                )
              } catch (err: any) {}
              return lastPracticeTimeFormatted
            },
          },
          {
            key: 'latestPracticeTimeInScript',
            label: 'Script',
            render: (record: any) => {
              const lastPracticeTime = record.scriptLastPracticeTime
              let lastPracticeTimeFormatted = placeholder
              try {
                lastPracticeTimeFormatted = format(
                  parse(lastPracticeTime, `yyyy-MM-dd'T'HH:mm:ss`, new Date()),
                  'yyyy-MM-dd HH:mm',
                )
              } catch (err: any) {}
              return lastPracticeTimeFormatted
            },
          },
          {
            key: 'lastActiveTime',
            label: 'Last Active Time',
            render: (record: any) => {
              const lastActiveTime = record.lastActiveTime
              let lastActiveTimeFormatted = placeholder
              try {
                lastActiveTimeFormatted = format(
                  parse(lastActiveTime, `yyyy-MM-dd'T'HH:mm:ss`, new Date()),
                  'yyyy-MM-dd HH:mm',
                )
              } catch (err: any) {}
              return lastActiveTimeFormatted
            },
          },
        ]
        const columnsOverviewMerged = [
          {
            key: 'lastPracticeTime',
            label: 'Last Practice Time',
            start: columnsOverview.findIndex(({ key }) =>
              key.includes('latestPracticeTime'),
            ),
            end: columnsOverview.findLastIndex(({ key }) =>
              key.includes('latestPracticeTime'),
            ),
          },
        ]
        const dataOverview: any[] = []

        const columnsVideoAdventure = [
          {
            key: 'quizAnswerCorrectly',
            label: '(Quiz) Answer Correctly',
            render: (record: CourseProgressLesson | null) => {
              const tasksQuiz = record?.tasks?.filter(
                (task) => task.type === TaskType.Quiz.key,
              ) as CourseProgressLessonTaskQuiz[]
              const questionCorrect =
                tasksQuiz?.reduce(
                  (acc, task) =>
                    acc +
                    (task.answerReportList?.filter((answer) => answer.isCorrect)
                      .length ?? 0),
                  0,
                ) ?? placeholder
              return questionCorrect
            },
          },
          {
            key: 'quizTotalQuestions',
            label: '(Quiz) Questions',
            render: (record: CourseProgressLesson | null) => {
              const tasksQuiz = record?.tasks?.filter(
                (task) => task.type === TaskType.Quiz.key,
              ) as CourseProgressLessonTaskQuiz[]
              const questionTotal =
                tasksQuiz?.reduce(
                  (acc, task) => acc + (task.totalQuestions ?? 0),
                  0,
                ) ?? placeholder
              return questionTotal
            },
          },
          {
            key: 'quizTriesToAnswerCorrectly',
            label: '(Quiz) Tries to answer correctly',
            render: (record: CourseProgressLesson | null) => {
              const tasksQuiz = record?.tasks?.filter(
                (task) => task.type === TaskType.Quiz.key,
              ) as CourseProgressLessonTaskQuiz[]
              return tasksQuiz
                ?.map((task, index) => {
                  return task.answerReportList
                    ?.toSorted((a, b) => (a.index ?? 0) - (b.index ?? 0))
                    ?.map((answer) => {
                      const tryTimes = answer.tryTimes ?? 0
                      return `Question ${(answer.index ?? 0) + 1}: ${tryTimes}`
                    })
                    .join(', ')
                })
                ?.join('; ')
            },
          },
          {
            key: 'speakingPassedWords',
            label: '(Speaking) Passed Words',
            render: (record: CourseProgressLesson | null) => {
              const tasksSpeaking = record?.tasks?.filter(
                (task) => task.type === TaskType.Speaking.key,
              ) as CourseProgressLessonTaskSpeaking[]
              const archivedWordsNum =
                tasksSpeaking?.reduce(
                  (acc, task) => acc + (task.archivedWordsNum ?? 0),
                  0,
                ) ?? placeholder
              return archivedWordsNum
            },
          },
          {
            key: 'speakingMispronouncedWords',
            label: '(Speaking) Mispronounced Words',
            render: (record: CourseProgressLesson | null) => {
              const tasksSpeaking = record?.tasks?.filter(
                (task) => task.type === TaskType.Speaking.key,
              ) as CourseProgressLessonTaskSpeaking[]
              const wrongWordsNum =
                tasksSpeaking?.reduce(
                  (acc, task) => acc + (task.wrongWordsNum ?? 0),
                  0,
                ) ?? placeholder
              return wrongWordsNum
            },
          },
          {
            key: 'status',
            label: 'Status',
            render: (record: CourseProgressLesson | null) => {
              return record?.isCompleted ? 'Completed' : 'Not completed'
            },
          },
        ]
        const columnsVideoAdventureMerged: any[] = []
        const columnsVideoAdventureMergedLesson: any[] = []
        let dataVideoAdventure: any[] = []

        const columnsConversationRolePlay = [
          {
            key: 'latestPracticeTime',
            label: 'Latest Practice Time',
            render: (record: LessonProgress | null) => {
              let lastPracticeTimeFormatted = ''
              try {
                lastPracticeTimeFormatted = format(
                  parse(
                    record?.lastPracticeTime || '',
                    `yyyy-MM-dd'T'HH:mm:ss`,
                    new Date(),
                  ),
                  'yyyy-MM-dd HH:mm',
                )
              } catch (err: any) {}
              return lastPracticeTimeFormatted || placeholder
            },
          },
          {
            key: 'completionProgress',
            label: 'Completion Progress',
            render: (record: LessonProgress | null) => {
              const practiced = record?.practiceSentence
              const total = record?.totalSentence
              if ('number' !== typeof practiced || 'number' !== typeof total) {
                return placeholder
              }
              const percentValue = (practiced / total) * 100
              const percentText = `${Number.parseInt(percentValue.toString())}%`
              return percentText
            },
          },
          {
            key: 'score',
            label: 'Score',
            render: (record: LessonProgress | null) => {
              if (
                'number' !== typeof record?.averageScore ||
                Number.isNaN(record?.averageScore)
              ) {
                return placeholder
              } else {
                return record?.averageScore
              }
            },
          },
          {
            key: 'fluencyScore',
            label: 'Fluency',
            render: (record: LessonProgress | null) => {
              if (
                'number' !== typeof record?.fluency ||
                Number.isNaN(record?.fluency)
              ) {
                return placeholder
              } else {
                return record?.fluency
              }
            },
          },
          {
            key: 'accuracyScore',
            label: 'Accuracy',
            render: (record: LessonProgress | null) => {
              if (
                'number' !== typeof record?.accuracy ||
                Number.isNaN(record?.accuracy)
              ) {
                return placeholder
              } else {
                return record?.accuracy
              }
            },
          },
          {
            key: 'prosodyScore',
            label: 'Intonation',
            render: (record: LessonProgress | null) => {
              if (
                'number' !== typeof record?.prosody ||
                Number.isNaN(record?.prosody)
              ) {
                return placeholder
              } else {
                return record?.prosody
              }
            },
          },
          {
            key: 'completenessScore',
            label: 'Completeness',
            render: (record: LessonProgress | null) => {
              if (
                'number' !== typeof record?.completeness ||
                Number.isNaN(record?.completeness)
              ) {
                return placeholder
              } else {
                return record?.completeness
              }
            },
          },
          {
            key: 'attempts',
            label: 'Attempts',
            render: (record: LessonProgress | null) => {
              if (
                'number' !== typeof record?.attempts ||
                Number.isNaN(record?.attempts)
              ) {
                return placeholder
              } else {
                return record?.attempts
              }
            },
          },
          {
            key: 'latestScore',
            label: 'Latst Score',
            render: (record: LessonProgress | null) => {
              if (
                'number' !== typeof record?.lastScore ||
                Number.isNaN(record?.lastScore)
              ) {
                return placeholder
              } else {
                return record?.lastScore
              }
            },
          },
          {
            key: 'lowestScore',
            label: 'Lowest Score',
            render: (record: LessonProgress | null) => {
              if (
                'number' !== typeof record?.lowestScore ||
                Number.isNaN(record?.lowestScore)
              ) {
                return placeholder
              } else {
                return record?.lowestScore
              }
            },
          },
          {
            key: 'highestScore',
            label: 'Highest Score',
            render: (record: LessonProgress | null) => {
              if (
                'number' !== typeof record?.highestScore ||
                Number.isNaN(record?.highestScore)
              ) {
                return placeholder
              } else {
                return record?.highestScore
              }
            },
          },
        ]
        const columnsConversationRolePlayMerged: any[] = []
        let dataConversationRolePlay: any[] = []

        const columnsWords = [
          {
            key: 'word',
            label: 'Word',
            render: (record: WordProgress) => {
              return record.vocabulary || placeholder
            },
          },
          {
            key: 'practiceAttempts',
            label: 'Practice Attempts',
            render: (record: WordProgress) => {
              if (
                'number' !== typeof record.attempts ||
                Number.isNaN(record.attempts)
              ) {
                return placeholder
              } else {
                return record.attempts
              }
            },
          },
          {
            key: 'lowestScore',
            label: 'Lowest Score',
            render: (record: WordProgress) => {
              if (
                'number' !== typeof record.lowestScore ||
                Number.isNaN(record.lowestScore)
              ) {
                return placeholder
              } else {
                return record.lowestScore
              }
            },
          },
          {
            key: 'highestScore',
            label: 'Highest Score',
            render: (record: WordProgress) => {
              if (
                'number' !== typeof record.highestScore ||
                Number.isNaN(record.highestScore)
              ) {
                return placeholder
              } else {
                return record.highestScore
              }
            },
          },
          {
            key: 'learningContext',
            label: 'Learning Context',
            render: (record: WordProgress) => {
              return record.sentenceText || placeholder
            },
          },
          {
            key: 'latestPracticeTime',
            label: 'Latest Practice Time',
            render: (record: WordProgress) => {
              let lastPracticeTimeFormatted = ''
              try {
                lastPracticeTimeFormatted = format(
                  parse(
                    record?.lastPracticeTime || '',
                    `yyyy-MM-dd'T'HH:mm:ss`,
                    new Date(),
                  ),
                  'yyyy-MM-dd HH:mm',
                )
              } catch (err: any) {}
              return lastPracticeTimeFormatted || placeholder
            },
          },
        ]
        const columnsWordsMerged: any[] = []
        const dataWords: any[] = []

        const columnsScripts = [
          {
            key: 'script',
            label: 'Script',
            render: (record: ScriptProgress) => {
              return record.scriptName || placeholder
            },
          },
          {
            key: 'practiceAttempts',
            label: 'Practice Attempts',
            render: (record: ScriptProgress) => {
              if (
                'number' !== typeof record.attempts ||
                Number.isNaN(record.attempts)
              ) {
                return placeholder
              } else {
                return record.attempts
              }
            },
          },
          {
            key: 'lowestScore',
            label: 'Lowest Score',
            render: (record: ScriptProgress) => {
              if (
                'number' !== typeof record.lowestScore ||
                Number.isNaN(record.lowestScore)
              ) {
                return placeholder
              } else {
                return record.lowestScore
              }
            },
          },
          {
            key: 'highestScore',
            label: 'Highest Score',
            render: (record: ScriptProgress) => {
              if (
                'number' !== typeof record.highestScore ||
                Number.isNaN(record.highestScore)
              ) {
                return placeholder
              } else {
                return record.highestScore
              }
            },
          },
        ]
        const columnsScriptsMerged: any[] = []
        const dataScripts: any[] = []

        if (columnsOverviewMerged.length) {
          dataOverview.push(
            columnsOverviewMerged.reduce<string[]>((acc, item, index, arr) => {
              const prevColumn = arr[index - 1]
              const prevEnd = prevColumn?.end ?? -1
              acc = [
                ...acc,
                ...Array.from({ length: item.start - prevEnd - 1 }).map(
                  () => '',
                ),
                item.label,
                ...Array.from({ length: item.end - item.start + 1 - 1 }).map(
                  () => '',
                ),
              ]
              return acc
            }, []),
          )
        }
        dataOverview.push(columnsOverview.map(({ label }) => label))

        const videoAdventureCoursesDict: Record<string, any> = {}
        const videoAdventureCourses: { [k: string]: { [k: string]: any }[] }[] =
          []

        const conversationLessonsDict: Record<string, any> = {}
        const conversationLessons: { [k: string]: any }[] = []

        results.forEach((result, resultIndex) => {
          const student = students[resultIndex]
          dataOverview.push(
            columnsOverview.map(({ render }) => render(student)),
          )

          const studentNames = [student.lastName, student.firstName].filter(
            (v) => v,
          )
          const studentNameStr = studentNames.every(validateChineseCharacters)
            ? studentNames.join('')
            : studentNames.toReversed().join(' ')

          // @ts-ignore
          const { statusCode, data, error } = result.value ?? {}
          if (result.status === 'fulfilled' && 200 === statusCode && data) {
            // console.log('valid', result.status, result.value, result.value?.data, student)
            // TODO:

            // gather all courses and lessons
            result.value?.data?.courseProgress?.forEach((course) => {
              if (!videoAdventureCoursesDict[String(course.courseId)]) {
                videoAdventureCoursesDict[String(course.courseId)] = {
                  courseId: course.courseId,
                  courseName: course.courseName,
                  lessonsDict: Object.fromEntries(
                    course.lessons?.map((lesson) => [
                      String(lesson.id),
                      lesson.name,
                    ]) ?? [],
                  ),
                }
              } else {
                course.lessons?.forEach((lesson) => {
                  if (
                    !videoAdventureCoursesDict[String(course.courseId)]
                      .lessonsDict[String(lesson.id)]
                  ) {
                    videoAdventureCoursesDict[
                      String(course.courseId)
                    ].lessonsDict[String(lesson.id)] = lesson.name
                  }
                })
              }
            })

            // gather all conversation lessons
            result.value?.data?.lessonProgress?.forEach((lesson) => {
              if (!conversationLessonsDict[String(lesson.contentId)]) {
                conversationLessonsDict[String(lesson.contentId)] = {
                  lessonId: String(lesson.contentId),
                  lessonName: lesson?.name?.toLowerCase()?.includes('lesson')
                    ? lesson?.name
                    : `${['Lesson', lesson?.sequence].filter((v) => v).join(' ')}: ${lesson?.name}`,
                }
              }
            })

            // words
            let dataColumnsWords: any[] = [
              'Student Name',
              ...columnsWords.map(({ label }) => label),
            ]
            dataWords.push(dataColumnsWords)
            let dataBodyWords: any[][] =
              result.value?.data?.wordProgresses?.length &&
              result.value?.data?.wordProgresses?.length > 0
                ? result.value?.data?.wordProgresses?.map(
                    (word: WordProgress, wordIndex: number) => {
                      return [
                        wordIndex > 0 ? '' : studentNameStr,
                        ...columnsWords.map(({ render }) => render(word)),
                      ]
                    },
                  )
                : [[studentNameStr]]
            dataBodyWords.forEach((data) => dataWords.push(data))
            dataWords.push([])
            // words merged columns
            const prevEndColumnWordsMerged =
              columnsWordsMerged[resultIndex - 1]?.end ?? -1
            columnsWordsMerged.push({
              key: `wordsMerged${student?.userId}`,
              label: studentNameStr,
              start:
                prevEndColumnWordsMerged +
                1 +
                1 + // +1 because of the first line is the columns
                (resultIndex > 0 ? 1 : 0), // +1 because of the empty line between each student
              end:
                prevEndColumnWordsMerged +
                1 +
                1 + // +1 because of the first line is the columns
                (resultIndex > 0 ? 1 : 0) + // +1 because of the empty line between each student
                dataBodyWords.length -
                1,
            })

            // scripts
            let dataColumnsScripts: any[] = [
              'Student Name',
              ...columnsScripts.map(({ label }) => label),
            ]
            dataScripts.push(dataColumnsScripts)
            let dataBodyScripts: any[][] =
              result.value?.data?.scriptProgresses?.length &&
              result.value?.data?.scriptProgresses?.length > 0
                ? result.value?.data?.scriptProgresses?.map(
                    (script: ScriptProgress) => {
                      return [
                        studentNameStr,
                        ...columnsScripts.map(({ render }) => render(script)),
                      ]
                    },
                  )
                : [[studentNameStr]]
            dataBodyScripts.forEach((data) => dataScripts.push(data))
            dataScripts.push([])
            // scripts merged columns
            const prevEndColumnScriptsMerged =
              columnsScriptsMerged[resultIndex - 1]?.end ?? -1
            columnsScriptsMerged.push({
              key: `scriptsMerged${student?.userId}`,
              label: studentNameStr,
              start:
                prevEndColumnScriptsMerged +
                1 +
                1 + // +1 because of the first line is the columns
                (resultIndex > 0 ? 1 : 0), // +1 because of the empty line between each student
              end:
                prevEndColumnScriptsMerged +
                1 +
                1 + // +1 because of the first line is the columns
                (resultIndex > 0 ? 1 : 0) + // +1 because of the empty line between each student
                dataBodyScripts.length -
                1,
            })
          } else {
            // console.log('invalid', result.status, result.reason, student)
            // TODO:
          }
        })
        // gather all courses and lessons
        Object.values(videoAdventureCoursesDict).forEach((course) => {
          videoAdventureCourses.push({
            courseId: course.courseId,
            courseName: course.courseName,
            lessons: Object.entries(course.lessonsDict).map(
              ([lessonId, lessonName]) => ({
                lessonId: lessonId,
                lessonName: lessonName,
              }),
            ),
          })
        })
        // make up merged columns for courses and lessons
        let lessonCount = 0
        videoAdventureCourses.forEach((course, courseIndex) => {
          columnsVideoAdventureMerged.push({
            key: `videoAdventureMergedCourse${courseIndex}`,
            dataId: course.courseId,
            label: course.courseName,
            start: lessonCount * columnsVideoAdventure.length + 1, // +1 because of the first column is the student name
            end: 0,
          })
          course.lessons?.forEach((lesson, lessonIndex) => {
            columnsVideoAdventureMergedLesson.push({
              key: `videoAdventureMergedLesson${courseIndex}-${lessonIndex}`,
              dataId: lesson.lessonId,
              label: lesson.lessonName,
              start: lessonCount * columnsVideoAdventure.length + 1, // +1 because of the first column is the student name
              end:
                lessonCount * columnsVideoAdventure.length +
                columnsVideoAdventure.length -
                1 +
                1, // +1 because of the first column is the student name
            })
            lessonCount += 1
          })
          columnsVideoAdventureMerged[
            columnsVideoAdventureMerged.length - 1
          ].end = lessonCount * columnsVideoAdventure.length - 1 + 1 // +1 because of the first column is the student name
        })
        // add columns to data
        if (columnsVideoAdventureMerged.length) {
          dataVideoAdventure.push([
            'Course',
            ...columnsVideoAdventureMerged.reduce<string[]>(
              (acc, item, index, arr) => {
                const prevColumn = arr[index - 1]
                const prevEnd = prevColumn?.end ?? (index === 0 ? 0 : -1)
                acc = [
                  ...acc,
                  ...Array.from({ length: item.start - prevEnd - 1 }).map(
                    () => '',
                  ),
                  item.label,
                  ...Array.from({
                    length: item.end - item.start + 1 - 1,
                  }).map(() => ''),
                ]
                return acc
              },
              [],
            ),
          ])
        }
        if (columnsVideoAdventureMergedLesson.length) {
          dataVideoAdventure.push([
            'Lesson',
            ...columnsVideoAdventureMergedLesson.reduce<string[]>(
              (acc, item, index, arr) => {
                const prevColumn = arr[index - 1]
                const prevEnd = prevColumn?.end ?? (index === 0 ? 0 : -1)
                acc = [
                  ...acc,
                  ...Array.from({ length: item.start - prevEnd - 1 }).map(
                    () => '',
                  ),
                  item.label,
                  ...Array.from({
                    length: item.end - item.start + 1 - 1,
                  }).map(() => ''),
                ]
                return acc
              },
              [],
            ),
          ])
        }
        let dataColumnsVideoAdventure: any[] = ['Student Name']
        let dataBodyVideoAdventure: any[][] = students.map((student) => {
          const names = [student.lastName, student.firstName].filter((v) => v)
          const nameStr = names.every(validateChineseCharacters)
            ? names.join('')
            : names.toReversed().join(' ')
          return [nameStr]
        })
        columnsVideoAdventureMergedLesson.forEach(
          (columnLesson, columnLessonIndex) => {
            dataColumnsVideoAdventure = [
              ...dataColumnsVideoAdventure,
              ...columnsVideoAdventure.map(({ label }) => label),
            ]
            dataBodyVideoAdventure.forEach((_, studentIndex) => {
              const studentData =
                // @ts-ignore
                results[studentIndex].value?.data?.courseProgress
              const lessons = studentData.reduce(
                (acc: CourseProgressLesson[], course: CourseProgress) => {
                  return [...acc, ...(course?.lessons ?? [])]
                },
                [],
              )
              const lesson = lessons.find(
                (lesson: CourseProgressLesson) =>
                  columnLesson.dataId === String(lesson.id),
              )
              dataBodyVideoAdventure[studentIndex] = [
                ...dataBodyVideoAdventure[studentIndex],
                ...columnsVideoAdventure.map(({ render }) => render(lesson)),
              ]
            })
          },
        )
        dataVideoAdventure = [
          ...dataVideoAdventure,
          dataColumnsVideoAdventure,
          ...dataBodyVideoAdventure,
        ]

        // gather all conversation lessons
        Object.values(conversationLessonsDict).forEach((lesson) => {
          conversationLessons.push(lesson)
        })
        // make up merged columns for conversation lessons
        let lessonConversationCount = 0
        conversationLessons.forEach((lesson, lessonIndex) => {
          columnsConversationRolePlayMerged.push({
            key: `conversationRolePlayMergedLesson${lessonIndex}`,
            dataId: lesson.lessonId,
            label: lesson.lessonName,
            start:
              lessonConversationCount * columnsConversationRolePlay.length + 1, // +1 because of the first column is the student name
            end:
              lessonConversationCount * columnsConversationRolePlay.length +
              columnsConversationRolePlay.length -
              1 +
              1, // +1 because of the first column is the student name
          })
          lessonConversationCount += 1
        })
        // add columns to data
        if (columnsConversationRolePlayMerged.length) {
          dataConversationRolePlay.push([
            'Lesson',
            ...columnsConversationRolePlayMerged.reduce<string[]>(
              (acc, item, index, arr) => {
                const prevColumn = arr[index - 1]
                const prevEnd = prevColumn?.end ?? (index === 0 ? 0 : -1)
                acc = [
                  ...acc,
                  ...Array.from({ length: item.start - prevEnd - 1 }).map(
                    () => '',
                  ),
                  item.label,
                  ...Array.from({
                    length: item.end - item.start + 1 - 1,
                  }).map(() => ''),
                ]
                return acc
              },
              [],
            ),
          ])
        }
        let dataColumnsConversationRolePlay: any[] = ['Student Name']
        let dataBodyConversationRolePlay: any[][] = students.map((student) => {
          const names = [student.lastName, student.firstName].filter((v) => v)
          const nameStr = names.every(validateChineseCharacters)
            ? names.join('')
            : names.toReversed().join(' ')
          return [nameStr]
        })
        columnsConversationRolePlayMerged.forEach(
          (columnLesson, columnLessonIndex) => {
            dataColumnsConversationRolePlay = [
              ...dataColumnsConversationRolePlay,
              ...columnsConversationRolePlay.map(({ label }) => label),
            ]
            dataBodyConversationRolePlay.forEach((_, studentIndex) => {
              const studentData =
                // @ts-ignore
                results[studentIndex].value?.data?.lessonProgress
              const lesson = studentData.find(
                (lesson: LessonProgress) =>
                  columnLesson.dataId === String(lesson.contentId),
              )
              dataBodyConversationRolePlay[studentIndex] = [
                ...dataBodyConversationRolePlay[studentIndex],
                ...columnsConversationRolePlay.map(({ render }) =>
                  render(lesson),
                ),
              ]
            })
          },
        )
        dataConversationRolePlay = [
          ...dataConversationRolePlay,
          dataColumnsConversationRolePlay,
          ...dataBodyConversationRolePlay,
        ]

        const wsOverview = XLSX.utils.aoa_to_sheet(dataOverview)
        wsOverview['!merges'] = columnsOverviewMerged.map((item) => {
          return { s: { r: 0, c: item.start }, e: { r: 0, c: item.end } }
        })
        XLSX.utils.book_append_sheet(wb, wsOverview, 'Overview')

        const wsVideoAdventure = XLSX.utils.aoa_to_sheet(dataVideoAdventure)
        wsVideoAdventure['!merges'] = [
          ...columnsVideoAdventureMerged.map((item) => {
            return { s: { r: 0, c: item.start }, e: { r: 0, c: item.end } }
          }),
          ...columnsVideoAdventureMergedLesson.map((item) => {
            return { s: { r: 1, c: item.start }, e: { r: 1, c: item.end } }
          }),
        ]
        XLSX.utils.book_append_sheet(wb, wsVideoAdventure, 'Course Adventure')

        const wsConversationRolePlay = XLSX.utils.aoa_to_sheet(
          dataConversationRolePlay,
        )
        wsConversationRolePlay['!merges'] = [
          ...columnsConversationRolePlayMerged.map((item) => {
            return { s: { r: 0, c: item.start }, e: { r: 0, c: item.end } }
          }),
        ]
        XLSX.utils.book_append_sheet(
          wb,
          wsConversationRolePlay,
          'Conversation Role Play',
        )

        const wsWords = XLSX.utils.aoa_to_sheet(dataWords)
        wsWords['!merges'] = columnsWordsMerged.map((item) => {
          return { s: { r: item.start, c: 0 }, e: { r: item.end, c: 0 } }
        })
        XLSX.utils.book_append_sheet(wb, wsWords, 'Words')

        const wsScripts = XLSX.utils.aoa_to_sheet(dataScripts)
        wsScripts['!merges'] = columnsScriptsMerged.map((item) => {
          return { s: { r: item.start, c: 0 }, e: { r: item.end, c: 0 } }
        })
        XLSX.utils.book_append_sheet(wb, wsScripts, 'Scripts')

        const filenameSegments = [
          school?.school?.name || 'NoSchool',
          school?.schoolClass?.name || 'AllClass',
        ]
        if (queryTimeMode === timeMode.ExactDate.value && queryExactDate) {
          filenameSegments.push(
            timeMode.ExactDate.label,
            queryExactDate.format('YYYY-MM-DD'),
          )
        }
        if (queryTimeMode === timeMode.TimeRange.value) {
          filenameSegments.push(
            timeMode.TimeRange.label,
            queryTimeRangeOption?.value,
            format(
              parse(
                queryTimeRangeOption?.data?.startDate as any,
                formatDate,
                new Date(),
              ),
              'yyyy-MM-dd',
            ),
            format(new Date(), 'yyyy-MM-dd'),
          )
        }
        const filename = filenameSegments
          .filter((v) => v)
          .join('_')
          .concat('.xlsx')
        console.log('filename', filename)
        XLSX.writeFile(wb, filename)
      })
      .finally(() => {
        setIsExportingAllData(false)
      })
  }, [
    school?.classStudentProgresses,
    school?.school?.name,
    school?.schoolClass?.name,
    queryTimeMode,
    queryExactDate,
    queryTimeRangeOption,
    queryStartDate,
    queryEndDate,
    callGetProgressReportStudent,
    placeholder,
  ])

  return {
    isExportingAllData,
    exportAllData,
  }
}
