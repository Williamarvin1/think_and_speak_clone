import {
  Button,
  Divider,
  Flex,
  message,
  Popover,
  PopoverProps,
  Skeleton,
} from 'antd'
import { useDispatch } from 'react-redux'
import { CaretRightFilled } from '@ant-design/icons'
import styles from './SpeakAssessHolder.module.scss'
import { exerciseAction } from '~/redux/exercise/slice'
import { useSelectSentenceById } from '~/redux/exercise/slice'
import { motion } from 'motion/react'
import useBreakpoints from '~/hooks/useBreakpoints'
import stylesButton from '~/styles/components/button.module.scss'
import { ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { getScoreColor } from '~/constant/speakExercise'
import VolumeIcon from '~/assets/icons/VolumeIcon'
import classNames from 'classnames'
import { useAudio } from 'react-use'
import { AzureWord } from '~/redux/exercise/types'
import { useCallGetWordVoice } from '~/api/call/speakExercise/callSpeakExerciseApi'
import { PART_OF_SPEECH, WORD_COLLECT_SCORE_MAX } from '~/constant/words'
import { RecordIcon } from '~/assets/icons/RecordIcon'
import { capitalize } from 'lodash'
import {
  getInfoWordResponse,
  useCallGetInfoWord,
} from '~/api/call/studentPlatform/callWordsApi'
import { SortOrder } from '~/api/call/type'
import { parse } from 'date-fns'

const optionsPOC = Object.values(PART_OF_SPEECH).map(({ value }) => ({
  value: capitalize(value),
}))

const getAssessClassNameByScore = (score: number) => {
  const assessStyles = [
    {
      style: classNames(styles.wordAssess, styles.assessBlue),
      min: 91,
      max: 100,
    },
    {
      style: classNames(styles.wordAssess, styles.assessGreen),
      min: 71,
      max: 90,
    },
    {
      style: classNames(styles.wordAssess, styles.assessYellow),
      min: 61,
      max: 70,
    },
    {
      style: classNames(styles.wordAssess, styles.assessOrange),
      min: 51,
      max: 60,
    },
    { style: classNames(styles.wordAssess, styles.assessRed), min: 1, max: 50 },
    { style: classNames(styles.wordAssess, styles.assessGray), min: 0, max: 0 },
  ]
  return assessStyles.find(
    ({ min, max }) => Math.floor(score) >= min && Math.floor(score) <= max,
  )?.style
}

const getPhonemeAssessPropsByScore = (score: number) => {
  const assessStyles = [
    {
      style: classNames(styles.assessBlue),
      min: 91,
      max: 100,
      feedback: 'Excellent! Perfect pronunciation.',
    },
    {
      style: classNames(styles.assessGreen),
      min: 71,
      max: 90,
      feedback: 'Great job! Almost perfect.',
    },
    {
      style: classNames(styles.assessYellow),
      min: 61,
      max: 70,
      feedback: 'Good try! A bit more practice will help.',
    },
    {
      style: classNames(styles.assessOrange),
      min: 51,
      max: 60,
      feedback: 'Not bad, but you can do better. Keep practicing.',
    },
    { style: classNames(styles.assessRed), min: 1, max: 50, feedback: '' },
    { style: classNames(styles.assessGray), min: 0, max: 0, feedback: '' },
  ]
  const target = assessStyles.find(
    ({ min, max }) => Math.floor(score) >= min && Math.floor(score) <= max,
  )
  return {
    style: target?.style,
    feedback: target?.feedback,
  }
}

interface SpeakAssessHolderProps {
  sentenceId: number
}

const SpeakAssessHolder: React.FC<SpeakAssessHolderProps> = ({
  sentenceId,
}) => {
  const sentence = useSelectSentenceById(sentenceId)
  const dispatch = useDispatch()

  const breakpoints = useBreakpoints()

  const { call, isLoading } = useCallGetWordVoice()
  const { callGetInfoWord, isLoading: isLoadingGetInfoWord } =
    useCallGetInfoWord()

  // const score = sentence?.result?.score
  const score = sentence?.result?.nbest?.[0]?.pronunciationAssessment?.pronScore
  const scoreColor = getScoreColor(score)

  const result = sentence?.result

  const refIsWordAutoPlayed = useRef(false)
  const [activeWord, setActiveWord] = useState<AzureWord | null>(null)
  const [wordAudioUrl, setWordAudioUrl] = useState('')
  const [audio, state, controls, ref] = useAudio({
    src: wordAudioUrl,
    autoPlay: true,
  })

  const refIsWordUserAutoPlayed = useRef(false)
  const [activeWordUser, setActiveWordUser] = useState<
    getInfoWordResponse['data']['practices'][number] | null
  >(null)
  const [wordUserAudioUrl, setWordUserAudioUrl] = useState('')
  const [audioUser, stateUser, controlsUser, refUser] = useAudio({
    src: wordUserAudioUrl,
    autoPlay: true,
  })

  const [userWordDetail, setUserWordDetail] = useState<
    getInfoWordResponse['data'] | null
  >(null)
  const relatedPractice = userWordDetail?.practices?.find(
    (item) =>
      item.userSentenceId && sentence?.userSentenceId === item.userSentenceId,
  )
  const phonemeScores = relatedPractice?.phonemeScores
  const phonemeScoresWithProps = useMemo(() => {
    return phonemeScores?.map((item) => {
      const { phoneme, score, voicePhoneme } = item
      return {
        ...item,
      }
    })
  }, [phonemeScores])
  const isPhonemeExist = (phonemeScores?.length as number) > 0

  const phonemeWholeWithStyle = (
    <div>
      /
      {phonemeScoresWithProps?.map((item, index) => {
        return (
          <span
            key={item.phoneme + index}
            className={getPhonemeAssessPropsByScore(item.score).style}
          >
            {item.phoneme}
          </span>
        )
      })}
      /
    </div>
  )

  const handleDetailButtonClick = () => {
    dispatch(exerciseAction.toggleIndividualSpeakAssessDialog(true))
    dispatch(exerciseAction.updateIndividualSpeakAssessDialogSentence(sentence))
  }

  const handleWordAudio = (item: AzureWord) => {
    console.log('handleWordAudio', item)
    if (!activeWord) {
      setActiveWord(item)
      return
    }
    if (activeWord.wordAudioUrl === item.wordAudioUrl) {
      if (state.playing) {
        controls.pause()
        controls.seek(0)
      } else {
        controls.play()
      }
      return
    }

    setActiveWord(item)
    if (state.playing) {
      controls.pause()
    }
  }

  const handleWordAudioUser = (
    item: getInfoWordResponse['data']['practices'][number],
  ) => {
    console.log('handleWordAudioUser', item)
    if (!activeWordUser) {
      setActiveWordUser(item)
      setWordUserAudioUrl(item.audioUrl)
      refIsWordUserAutoPlayed.current = false
      return
    }
    if (activeWordUser.audioUrl === item.audioUrl) {
      if (stateUser.playing) {
        controlsUser.pause()
        controlsUser.seek(0)
      } else {
        controlsUser.play()
      }
      return
    }

    if (stateUser.playing) {
      controlsUser.pause()
      controlsUser.seek(0)
    }
    if (item.audioUrl) {
      setActiveWordUser(item)
      setWordUserAudioUrl(item.audioUrl)
      refIsWordUserAutoPlayed.current = false
    }
  }

  const handleWordPractice = (item: AzureWord) => {
    console.log('handleWordPractice', item)
    if (!item.userVocabularyId) {
      return
    }
    dispatch(
      exerciseAction.setWordPracticeProps({
        open: true,
        dataId: item.userVocabularyId,
        dataObj: {
          vocabulary: item.word,
        },
      }),
    )
  }

  const handleWordAssessPopoverOpenChange = async (
    open: boolean,
    e:
      | React.MouseEvent<HTMLElement>
      | React.KeyboardEvent<HTMLDivElement>
      | undefined,
    item: AzureWord,
    index: number,
  ) => {
    console.log('handleWordAssessPopoverOpenChange', open, e, item, index)
    if (!open) {
      setUserWordDetail(null)
      return
    }
    try {
      if (!item.userVocabularyId) {
        return
      }
      const reqData = {
        userVocabularyId: item.userVocabularyId,
        sortField: 'practiceTime',
        sortOrder: SortOrder.DESC,
      }
      const result = await callGetInfoWord(reqData)
      console.log('callGetInfoWord', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode || !data) {
        throw new Error(error?.message)
      }
      setUserWordDetail(data)
    } catch (err: any) {
      message.error(err?.message || `Request failed`)
    }
  }

  const assessment = (
    <div>
      {result?.nbest?.[0]?.words?.map((item, index) => {
        const { word, pronunciationAssessment, wordAudioUrl } = item
        const score = pronunciationAssessment.accuracyScore
        const isLessThanCollectScore = score <= WORD_COLLECT_SCORE_MAX
        const isCollectPOC = !!optionsPOC.find(
          ({ value }) => item.partOfSpeech === value,
        )
        const isCollectWord = isCollectPOC && isLessThanCollectScore
        const node = (
          <div
            key={item.word + index}
            className={getAssessClassNameByScore(score)}
            data-score={score}
          >
            <span className={``}>{score}</span>
            <span className={styles.tag}>
              <div className={styles.layout}>
                <div>{word}</div>
                {wordAudioUrl && isLessThanCollectScore && (
                  <div
                    className={styles.playButton}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleWordAudio(item)
                    }}
                  >
                    <VolumeIcon className={styles.icon} />
                  </div>
                )}
              </div>
            </span>
          </div>
        )
        return isCollectWord ? (
          <Popover
            key={index}
            rootClassName={styles.wordPopover}
            trigger={[
              // 'click',
              'hover',
            ]}
            onOpenChange={(open, e) =>
              handleWordAssessPopoverOpenChange(open, e, item, index)
            }
            title={
              <div className={`flex flex-col`}>
                {isLoadingGetInfoWord ? (
                  <div className={`p-4`}>
                    <Skeleton active />
                  </div>
                ) : !isPhonemeExist ? (
                  <div className={`px-4`}>
                    <div
                      className={classNames(
                        getAssessClassNameByScore(score),
                        `flex items-center gap-2 pt-4 pb-2`,
                      )}
                    >
                      <div className={`flex-auto`}>{item.word}</div>
                      {relatedPractice?.audioUrl && isLessThanCollectScore && (
                        <div
                          className={styles.playButton}
                          onClick={(e) => {
                            e.stopPropagation()
                            // handleWordAudio(item)
                            if (relatedPractice) {
                              handleWordAudioUser(relatedPractice)
                            }
                          }}
                        >
                          <VolumeIcon className={styles.icon} />
                        </div>
                      )}
                    </div>
                    <Divider className={`m-0`} type="horizontal" />
                  </div>
                ) : (
                  <div>
                    <div
                      className={classNames(
                        `flex items-center gap-2 px-4 pt-4 pb-2`,
                        styles.wordAssess,
                      )}
                    >
                      <div>{phonemeWholeWithStyle}</div>
                      {relatedPractice?.audioUrl && isLessThanCollectScore && (
                        <div
                          className={styles.playButton}
                          onClick={(e) => {
                            e.stopPropagation()
                            // handleWordAudio(item)
                            if (relatedPractice) {
                              handleWordAudioUser(relatedPractice)
                            }
                          }}
                        >
                          <VolumeIcon
                            className={classNames(
                              styles.icon,
                              `*:*:fill-[#1890ff]`,
                            )}
                          />
                        </div>
                      )}
                    </div>
                    <div className={`px-4`}>
                      <div className={`flex items-center py-2`}>
                        <div className={`min-w-[80px]`}>{`Sound`}</div>
                        <div
                          className={`flex-auto max-w-[180px]`}
                        >{`You Said`}</div>
                      </div>
                      <Divider className={`m-0`} type="horizontal" />
                    </div>
                    <div className={`max-h-[180px] overflow-y-auto`}>
                      {phonemeScoresWithProps?.map((item, index) => {
                        const assessProps = getPhonemeAssessPropsByScore(
                          item.score,
                        )
                        return (
                          <div
                            key={item.phoneme + index}
                            className={classNames(`px-4`)}
                          >
                            <div className={`flex items-center py-2`}>
                              <div className={`min-w-[80px]`}>
                                /{item.phoneme}/
                              </div>
                              <div className={`flex-auto max-w-[180px]`}>
                                <div className={assessProps.style}>
                                  {item.phoneme === item.voicePhoneme
                                    ? assessProps.feedback ||
                                      `/${item.voicePhoneme}/`
                                    : item.voicePhoneme.trim()
                                      ? `/${item.voicePhoneme}/`
                                      : 'You missed.'}
                                </div>
                              </div>
                            </div>
                            <Divider className={`m-0`} type="horizontal" />
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
                <div className={`px-4`}>
                  <Divider className={`m-0`} type="horizontal" />
                  <div
                    className={`flex justify-center items-center gap-2 py-4`}
                  >
                    <RecordIcon
                      className={`w-[24px] h-[24px] *:fill-[#3695E5]`}
                    />
                    <button
                      className={classNames(
                        stylesButton['btn-link'],
                        `p-0 underline`,
                      )}
                      onClick={() => handleWordPractice(item)}
                    >{`Practice Now`}</button>
                  </div>
                </div>
              </div>
            }
          >
            {node}
          </Popover>
        ) : (
          node
        )
      })}
    </div>
  )

  // Fetch word audio url
  useEffect(() => {
    const fetchWordAudio = async () => {
      try {
        const reqData = { word: activeWord?.word }
        const result = await call(reqData)
        console.log('call', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        setWordAudioUrl(data)
        refIsWordAutoPlayed.current = false
      } catch (err: any) {
        console.log(`fetchWordAudio err`, err)
        message.error(err?.message || 'Request failed')
      }
    }

    if (!activeWord?.word) {
      setWordAudioUrl('')
      return
    }
    fetchWordAudio()
  }, [activeWord?.word, call])

  // Autoplay word audio on fetching word audio url done
  useEffect(() => {
    if (activeWord && wordAudioUrl && !refIsWordAutoPlayed.current) {
      controls.play()
      refIsWordAutoPlayed.current = true
    }
  }, [activeWord, wordAudioUrl, controls])

  // Display word audio playing state
  useEffect(() => {
    const msgKey = 'playingWordAudio'
    // if (isLoading) {
    //   message.loading({
    //     key: msgKey,
    //     content: `Loading word pronunciation`,
    //     duration: 0,
    //   })
    //   return
    // }
    if (state.playing) {
      message.info({
        key: msgKey,
        icon: (
          <VolumeIcon className="*:*:fill-[#1890ff] w-[16px] h-[16px] mr-1" />
        ),
        content: 'Playing word pronunciation',
        duration: 0,
      })
    } else {
      message.destroy(msgKey)
    }
    return () => {
      message.destroy(msgKey)
    }
  }, [state.playing])

  // Autoplay word audio on fetching word audio url done
  useEffect(() => {
    if (
      activeWordUser &&
      wordUserAudioUrl &&
      !refIsWordUserAutoPlayed.current
    ) {
      controlsUser.play()
      refIsWordUserAutoPlayed.current = true
    }
  }, [activeWordUser, wordUserAudioUrl, controlsUser])

  // Display word audio playing state
  useEffect(() => {
    const msgKey = 'playingWordAudio'
    // if (isLoading) {
    //   message.loading({
    //     key: msgKey,
    //     content: `Loading word pronunciation`,
    //     duration: 0,
    //   })
    //   return
    // }
    if (stateUser.playing) {
      message.info({
        key: msgKey,
        icon: (
          <VolumeIcon className="*:*:fill-[#1890ff] w-[16px] h-[16px] mr-1" />
        ),
        content: 'Playing user pronunciation',
        duration: 0,
      })
    } else {
      message.destroy(msgKey)
    }
    return () => {
      message.destroy(msgKey)
    }
  }, [stateUser.playing])

  return (
    <div className={styles.speakAssessContainer}>
      <Flex vertical={true} gap={12}>
        <motion.div
          className={styles.speakAssessHolder}
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0 }}
        >
          {assessment}
        </motion.div>
        <Flex justify="flex-end">
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0 }}
          >
            <button
              className={stylesButton['btn-detail']}
              onClick={handleDetailButtonClick}
            >
              <Flex gap={breakpoints.isMobile ? 12 : 24}>
                <Flex align="baseline" gap={breakpoints.isMobile ? 6 : 12}>
                  <div className={styles.scoreDetailButtonTitle}>Score:</div>
                  <Flex align="baseline" gap={breakpoints.isMobile ? 3 : 6}>
                    <div
                      className={styles.scoreDetailButtonValue}
                      style={{ color: scoreColor }}
                    >
                      {score}
                    </div>
                    <div className={styles.scoreDetailButtonMax}>{'/100'}</div>
                  </Flex>
                </Flex>
                <Flex align="center" gap={breakpoints.isMobile ? 6 : 12}>
                  <div className={styles.scoreDetailButtonStaticText}>
                    {'Details'}
                  </div>
                  <CaretRightFilled
                    style={{
                      fontSize: breakpoints.isMobile ? 16 : 24,
                      color: '#3696e5',
                    }}
                  />
                </Flex>
              </Flex>
            </button>
          </motion.div>
        </Flex>
      </Flex>
      {audio}
      {audioUser}
    </div>
  )
}

export default SpeakAssessHolder
