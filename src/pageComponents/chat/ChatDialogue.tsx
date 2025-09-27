import { useState, useEffect, useMemo, useCallback, Fragment } from 'react'
import ChatBubble from './ChatBubble'
import styles from './ChatDialogue.module.scss'
import stylesUserHolder from '~/components/HtmlStyleHolder/UserHolder.module.scss'
import { TeacherIcon } from '~/assets/icons/TeacherIcon'
import { UserIcon } from '~/assets/icons/UserIcon'
import { useSelector } from 'react-redux'
import { AppState } from '~/redux/store'
import ChatWelcome from './ChatWelcome'
import ChatCover from './ChatCover'
import {
  exerciseAction,
  selectAssessingUserAudio,
  selectLessonContent,
  selectLessonSentences,
  selectRecordingUserAudio,
  useSelectCurrentSentence,
  useSelectIsPracticeDone,
} from '~/redux/exercise/slice'
import { useDispatch } from 'react-redux'
import Image from 'next/image'
// import imageAvatarTeacher from '~/assets/images/avatar-teacher.png'
import imageAvatarTeacher from '~/assets/images/avatar-teacher-mascot.png'
import imageAvatarStudent from '~/assets/images/avatar-student.png'
import useBreakpoints from '~/hooks/useBreakpoints'
import imageChatCover from '~/assets/images/chat_cover.png'
import { useCallGetLessonAssessment } from '~/api/call/speakExercise/callSpeakExerciseApi'
import { message, Popover, Tag } from 'antd'
import { capitalize } from 'lodash'
import {
  isLeftQuote,
  isRightQuote,
  isSentencePunctuation,
  isWord,
  splitSentence,
} from '~/utils/utils'
import { localeZhHK } from '~/constant/speakExercise'
import { useLatest } from 'react-use'

interface Message {
  id: number
  icon: any
  message: JSX.Element
  assessment?: JSX.Element
  sender: 'user' | 'bot'
  senderName: string
  audioUrl: string
}

const AvatarTeacher = () => {
  return (
    <Image
      className={styles.avatar}
      width={64}
      height={64}
      src={imageAvatarTeacher}
      alt=""
    />
  )
}

const AvatarStudent = () => {
  return (
    <Image
      className={styles.avatar}
      width={64}
      height={64}
      src={imageAvatarStudent}
      alt=""
    />
  )
}

const ChatDialogue = () => {
  const dispatch = useDispatch()
  const sentences = useSelector(selectLessonSentences)
  const currentSentence = useSelectCurrentSentence()
  const isPracticeDone = useSelectIsPracticeDone()
  const isRecordingUserAudio = useSelector(selectRecordingUserAudio)
  const isAssessingUserAudio = useSelector(selectAssessingUserAudio)
  const lessonContent = useSelector(selectLessonContent)
  const lessonContentId = lessonContent?.id
  const lessonContentResult = lessonContent?.result
  const userLocale = lessonContent?.userDTO?.locale || localeZhHK
  const latestLessonContent = useLatest(lessonContent)

  const { callGetLessonAssessment } = useCallGetLessonAssessment()

  const breakpoints = useBreakpoints()

  // useEffect(() => {
  //   const container = document.querySelector(`.${styles.chatDialogue}`)
  //   if (container) {
  //     //When the page is mounted, scroll to the bottom of the chatDialogue
  //     container.scrollTop = container.scrollHeight
  //   }
  // }, [isPracticeDone])

  useEffect(() => {
    const container = document.querySelector(`.${styles.chatDialogue}`)
    if (currentSentence || isRecordingUserAudio || isAssessingUserAudio) {
      if (container) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: 'smooth',
        })
      }
    }
  }, [currentSentence, isRecordingUserAudio, isAssessingUserAudio])

  const [isWelcomeHiding, setIsWelcomeHiding] = useState(false)
  const [isWelcomeHidden, setIsWelcomeHidden] = useState(false)
  const handleHideWelcome = () => {
    // console.log('handleHideWelcome')
    setTimeout(() => {
      setIsWelcomeHiding(true) // 开始动画
      setTimeout(() => {
        setIsWelcomeHidden(true) // 动画结束后隐藏
        setIsWelcomeHiding(false) // 重置动画状态
      }, 1500) // 动画持续时间
    }, 1000)
  }
  useEffect(() => {
    if (currentSentence && !isWelcomeHidden) {
      handleHideWelcome()
    }
  }, [currentSentence, isWelcomeHidden])

  // fetch generate lesson assessment when practice done
  useEffect(() => {
    const fetchGetLessonAssessment = async () => {
      const reqId = Date.now().toString()
      try {
        const reqData = {
          contentId: lessonContentId as number,
        }
        dispatch(exerciseAction.setState({ isAssessingLessonResult: true }))
        const result = await callGetLessonAssessment(reqData)
        console.log('callGetLessonAssessment', reqData, result)
        dispatch(exerciseAction.setState({ isAssessingLessonResult: false }))
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          throw new Error(error)
        }
        // save result to store
        dispatch(exerciseAction.updateLessonAssessment(data))

        const lessonContent = latestLessonContent.current
        const practiceCount = lessonContent?.practiceCount || 0
        const maxAttempts = lessonContent?.maxAttempts || 0
        if (practiceCount < maxAttempts) {
          dispatch(
            exerciseAction.updateLessonContent({
              practiceCount: practiceCount + 1,
            }),
          )
        }
      } catch (err: any) {
        dispatch(exerciseAction.setState({ isAssessingLessonResult: false }))
        message.error({ key: reqId, content: err?.message || `Request failed` })
      }
    }

    if (isPracticeDone && !lessonContentResult) {
      fetchGetLessonAssessment()
    }
  }, [
    isPracticeDone,
    lessonContentResult,
    callGetLessonAssessment,
    dispatch,
    lessonContentId,
    latestLessonContent,
  ])

  const messages = useMemo(() => {
    // console.log('isPracticeDone', isPracticeDone)
    let showSentences = sentences || []
    if (!isPracticeDone) {
      if (!Array.isArray(sentences) || !currentSentence) {
        showSentences = []
      } else {
        const currentSentenceIndex = sentences.findIndex(
          // (sentence) => currentSentence.id === sentence.id,
          (sentence) => currentSentence.sequence === sentence.sequence,
        )
        showSentences = sentences.slice(0, currentSentenceIndex + 1)
      }
    }
    // console.log(sentences, currentSentence, showSentences)
    const messages = showSentences.map((sentence, index) => {
      let icon = null
      let sender = ''
      let senderName = ''
      let assessment = null
      let message = <div>{sentence.text}</div>
      if (['Teacher', 'System'].includes(sentence.lessonRole)) {
        // icon = <TeacherIcon></TeacherIcon>
        icon = <AvatarTeacher />
        sender = 'bot'
        senderName = 'Teacher'

        if (index === showSentences.length - 1 && !breakpoints.isDesktop) {
          message = <div>{sentence.text.replace('View Result', 'Result')}</div>
        }
      } else if (['Student'].includes(sentence.lessonRole)) {
        // icon = <UserIcon></UserIcon>
        icon = <AvatarStudent />
        sender = 'user'
        senderName = 'You'

        const words = splitSentence(sentence.text)
        // console.log(sentence.text, words)
        message = (
          <div>
            {words.map((v, i, arr) => {
              const explain = sentence.syntax?.find(
                (syntaxItem) => v === syntaxItem.text,
              )
              const explainI18N = explain?.dictionaryValue?.[userLocale]
              const token = arr[i]
              const nextToken = arr[i + 1]
              const isAddSpace = isSentencePunctuation(token)
                ? nextToken &&
                  !isSentencePunctuation(nextToken) &&
                  !isRightQuote(nextToken)
                : (isWord(token) && isWord(nextToken)) ||
                  (isRightQuote(token) && isWord(nextToken)) ||
                  (isWord(token) && isLeftQuote(nextToken))
              return (
                <Fragment key={i}>
                  {explainI18N ? (
                    <Popover
                      title={
                        <div className={`flex gap-2`}>
                          <span className={stylesUserHolder.textPrimary}>
                            {capitalize(explain.text)}
                          </span>
                          {explain.dictionaryIPA ? (
                            <span className={`font-normal`}>
                              /{explain.dictionaryIPA}/
                            </span>
                          ) : null}
                        </div>
                      }
                      content={
                        <div className={`flex`}>
                          <Tag color="default">{explain.partOfSpeech}</Tag>
                          <span>{explainI18N}</span>
                        </div>
                      }
                      trigger={['hover']}
                    >
                      <span className={stylesUserHolder.wordWithExplain}>
                        {v}
                      </span>
                    </Popover>
                  ) : (
                    <span>{v}</span>
                  )}
                  {isAddSpace && <span> </span>}
                </Fragment>
              )
            })}
          </div>
        )

        //   if (sentence.result) {
        //     const result = sentence.result
        //     assessment = (
        //       <div>
        //         {result.nbest[0].words.map(
        //           ({ word, pronunciationAssessment, wordAudioUrl }, index) => {
        //             const score = pronunciationAssessment.accuracyScore
        //             return (
        //               <div
        //                 key={index}
        //                 className={getAssessClassNameByScore(score)}
        //                 data-score={score}
        //               >
        //                 <span className={``}>{score}</span>
        //                 <span className={styles.tag}>
        //                   <div className={`flex items-center gap-2`}>
        //                     <div>{word}</div>
        //                     {wordAudioUrl && (
        //                       <div
        //                         className={styles.playButton}
        //                         onClick={() => null}
        //                       >
        //                         <div className={styles.iconWrapper}>
        //                           <VolumeIcon />
        //                         </div>
        //                       </div>
        //                     )}
        //                   </div>
        //                 </span>
        //               </div>
        //             )
        //           },
        //         )}
        //       </div>
        //     )
        //   }
      }

      return {
        id: sentence.sequence,
        message,
        icon,
        sender,
        senderName,
        audioUrl: sentence.audioUrl,
        userAudioUrl: sentence.userAudioUrl,
        // assessment,
        i18n: sentence.i18n,
      }
    })
    return messages
  }, [
    sentences,
    isPracticeDone,
    currentSentence,
    userLocale,
    breakpoints.isDesktop,
  ])

  return (
    <div className={styles.chatDialogueContainer}>
      <div className={styles.chatDialogue}>
        {!isWelcomeHidden && (
          <div
            style={{
              transform: isWelcomeHiding
                ? 'translateY(-100%)'
                : 'translateY(0)',
              transition: 'transform 1.5s ease',
            }}
          >
            <ChatWelcome />
          </div>
        )}
        {/* <div
          style={{
            // position: 'sticky',
            top: 0,
            zIndex: 500,
            marginTop: isWelcomeHidden
              ? '0'
              : isWelcomeHiding
                ? breakpoints.isMobile
                  ? `-${16 + 120 + 20}px`
                  : `-${32 + 120 + 40}px`
                : '0',
            transition: isWelcomeHiding ? 'margin-top 1.5s ease' : '',
          }}
        >
          <ChatCover bgColor={'#edd0c9'} image={imageChatCover} />
        </div> */}
        <div
          className={styles.chatDialogueMain}
          style={{
            marginTop: isWelcomeHidden
              ? '0'
              : isWelcomeHiding
                ? breakpoints.isMobile
                  ? `-${16 + 120 + 20}px`
                  : `-${32 + 120 + 40}px`
                : '0',
            transition: isWelcomeHiding ? 'margin-top 1.5s ease' : '',
          }}
        >
          <div className={styles.chatBubblesContainer}>
            {Array.isArray(messages) &&
              messages.map((message) => {
                if (message.sender === 'bot') {
                  return (
                    <div key={message.id} className={styles.leftBubble}>
                      <ChatBubble {...message}></ChatBubble>
                    </div>
                  )
                } else if (message.sender === 'user') {
                  return (
                    <div key={message.id} className={styles.rightBubble}>
                      <ChatBubble {...message}></ChatBubble>
                    </div>
                  )
                }
                return null
              })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChatDialogue
