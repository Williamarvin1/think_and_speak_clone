import React, { useCallback, useEffect, useMemo, useState } from 'react'
import styles from './index.module.scss'
import {
  multiSelectableMaximum,
  settings,
  settingsVoice,
  settingsVoiceOptionsMaterial,
} from '../../constants'
import PageLayout from '../PageLayout'
import Image from 'next/image'
import Button from '../Button'
import { message, Progress, Tooltip } from 'antd'
import {
  ArrowLeftOutlined,
  CheckOutlined,
  PauseCircleOutlined,
  PauseOutlined,
  PlayCircleFilled,
  PlayCircleOutlined,
} from '@ant-design/icons'
import imgBubble from '../../assets/images/bubble.png'
import classNames from 'classnames'
import { useCallSubmitQuestionnaire } from '~/api/call/studentPlatform/callUserApi'
import { useSelector } from 'react-redux'
import {
  appStudentPlatformActions,
  selectAppStudentPlatform,
} from '~/redux/appStudentPlatform/slice'
import { selectUser } from '~/redux/user/userSlice'
import { useDispatch } from 'react-redux'
import { useAudio, useLatest } from 'react-use'
import { Language, Region } from '~/constant/language'
import { capitalize } from 'lodash'
import VolumeIcon from '~/assets/icons/VolumeIcon'

export interface QuestioningProps {
  setting?: (typeof settings)[number]
  settingIndex?: number
  onBack?: () => void
  onNext?: () => void
}

const Questioning: React.FC<QuestioningProps> = (props) => {
  const { setting, settingIndex, onBack, onNext } = props

  const questions = settings
  const question = setting
  const questionIndex = settingIndex

  const dispatch = useDispatch()

  const { call: callSubmitQuestionnaire } = useCallSubmitQuestionnaire()

  const { userSetting, userSettingsListVoice } = useSelector(
    selectAppStudentPlatform,
  )
  const questionnaire = userSetting
  const latestQuestionnaire = useLatest(questionnaire)

  const isMultiple = question?.multiple ?? false

  const [selectedOptions, setSelectedOptions] = useState<string[]>([])

  const questionNumber = (questionIndex ?? 0) + 1
  const questionTotal = questions.length
  const percentInt = (questionNumber / questionTotal) * 100

  const handleOptionClick = (value: string) => {
    if (isMultiple) {
      setSelectedOptions((prevOptions) => {
        if (prevOptions.includes(value)) {
          return prevOptions.filter((option) => option !== value)
        } else {
          if (prevOptions.length >= multiSelectableMaximum) {
            message.info({
              content: `You can only select ${multiSelectableMaximum} options`,
              key: `multiSelectableMaximum`,
            })
            return prevOptions
          }
          return [...prevOptions, value]
        }
      })
    } else {
      setSelectedOptions([value])
    }
  }

  const handleBack = useCallback(() => {
    onBack?.()
  }, [onBack])
  // const handleBack = useCallback(() => {
  //   const newQuestionnaire = {
  //     ...(questionnaire || {}),
  //     [question?.dataKey as string]: null,
  //   }
  //   dispatch(
  //     appStudentPlatformActions.setState({ questionnaire: newQuestionnaire }),
  //   )

  //   onBack?.()
  // }, [onBack, dispatch, question, questionnaire])

  const handleNext = useCallback(async () => {
    if (!selectedOptions.length) {
      return
    }

    const newSettings = {
      ...(userSetting || {}),
      [question?.dataKey as string]: selectedOptions.join(', '),
    }
    dispatch(appStudentPlatformActions.setState({ userSetting: newSettings }))

    onNext?.()

    // try {
    //   const msgKey = Date.now().toString()
    //   const reqData = newQuestionnaire
    //   const result = await callSubmitQuestionnaire(reqData)
    //   console.log('callSubmitQuestionnaire', reqData, result)
    //   const { statusCode, data, error } = result ?? {}
    //   if (200 !== statusCode) {
    //     throw new Error(error?.message)
    //   }
    // } catch (err: any) {
    //   console.log(`callSubmitQuestionnaire err`, err)
    // }
  }, [
    onNext,
    selectedOptions,
    userSetting,
    question,
    // callSubmitQuestionnaire,
    dispatch,
  ])

  const options = useMemo(() => {
    let options = question?.options
    const isQuestionVoice = question?.feature === settingsVoice.feature
    if (isQuestionVoice) {
      // @ts-ignore
      options = userSettingsListVoice?.map((voice) => {
        const [voiceName, region, lang] =
          voice.shortName?.split('-').toReversed() ?? []
        const voiceRoleName = voiceName?.replaceAll(
          /(MultilingualNeural|Neural)/g,
          '',
        )
        const langName = lang
          ? Object.values(Language).find((l) => l.code === lang.toLowerCase())
              ?.name || lang
          : region
            ? Object.values(Region).find((r) => r.code === region.toLowerCase())
                ?.name || region
            : ''
        const regionName = lang
          ? Object.values(Region).find((r) => r.code === region.toLowerCase())
              ?.name || region
          : ''
        const gender =
          voice.gender?.toLowerCase() === 'male'
            ? 'male'
            : voice.gender?.toLowerCase() === 'female'
              ? 'female'
              : ''

        const material = settingsVoiceOptionsMaterial.find((item) =>
          voice.shortName?.toLowerCase()?.includes(item.value?.toLowerCase()),
        )
        return {
          value: voice.shortName,
          label: [
            `${capitalize(voiceRoleName)} - ${capitalize(gender)}`,
            `${[regionName, langName].filter((v) => !!v).join(' ')}`,
          ],
          description: null,
          bgColor: material?.bgColor ?? '#fff',
          image: material?.image,
          audioUrl: voice.audioUrl,
        }
      })
    }
    return options
  }, [question, userSettingsListVoice])

  useEffect(() => {
    const questionnaire = latestQuestionnaire.current
    const selectedOptions = options
      ?.filter((option) =>
        questionnaire?.[question?.dataKey as string]
          ?.split(', ')
          ?.includes(option.value),
      )
      ?.map((option) => option.value)
    // @ts-ignore
    setSelectedOptions(selectedOptions || [])
  }, [question, latestQuestionnaire, options])

  const heading = useMemo(() => {
    return (
      <div className={styles.questioningHeading}>
        <div className={styles.heading}>
          <div className={styles.headingAction} onClick={handleBack}>
            <ArrowLeftOutlined className={styles.icon} />
          </div>
        </div>
        <div className={styles.main}>
          <div className={styles.progress}>
            <Progress
              percent={percentInt}
              type="line"
              showInfo={false}
              // strokeColor="#31D05B"
              trailColor="#DCE5ED"
            />
          </div>
        </div>
        <div className={styles.trailing}>
          {`${questionNumber}/${questionTotal}`}
        </div>
      </div>
    )
  }, [questionNumber, questionTotal, handleBack, percentInt])

  const trailing = useMemo(() => {
    return (
      <div className={styles.questioningTrailing}>
        <Button type="primary" onClick={handleNext}>
          <span>Next</span>
        </Button>
      </div>
    )
  }, [handleNext])

  const [playingOption, setPlayingOption] = useState<any>(null)
  const playingAudioUrl = playingOption?.audioUrl
  const [audio, state, controls, ref] = useAudio({
    src: playingAudioUrl || '',
    autoPlay: false,
  })
  const handleAudioTryout = (value?: string) => {
    console.log('handleAudioTryout', value, state)
    if (playingOption?.value === value) {
      if (state.playing) {
        controls.pause()
      } else {
        controls.seek(0)
        controls.play()?.catch((err: any) => {
          const msgKey = 'audioPlayBackError'
          message.error({ content: `Audio playback failed`, key: msgKey })
        })
      }
    } else {
      setPlayingOption(
        () => options?.find((option) => option.value === value) || null,
      )
    }
  }
  useEffect(() => {
    if (playingAudioUrl) {
      controls.seek(0)
      controls.play()?.catch((err: any) => {
        const msgKey = 'audioPlayBackError'
        message.error({ content: `Audio playback failed`, key: msgKey })
      })
    }
  }, [playingAudioUrl])

  // Display word audio playing state
  useEffect(() => {
    const msgKey = `playingWordAudio`
    // if (isLoading) {
    //   message.loading({
    //     key: msgKey,
    //     content: `Loading word pronunciation`,
    //     duration: 0,
    //   })
    //   return
    // }
    if (state.playing) {
      // setIsPlayingAudio(true)
      message.info({
        key: msgKey,
        icon: (
          <VolumeIcon className="*:*:fill-[#1890ff] w-[16px] h-[16px] mr-1" />
        ),
        content: `Playing audio`,
        duration: 0,
      })
    } else {
      // setIsPlayingAudio(false)
      message.destroy(msgKey)
    }
    return () => {
      message.destroy(msgKey)
    }
  }, [state.playing])

  useEffect(() => {
    return () => {
      controls?.pause()
    }
  }, [])

  const optionExtraStyle = ''

  return (
    <PageLayout
      heading={heading}
      trailing={selectedOptions.length ? trailing : null}
    >
      <div className={styles.root}>
        <div className={styles.question}>
          {question?.mascot && (
            <div className={styles.questionMascot}>
              <Image src={question.mascot} alt="" />
            </div>
          )}
          <div className={styles.questionBubble}>
            <div className={styles.questionBubbleBg}>
              <Image src={imgBubble} alt="" />
            </div>
            <div className={styles.questionBubbleText}>
              {question?.question}
            </div>
          </div>
        </div>
        <div className={styles.options}>
          {options?.map((option, index) => {
            const isSelected =
              option.value && selectedOptions.includes(option.value)
            return (
              <React.Fragment key={option.value}>
                <div
                  className={classNames(
                    styles.option,
                    {
                      [styles.selected]: isSelected,
                    },
                    optionExtraStyle,
                  )}
                >
                  <div
                    className={classNames(styles.optionContainer)}
                    style={{ backgroundColor: option.bgColor }}
                    onClick={() => handleOptionClick(option.value as string)}
                  >
                    {option.description ? (
                      <>
                        <div className={styles.optionTitle}>{option.label}</div>
                        <div className={styles.optionDesc}>
                          {option.description}
                        </div>

                        {option.image && (
                          <div className={styles.optionImage}>
                            <Image src={option.image} alt="" />
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        {
                          // @ts-ignore
                          (option.image || option.audioUrl) && (
                            <div
                              className={`w-full flex-auto flex justify-center items-center gap-1`}
                            >
                              {option.image && (
                                <div
                                  className={classNames(
                                    styles.optionImage,
                                    // @ts-ignore
                                    option.audioUrl ? `h-[120px]` : ``,
                                  )}
                                >
                                  <Image src={option.image} alt="" />
                                </div>
                              )}
                              {
                                // @ts-ignore
                                option.audioUrl && (
                                  <div
                                    className={classNames(
                                      styles.optionAudio,
                                      `flex-none`,
                                    )}
                                  >
                                    <Tooltip
                                      title={state.playing ? 'Stop' : 'Play'}
                                    >
                                      <div
                                        className={classNames(
                                          `w-[40px] h-[40px] rounded-full flex justify-center items-center text-[24px] cursor-pointer`,
                                          state.playing &&
                                            playingOption?.value ===
                                              option.value
                                            ? `bg-[#3695e5] text-white`
                                            : `bg-white text-[#3695e5]`,
                                        )}
                                        onClick={(e) => {
                                          e.stopPropagation()
                                          handleAudioTryout(option.value)
                                        }}
                                      >
                                        {state.playing &&
                                        playingOption?.value ===
                                          option.value ? (
                                          <PauseOutlined />
                                        ) : (
                                          <PlayCircleFilled />
                                        )}
                                      </div>
                                    </Tooltip>
                                  </div>
                                )
                              }
                            </div>
                          )
                        }
                        <div className={styles.optionTitle}>
                          {Array.isArray(option.label) ? (
                            <>
                              {option.label.map((v, index) => (
                                <div key={index}>{v}</div>
                              ))}
                            </>
                          ) : (
                            option.label
                          )}
                        </div>
                      </>
                    )}
                    {isSelected && (
                      <div className={styles.optionCheckedIcon}>
                        <CheckOutlined />
                      </div>
                    )}
                  </div>
                </div>
              </React.Fragment>
            )
          })}
        </div>
        {audio}
      </div>
    </PageLayout>
  )
}

export default Questioning
