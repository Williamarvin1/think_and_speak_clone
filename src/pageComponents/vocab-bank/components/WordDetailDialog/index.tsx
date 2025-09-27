import React, { useEffect, useState } from 'react'
import { Divider, message, Modal, Skeleton, Tag } from 'antd'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { CheckOutlined } from '@ant-design/icons'
import classNames from 'classnames'
import { useSelector } from 'react-redux'
import { selectVocabBank, vocabBankActions } from '../../slice'
import { useDispatch } from 'react-redux'
import AssessScore from '~/components/AssessScore'
import {
  sentenceTranslationDefault,
  sentenceTranslationOptions,
} from '~/constant/speakExercise'
import { useVocabBankSettings } from '~/pageComponents/settings/utils'
import { useCallGetDetailWordOnRound } from '~/api/call/studentPlatform/callVocabBankApi'
import {
  SENTENCE_PICKING_PRACTICE_ATTEMPT_MAX,
  WORD_PRACTICE_ATTEMPT_MAX,
  WORD_SPELLING_PRACTICE_ATTEMPT_MAX,
} from '../../constant'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { formDefnSettingGlobal } from '~/pageComponents/settings/constants'

const placeholder = '-'

export interface WordDetailDialogProps {
  onCancel?: Function
}

const WordDetailDialog = (props: WordDetailDialogProps) => {
  const { onCancel, ...restProps } = props

  const dispatch = useDispatch()

  const { call, isLoading, data } = useCallGetDetailWordOnRound()

  const { practicingLevel, wordDetailProps } = useSelector(selectVocabBank)
  const { open, dataId, dataObj } = wordDetailProps

  const { userSetting } = useSelector(selectAppStudentPlatform)

  const { vocabBankSettings } = useVocabBankSettings()
  // const translationLocale = vocabBankSettings.ShowTranslation as string
  const translationLocale =
    userSetting?.[formDefnSettingGlobal.exerciseTranslation.key] ||
    sentenceTranslationDefault

  const word = data?.word || dataObj?.vocabWord
  const wordTranslation = data?.word18n?.[translationLocale || '']
  // const word = 'butterfly'
  // const wordTranslation = '蝴蝶'
  const wordExtra = [
    {
      key: 'partOfSpeech',
      // value: 'verb',
      value: data?.partOfSpeech,
    },
    {
      key: 'phoneticSymbols',
      // value: 'OWN-ING',
      value: data?.pron,
    },
  ]
  const wordExtraValid = wordExtra.filter((v) => !!v.value)
  const isShowWordExtra = wordExtraValid.length > 0

  const difficultLevel = data?.difficult
  const scoreAvg = data?.avgScore
  const attemptPronunciation = data?.pronAttempt
  const attemptUsage = data?.usageAttempt
  const attemptSpelling1 = data?.spelling1Attempt
  const attemptSpelling2 = data?.spelling2Attempt
  const attemptDictation = data?.dictationAttempt

  const isShowTranslation = !!sentenceTranslationOptions.find(
    (option) => translationLocale === option.value,
  )?.i18n
  // const isShowTranslation = true

  const handleCancel = () => {
    // onCancel?.()

    dispatch(
      vocabBankActions.setWordDetailProps({
        open: false,
      }),
    )
  }

  useEffect(() => {
    console.log([open, practicingLevel?.currentRoundId, dataId])
    const fetch = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = {
          roundId: practicingLevel?.currentRoundId,
          wordId: dataId,
        }
        const result = await call(reqData)
        console.log('call', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
      } catch (err: any) {
        console.log('fetch err', err)
        message.error({
          content: err?.message || `Request failed`,
          key: msgKey,
        })
      }
    }

    if (open && practicingLevel?.currentRoundId && dataId) {
      fetch()

      return () => {
        dispatch(vocabBankActions.clearWordDetailState())
      }
    }
  }, [open, practicingLevel?.currentRoundId, dataId])

  return (
    <Modal
      className={styles.dialog}
      open={open}
      loading={false}
      centered={true}
      closable={true}
      keyboard={true}
      maskClosable={true}
      mask={true}
      footer={null}
      title={null}
      destroyOnClose
      onCancel={handleCancel}
    >
      <div className={styles.dialogBody}>
        {isLoading ? (
          <Skeleton active />
        ) : (
          <div className={styles.layout}>
            <div className={styles.header}>
              <div className={`flex flex-col gap-4`}>
                <div className={`flex flex-col gap-1 items-center`}>
                  <div className={styles.titleMainLayout}>
                    <div className={classNames(styles.title, `relative`)}>
                      {word}
                    </div>
                    {isShowTranslation && wordTranslation && (
                      <div className={styles['title-2']}>{wordTranslation}</div>
                    )}
                  </div>
                  <div
                    className={`flex items-center gap-3 px-3 py-2 text-[#666] bg-[#F0F0F054] rounded-3xl`}
                  >
                    {wordExtraValid.map((v, i, arr) => {
                      return (
                        <React.Fragment key={i}>
                          <div
                            className={classNames(
                              'partOfSpeech' === v.key ? `italic` : ``,
                            )}
                          >
                            {v.value}
                          </div>
                          {arr.length - 1 !== i && (
                            <Divider
                              className={`m-0 border-[#999]`}
                              type="vertical"
                            />
                          )}
                        </React.Fragment>
                      )
                    })}
                  </div>
                </div>
                <div className={`flex items-center gap-2 justify-center`}>
                  <Tag
                    className={styles.tag}
                    bordered={false}
                    color={`#ebf4fc`}
                  >
                    <div>
                      {`⚡Difficulty Level: `}
                      <span className={styles.primary}>
                        {difficultLevel || placeholder}
                      </span>
                    </div>
                  </Tag>
                  <Tag
                    className={styles.tag}
                    bordered={false}
                    color={`#fff5e3`}
                  >
                    <div>
                      {`⚡Avg Score: `}
                      <AssessScore score={scoreAvg || 0}>
                        {scoreAvg || 0}
                      </AssessScore>
                    </div>
                  </Tag>
                </div>
              </div>
            </div>
            <div className={styles.main}>
              <div className={styles.taskOverview}>
                <div className={styles.layout}>
                  <div className={styles.heading}>
                    <div className={styles.title}>{`Task Overview`}</div>
                  </div>
                  <div className={styles.main}>
                    <div className={styles.items}>
                      <div className={styles.item}>
                        <div className={styles.label}>{`Pronunciation:`}</div>
                        <div className={styles.content}>
                          <span>{`Attempts `}</span>
                          <span
                            className={styles.highlight}
                          >{`${attemptPronunciation || 0}/${WORD_PRACTICE_ATTEMPT_MAX}`}</span>
                        </div>
                      </div>
                      <div className={styles.item}>
                        <div className={styles.label}>{`Usage:`}</div>
                        <div className={styles.content}>
                          <span>{`Attempts `}</span>
                          <span
                            className={styles.highlight}
                          >{`${attemptUsage || 0}/${SENTENCE_PICKING_PRACTICE_ATTEMPT_MAX}`}</span>
                        </div>
                      </div>
                      <div className={styles.item}>
                        <div className={styles.label}>{`Spelling 1:`}</div>
                        <div className={styles.content}>
                          <span>{`Attempts `}</span>
                          <span
                            className={styles.highlight}
                          >{`${attemptSpelling1 || 0}/${SENTENCE_PICKING_PRACTICE_ATTEMPT_MAX}`}</span>
                        </div>
                      </div>
                      <div className={styles.item}>
                        <div className={styles.label}>{`Spelling 2:`}</div>
                        <div className={styles.content}>
                          <span>{`Attempts `}</span>
                          <span
                            className={styles.highlight}
                          >{`${attemptSpelling2 || 0}/${SENTENCE_PICKING_PRACTICE_ATTEMPT_MAX}`}</span>
                        </div>
                      </div>
                      <div className={styles.item}>
                        <div className={styles.label}>{`Dictation:`}</div>
                        <div className={styles.content}>
                          <span>{`Attempts `}</span>
                          <span
                            className={styles.highlight}
                          >{`${attemptDictation || 0}/${WORD_SPELLING_PRACTICE_ATTEMPT_MAX}`}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* <div className={styles.footer}></div> */}
          </div>
        )}
      </div>
    </Modal>
  )
}

export default WordDetailDialog
