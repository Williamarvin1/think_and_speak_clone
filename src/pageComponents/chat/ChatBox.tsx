import dynamic from 'next/dynamic'
import { useDispatch } from 'react-redux'
import styles from './ChatBox.module.scss'
import ChatDialogue from './ChatDialogue'
// import ChatFooter from './ChatFooter'
// const ChatFooter = dynamic(() => import('./ChatFooter'), { ssr: false })
const ChatFooter = dynamic(() => import('./ChatFooterWithOriginalRecorder'), {
  ssr: false,
})
import WelcomeDialog from '~/components/Dialog/WelcomeDialog'
import IndividualSpeakAssessDialog from '~/components/Dialog/IndividualSpeakAssessDialog'
import { useSelector } from 'react-redux'
import {
  exerciseAction,
  selectHalfwayDialog,
  selectExercise,
  selectLessonContent,
  selectWelcomeDialog,
  useSelectIsPracticeDone,
} from '~/redux/exercise/slice'
import LessonResult from './LessonResult'
import HalfWayEncourageDialog from '~/components/Dialog/HalfWayEncourageDialog'
import { useEffect, useRef } from 'react'
import { LeftOutlined } from '@ant-design/icons'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import PreviewControlVisible from '~/components/StudentLayout/PreviewControlVisible'
import useBreakpoints from '~/hooks/useBreakpoints'
import classNames from 'classnames'
import { message } from 'antd'
import { useCallClearLessonPractice } from '~/api/call/speakExercise/callSpeakExerciseApi'
import PracticeAgainDialog from '~/components/Dialog/PracticeAgainDialog'
import { RoutePatterns } from '~/constant/app'
import { useRouter } from 'next/router'
const WordPracticeDialog = dynamic(() => import('./WordPracticeDialog'), {
  ssr: false,
})

interface ChatBoxProps {
  className?: string
  insideThinkAndSpeak?: boolean
  alwaysHideHeader?: boolean
  alwaysHideFooter?: boolean
  onPracticeDone?: Function
  onPracticeAgain?: Function
  customNextAction?: Function | null
}

const ChatBox: React.FC<ChatBoxProps> = (props) => {
  const {
    className,
    insideThinkAndSpeak,
    alwaysHideHeader,
    alwaysHideFooter,
    customNextAction,
    onPracticeDone,
    onPracticeAgain,
  } = props

  const breakpoints = useBreakpoints()
  const dispatch = useDispatch()
  const router = useRouter()

  const { callClearLessonPractice } = useCallClearLessonPractice()

  // const [welcomeModalOpen, setWelcomeModalOpen] = useState(false)
  const welcomeDialogOpen = useSelector(selectWelcomeDialog).open
  const halfwayDialogOpen = useSelector(selectHalfwayDialog).open

  const lessonContent = useSelector(selectLessonContent)
  const lessonContentId = lessonContent?.id
  const overallSpeakAssessDialogOpen =
    useSelector(selectExercise).overallSpeakAssessDialog.open
  const { initialProcessControlCompleted } = useSelector(selectExercise)
  const isPracticeDone = useSelectIsPracticeDone()
  const isPracticeOnGoingRef = useRef(false)

  const { isPreviewing } = useSelector(selectAppStudentPlatform)

  // const [showPracticeAgainDialog, setShowPracticeAgainDialog] = useState(false)
  const { practiceAgainDialog } = useSelector(selectExercise)
  const showPracticeAgainDialog = practiceAgainDialog.open

  const isAppFramedIn = !insideThinkAndSpeak

  useEffect(() => {
    // console.log(
    //   'useEffect',
    //   ...[dispatch, initialProcessControlCompleted, lessonContent],
    // )
    if (!lessonContent || initialProcessControlCompleted) {
      return
    }
    const lessonResult = lessonContent.result
    const lessonSentences = lessonContent.sentences
    const hasPracticed =
      lessonResult ||
      (Array.isArray(lessonSentences) &&
        lessonSentences.some(
          (sentence) => 'Student' === sentence.lessonRole && sentence.result,
        ))
    // 如果已经做过至少一段练习或者课程完成，不显示对话框
    // console.log('hasPracticed', hasPracticed)
    if (!hasPracticed && !isPreviewing) {
      setTimeout(() => {
        // setWelcomeModalOpen(true)
        dispatch(exerciseAction.toggleWelcomeDialog(true))
        // dispatch(exerciseAction.toggleHalfwayDialog(true))
        // dispatch(exerciseAction.toggleIndividualSpeakAssessDialog(true))
        dispatch(
          exerciseAction.setState({ initialProcessControlCompleted: true }),
        )
      }, 1500)
      return
    }
    // continue on student practice stopped
    if (Array.isArray(lessonSentences)) {
      const firstStudentSentenceIndex = lessonSentences.findIndex(
        (sentence) => 'Student' === sentence.lessonRole,
      )
      const lastPracticedStudentSentenceIndex = lessonSentences.findLastIndex(
        (sentence) => 'Student' === sentence.lessonRole && sentence.result,
      )
      const toShowSentenceIndex =
        -1 === lastPracticedStudentSentenceIndex
          ? firstStudentSentenceIndex
          : isPreviewing
            ? lastPracticedStudentSentenceIndex
            : lastPracticedStudentSentenceIndex + 1
      const restSentences = lessonSentences.slice(toShowSentenceIndex)
      // console.log(
      //   lessonSentences,
      //   lastPracticedStudentSentenceIndex,
      //   lessonSentences[lastPracticedStudentSentenceIndex],
      //   restSentences,
      // )

      // if no rest sentences, means practice done
      dispatch(
        exerciseAction.updateCurrentSentence({
          id:
            restSentences[0]?.sequence ||
            lessonSentences[lastPracticedStudentSentenceIndex].sequence,
        }),
      )
      dispatch(
        exerciseAction.setState({ initialProcessControlCompleted: true }),
      )
    }
  }, [dispatch, initialProcessControlCompleted, lessonContent, isPreviewing])

  useEffect(() => {
    if (!lessonContent) {
      return
    }
    if (isPracticeDone) {
      // if (isPracticeOnGoingRef.current) {
      //   isPracticeOnGoingRef.current = false
      onPracticeDone?.()
    }
    // } else {
    //   isPracticeOnGoingRef.current = true
    // }
  }, [lessonContent, isPracticeDone, onPracticeDone])

  const handleStartLesson = () => {
    // setWelcomeModalOpen(false)
    dispatch(exerciseAction.toggleWelcomeDialog(false))

    // start the lesson procedure
    dispatch(exerciseAction.finishCurrentSentence())
  }

  const handleHalfwayContinue = () => {
    dispatch(exerciseAction.toggleHalfwayDialog(false))
    // continue the lesson procedure
    dispatch(exerciseAction.finishCurrentSentence())
  }

  const handleGoBack = () => {
    dispatch(exerciseAction.toggleOverallSpeakAssessDialog(false))
  }

  const handlePracticeAgain = () => {
    // setShowPracticeAgainDialog(true)
    dispatch(exerciseAction.setPracticeAgainProps({ open: true }))
  }

  const handlePracticeAgainCancel = () => {
    // setShowPracticeAgainDialog(false)
    dispatch(exerciseAction.setPracticeAgainProps({ open: false }))
  }
  const handlePracticeAgainConfirm = async () => {
    const reqData = {
      contentId: lessonContentId as number,
    }
    const result = await callClearLessonPractice(reqData)
    // console.log('callClearLessonPractice', reqData, result)
    const { data, statusCode, error } = result || {}
    if (200 !== result?.statusCode) {
      message.error(error?.message || `Request failed`)
      return
    }
    // setShowPracticeAgainDialog(false)
    dispatch(exerciseAction.setPracticeAgainProps({ open: false }))
    dispatch(exerciseAction.toggleOverallSpeakAssessDialog(false))
    dispatch(exerciseAction.restartLessonPractice())
    // dispatch(exerciseAction.finishCurrentSentence())
    // dispatch(exerciseAction.toggleWelcomeDialog(true))
    onPracticeAgain?.()
  }

  const handleViewWordList = () => {
    // console.log(router)
    if (isAppFramedIn) {
      window.open(
        router.basePath +
          RoutePatterns.WrongWordsList +
          `?lesson=lesson_${lessonContentId}`,
      )
      return
    }
    router.push({
      pathname: RoutePatterns.WrongWordsList,
      query: {
        lesson: `lesson_${lessonContentId}`,
      },
    })
  }

  const lessonName =
    [
      lessonContent?.sequence ? `Lesson ${lessonContent.sequence}` : '',
      lessonContent?.name,
    ]
      .filter((v) => v)
      .join(': ') || '-'

  return (
    <div
      className={classNames(styles.chatBox, className)}
      data-show-result={overallSpeakAssessDialogOpen}
    >
      {!alwaysHideHeader && (!insideThinkAndSpeak || !breakpoints.isMobile) && (
        <header>
          <h1>{lessonName}</h1>
        </header>
      )}
      <main>
        <ChatDialogue />
        {overallSpeakAssessDialogOpen && (
          <div
            className={`absolute top-0 left-0 w-full h-full`}
            style={{ zIndex: 600 }}
          >
            <LessonResult />
            <div className={styles.goBack} onClick={handleGoBack}>
              <LeftOutlined className={styles.goBackIcon} />
            </div>
          </div>
        )}
      </main>
      {!alwaysHideFooter && (
        <PreviewControlVisible forceShow={isPreviewing && isPracticeDone}>
          <footer>
            <ChatFooter
              onNext={customNextAction}
              onPracticeAgain={handlePracticeAgain}
              onViewWordList={handleViewWordList}
            />
          </footer>
        </PreviewControlVisible>
      )}
      {/* <p>{`${theme?.colors?.black?.[0]}`}</p> */}
      <WelcomeDialog
        open={welcomeDialogOpen}
        onStartLesson={handleStartLesson}
        lessonContent={lessonContent}
      ></WelcomeDialog>
      <HalfWayEncourageDialog
        open={halfwayDialogOpen}
        onContinue={handleHalfwayContinue}
      />
      <IndividualSpeakAssessDialog></IndividualSpeakAssessDialog>
      <WordPracticeDialog />
      <PracticeAgainDialog
        open={showPracticeAgainDialog}
        onConfirm={handlePracticeAgainConfirm}
        onCancel={handlePracticeAgainCancel}
      />
    </div>
  )
}
export default ChatBox
