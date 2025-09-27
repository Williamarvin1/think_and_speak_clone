import { FC, useEffect, useMemo } from 'react'
import { Divider, Flex, message, Modal } from 'antd'
import styles from './DictionaryDialog.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import Image from 'next/image'
import { useSelector } from 'react-redux'
import { AppState } from '~/redux/store'
import { useDispatch } from 'react-redux'
import { selectWords, wordsAction } from '~/redux/words/slice'
import DictionaryExplanationIcon from '~/assets/icons/DictionaryExplanationIcon'
import DictionaryExampleIcon from '~/assets/icons/DictionaryExampleIcon'
import { useCallGetDictionary } from '~/api/call/studentPlatform/callWordsApi'
import { capitalize } from 'lodash'
import { PART_OF_SPEECH } from '~/constant/words'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import {
  sentenceTranslationDefault,
  sentenceTranslationOptions,
  localeEn,
  localeZhHK,
  localeZhCN,
} from '~/constant/speakExercise'
import { formDefnSettingGlobal } from '../settings/constants'

const descDict = {
  [localeEn]: {
    explanation: 'Explanation',
    example: 'Example',
  },
  [localeZhHK]: {
    explanation: '解釋',
    example: '例句',
  },
  [localeZhCN]: {
    explanation: '解释',
    example: '例句',
  },
}

interface Props {}

const DictionaryDialog: FC<Props> = ({}) => {
  const dispatch = useDispatch()

  const { userSetting } = useSelector(selectAppStudentPlatform)
  const translationLocale =
    userSetting?.[formDefnSettingGlobal.exerciseTranslation.key] ||
    sentenceTranslationDefault
  const optionTranslation = useMemo(() => {
    return sentenceTranslationOptions.find((option) => {
      return option.value === translationLocale
    })
  }, [translationLocale])
  const isShowTranslation = !!optionTranslation?.i18n
  const dictLang = optionTranslation?.dictLang || 'en-tw'

  const { open } = useSelector(selectWords).dictionaryDialog
  const { wordDetailInfo } = useSelector(selectWords)

  const {
    callGetDictionary,
    isLoading: isLoadingGetDictionary,
    data: dataGetDictionary,
  } = useCallGetDictionary()

  useEffect(() => {
    const fetchDictionary = async () => {
      try {
        const reqData = {
          language: dictLang,
          entry: wordDetailInfo?.vocabulary!,
        }
        const result = await callGetDictionary(reqData)
        console.log('callGetDictionary', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error)
        }
      } catch (err: any) {
        console.log('callGetDictionary error', err)
        // message.error({ content: err?.message || `Request failed` })
      }
    }
    if (wordDetailInfo?.vocabulary) {
      fetchDictionary()
    }
  }, [callGetDictionary, dictLang, wordDetailInfo?.vocabulary])

  const {
    pos,
    posTranslation,
    explanation,
    explanationTranslation,
    examples,
    // example,
    // exampleTranslation,
  } = useMemo(() => {
    if (!wordDetailInfo || !dataGetDictionary) {
      return {
        pos: '',
        posTranslation: '',
        explanation: '',
        explanationTranslation: '',
        example: '',
        exampleTranslation: '',
      }
    }
    const pos = wordDetailInfo.partOfSpeech
    const posOption = Object.values(PART_OF_SPEECH).find(
      ({ value }) => value.toLowerCase() === pos?.toLowerCase(),
    )
    const posTranslation =
      posOption?.labelI18N && translationLocale in posOption.labelI18N
        ? posOption.labelI18N[
            translationLocale as keyof typeof posOption.labelI18N
          ]
        : ''
    const definitions =
      dataGetDictionary.definition?.filter(
        ({ pos: _pos }) => _pos?.toLowerCase() === pos?.toLowerCase(),
      ) ?? []
    const definitionFromAI = dataGetDictionary.definition?.find(
      ({ id }) => wordDetailInfo?.dictionaryId === id,
    )
    const targetDefn =
      wordDetailInfo?.partOfSpeech?.toLowerCase() === definitionFromAI?.pos
        ? definitionFromAI
        : definitions.find(({ translation }) => translation) || definitions[0]

    return {
      pos,
      posTranslation,
      explanation: targetDefn?.text || '',
      explanationTranslation: targetDefn?.translation || '',
      examples: targetDefn?.example || [],
      // example: targetDefn?.example?.[0]?.text || '',
      // exampleTranslation: targetDefn?.example?.[0]?.translation || '',
    }
  }, [wordDetailInfo, dataGetDictionary, translationLocale])

  const handleClose = () => {
    dispatch(wordsAction.toggleDictionaryDialog(false))
  }

  return (
    <Modal
      className={styles.dialog}
      open={open}
      loading={isLoadingGetDictionary}
      centered={true}
      closable={true}
      keyboard={false}
      mask={true}
      footer={null}
      title={null}
      onCancel={handleClose}
    >
      <div className={styles.dialogBody}>
        <Flex vertical={true} gap={32}>
          <Flex vertical={true} gap={8}>
            <h1>
              <Flex align="center" gap={8}>
                <div>{capitalize(wordDetailInfo?.vocabulary || '')}</div>
                <div></div>
              </Flex>
            </h1>
            <h2>
              <Flex align="center" gap={8}>
                <div className={`italic`}>{capitalize(pos)}</div>
                {isShowTranslation && <div>{posTranslation}</div>}
              </Flex>
            </h2>
          </Flex>
          <Divider className={`m-0`}></Divider>
          <Flex className={styles.descItem} vertical={true} gap={20}>
            <Flex className={styles.descTitle} align="center" gap={8}>
              <DictionaryExplanationIcon />
              <div>{descDict[localeEn]?.explanation}</div>
              {isShowTranslation && translationLocale in descDict && (
                <div>
                  {
                    descDict[translationLocale as keyof typeof descDict]
                      ?.explanation
                  }
                </div>
              )}
            </Flex>
            <Flex className={styles.descContent} vertical={true} gap={10}>
              <div>{explanation}</div>
              {isShowTranslation && <div>{explanationTranslation}</div>}
            </Flex>
          </Flex>
          <Flex className={styles.descItem} vertical={true} gap={20}>
            <Flex className={styles.descTitle} align="center" gap={8}>
              <DictionaryExampleIcon />
              <div>{descDict[localeEn]?.example}</div>
              {isShowTranslation && translationLocale in descDict && (
                <div>
                  {
                    descDict[translationLocale as keyof typeof descDict]
                      ?.example
                  }
                </div>
              )}
            </Flex>
            <Flex className={styles.descContent} vertical={true} gap={20}>
              {examples?.map((example, index) => {
                return (
                  <Flex key={example.id} vertical={true} gap={10}>
                    <div>{example.text || ''}</div>
                    {isShowTranslation && (
                      <div>{example.translation || ''}</div>
                    )}
                  </Flex>
                )
              })}
            </Flex>
          </Flex>
        </Flex>
      </div>
    </Modal>
  )
}

export default DictionaryDialog
