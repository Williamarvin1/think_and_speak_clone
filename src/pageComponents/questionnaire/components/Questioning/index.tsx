import React, { useCallback, useEffect, useMemo, useState } from 'react'
import styles from './index.module.scss'
import {
  multiSelectableMaximum,
  questionCuriousSubject,
  questions,
} from '../../constants'
import PageLayout from '../PageLayout'
import Image from 'next/image'
import Button from '../Button'
import { message, Progress } from 'antd'
import { ArrowLeftOutlined, CheckOutlined } from '@ant-design/icons'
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
import { useLatest } from 'react-use'

export interface QuestioningProps {
  question?: (typeof questions)[number]
  questionIndex?: number
  onBack?: () => void
  onNext?: () => void
}

const Questioning: React.FC<QuestioningProps> = (props) => {
  const { question, questionIndex, onBack, onNext } = props

  const dispatch = useDispatch()

  const { call: callSubmitQuestionnaire } = useCallSubmitQuestionnaire()

  const { questionnaire } = useSelector(selectAppStudentPlatform)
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

    const newQuestionnaire = {
      ...(questionnaire || {}),
      [question?.dataKey as string]: selectedOptions.join(', '),
    }
    dispatch(
      appStudentPlatformActions.setState({ questionnaire: newQuestionnaire }),
    )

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
    questionnaire,
    question,
    // callSubmitQuestionnaire,
    dispatch,
  ])

  useEffect(() => {
    const questionnaire = latestQuestionnaire.current
    const options = question?.options || []
    const selectedOptions = options
      .filter((option) =>
        questionnaire?.[question?.dataKey as string]
          ?.split(', ')
          ?.includes(option.value),
      )
      ?.map((option) => option.value)
    setSelectedOptions(selectedOptions || [])
  }, [question, latestQuestionnaire])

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

  const isQuestionCuriousSubject =
    question?.feature === questionCuriousSubject.feature
  const optionExtraStyle = isQuestionCuriousSubject
    ? `whitespace-nowrap w-auto`
    : ''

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
          {question?.options.map((option, index) => {
            const isSelected = selectedOptions.includes(option.value)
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
                    onClick={() => handleOptionClick(option.value)}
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
                        {option.image && (
                          <div className={styles.optionImage}>
                            <Image src={option.image} alt="" />
                          </div>
                        )}
                        <div className={styles.optionTitle}>{option.label}</div>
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
      </div>
    </PageLayout>
  )
}

export default Questioning
