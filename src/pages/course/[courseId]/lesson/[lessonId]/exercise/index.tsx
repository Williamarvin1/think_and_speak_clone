import React, { ReactElement, useEffect } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { useRouter } from 'next/router'
import ChatBox from '~/pageComponents/chat/ChatBox'
import StudentLayout from '~/components/StudentLayout/StudentLayout'
import Head from 'next/head'
import { useCallGetLessonContent } from '~/api/call/speakExercise/callSpeakExerciseApi'
import { message } from 'antd'
import { useSelector } from 'react-redux'
import {
  exerciseAction,
  initialState,
  selectLessonContent,
} from '~/redux/exercise/slice'
import LoadingOverlay from '~/components/Loading/LoadingOverlay'
import { useDispatch } from 'react-redux'
import { userAction } from '~/redux/user/userSlice'
import { AppState } from '~/redux/store'
import { APP_TITLE } from '~/constant/app'
import PageLayout from '~/components/StudentLayout/PageLayout'
import classNames from 'classnames'
import { LeftOutlined } from '@ant-design/icons'

const PAGE_TITLE = 'Speaking Exercise'

const LessonExercise = () => {
  const router = useRouter()
  const dispatch = useDispatch()

  const { callGetLessonContent, isLoading: isLoadingGetLessonContent } =
    useCallGetLessonContent()

  const { tokenStudentPlatform } = useSelector((state: AppState) => state.user)
  const lessonContent = useSelector(selectLessonContent)

  useEffect(() => {
    if (tokenStudentPlatform) {
      dispatch(userAction.setSpeakExerciseToken(tokenStudentPlatform))
    }
  }, [dispatch, tokenStudentPlatform])

  useEffect(() => {
    const fetchData = async () => {
      const reqId = Date.now().toString()
      try {
        const reqData = {
          contentId: lessonId,
        }
        const result = await callGetLessonContent(reqData)
        console.log('callGetLessonContent', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          throw new Error(error?.message)
        }
      } catch (err: any) {
        message.error({ key: reqId, content: err?.message || `Request failed` })
      }
    }

    const lessonId = router.query.lessonId
    if (lessonId) {
      fetchData()
    }

    return () => {
      dispatch(exerciseAction.setState(initialState))
    }
  }, [callGetLessonContent, dispatch, router.query])

  const handleBack = () => {
    router.back()
  }

  const lessonName = [
    lessonContent?.sequence ? `Lesson ${lessonContent.sequence}` : '',
    lessonContent?.name,
  ]
    .filter((v) => v)
    .join(': ')

  const titleText = lessonName || APP_TITLE

  return (
    <PageLayout
      headerClassName={`bg-[#3695e5] text-white`}
      headerMain={<div className={`pr-0 text-center`}>{titleText}</div>}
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
      <div className={styles.chatViewport}>
        <LoadingOverlay isLoading={isLoadingGetLessonContent} />
        {lessonContent && <ChatBox insideThinkAndSpeak={true}></ChatBox>}
      </div>
    </PageLayout>
  )
}

LessonExercise.getLayout = (page: ReactElement) => {
  return (
    <StudentLayout>
      <Head>
        <title>
          {APP_TITLE} - {PAGE_TITLE}
        </title>
      </Head>
      {page}
    </StudentLayout>
  )
}

export default LessonExercise
