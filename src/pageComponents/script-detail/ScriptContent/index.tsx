import React, { useMemo } from 'react'
import styles from './index.module.scss'
import { useSelector } from 'react-redux'
import {
  selectScripts,
  scriptsAction,
  useSelectScriptDetailContent,
} from '~/redux/scripts/slice'
import classNames from 'classnames'
import { splitWithSeparators } from '~/utils/utils'
import { isEnableHighlight } from '~/pageComponents/personalize-script/constants'

const paragraphSeparators = [
  '\n', // 换行符
  '\r\n', // Windows换行符
  // '\r', // Mac旧版换行符
  // '\t',   // 制表符
  // '  ',   // 双空格（有时用作段落分隔）
]

const sentenceEndPunctuation = [
  '.', // 英文句号
  '!', // 英文感叹号
  '?', // 英文问号
  '。', // 中文句号
  '！', // 中文感叹号
  '？', // 中文问号
  '…', // 省略号
  '...', // 英文省略号
  '；', // 中文分号（有时用作句末）
  ';', // 英文分号（有时用作句末）
]

const nextToReadIndicatorPreserve = 1

const isDebugPrint = false
const isDebugUI = false
const isDebugging = isDebugPrint || isDebugUI

interface Props {}

export default function ScriptContent({}: Props) {
  const { scriptDetailInfo, isRecordingUserAudio } = useSelector(selectScripts)
  const { fragments } = useSelectScriptDetailContent()

  const scriptContent = scriptDetailInfo?.script ?? ''

  const paragraphs = useMemo(() => {
    return splitWithSeparators(scriptContent, paragraphSeparators)
  }, [scriptContent])

  const lastReadIndex = useMemo(() => {
    return fragments.findLastIndex((item) => item.type === 'read')
  }, [fragments])
  const lastReadFragment = fragments[lastReadIndex]

  const paragraphsWithReadSign = useMemo(() => {
    if (isDebugPrint) {
      console.log('paragraphs', paragraphs)
      console.log('fragments', fragments)
    }
    const paragraphsData = paragraphs.map((v, i) => {
      return {
        paragraph: v,
        type: 'unread',
        sentences: splitWithSeparators(v, sentenceEndPunctuation).map(
          (v, i) => {
            return {
              sentence: v,
              type: 'unread',
            }
          },
        ),
      }
    })
    if (isDebugPrint) {
      console.log('paragraphsData', paragraphsData)
    }
    const fragmentsMergeBySameReadType = fragments.reduce(
      (acc: typeof fragments, fragment) => {
        const lastFragment = acc[acc.length - 1]
        if (
          lastFragment &&
          lastFragment.type === fragment.type &&
          scriptContent.includes(lastFragment.content + fragment.content)
        ) {
          lastFragment.content += fragment.content
        } else {
          acc.push({ ...fragment })
        }
        return acc
      },
      [],
    )
    if (isDebugPrint) {
      console.log(
        'fragmentsMergeBySameReadType',
        fragmentsMergeBySameReadType,
        fragments,
      )
    }
    const fragmentsSeparatedByEndPunctuation =
      fragmentsMergeBySameReadType.reduce(
        (acc: { type: string; sentence: string }[], fragment) => {
          return [
            ...acc,
            ...splitWithSeparators(fragment.content, sentenceEndPunctuation)
              .map((v, i) => {
                return {
                  type: fragment.type,
                  sentence: v,
                }
              })
              .filter((v) => !sentenceEndPunctuation.includes(v.sentence)),
          ]
        },
        [],
      )
    if (isDebugPrint) {
      console.log(
        'fragmentsSeparatedByEndPunctuation',
        fragmentsSeparatedByEndPunctuation,
      )
    }
    let lastReadMatchedFragmentIndex = 0
    paragraphsData.forEach((paragraphItem, paragraphIndex) => {
      // console.log('paragraphItem', paragraphItem)
      paragraphItem.sentences.forEach((sentenceItem, sentenceIndex) => {
        // console.log('sentenceItem', sentenceItem)
        const restToCheckFragments = fragmentsSeparatedByEndPunctuation.slice(
          lastReadMatchedFragmentIndex,
        )
        const readMatchedFragmentIndex = restToCheckFragments.findIndex(
          (fragment) =>
            !sentenceEndPunctuation.includes(fragment.sentence) &&
            fragment.sentence.split(/\s/).filter((v) => !!v).length >= 2 &&
            sentenceItem.sentence.includes(fragment.sentence) &&
            fragment.type === 'read',
        )
        // console.log('restToCheckFragments', restToCheckFragments)
        if (readMatchedFragmentIndex > -1) {
          sentenceItem.type = 'read'
          paragraphItem.type = 'read'
          lastReadMatchedFragmentIndex =
            lastReadMatchedFragmentIndex + readMatchedFragmentIndex
          // console.log(
          //   readMatchedFragmentIndex,
          //   readMatchedFragmentIndex > -1 ? 'read' : 'unread',
          //   restToCheckFragments[readMatchedFragmentIndex],
          // )
        }
      })
    })
    if (isDebugPrint) {
      console.log('paragraphsDataProcessed', paragraphsData)
    }
    return paragraphsData
  }, [paragraphs, fragments, scriptContent])

  const { lastReadParagraphIndex, lastReadSentenceIndex } = useMemo(() => {
    const lastReadParagraphIndex =
      paragraphsWithReadSign.findLastIndex((v) => v.type === 'read') ?? 0
    const lastReadSentenceIndex =
      paragraphsWithReadSign[lastReadParagraphIndex]?.sentences?.findLastIndex(
        (v) => v.type === 'read',
      ) ?? -1
    if (isDebugPrint) {
      console.log('lastReadParagraphIndex', lastReadParagraphIndex)
      console.log('lastReadSentenceIndex', lastReadSentenceIndex)
    }
    return { lastReadParagraphIndex, lastReadSentenceIndex }
  }, [paragraphsWithReadSign])

  return (
    <>
      {/* <div className={classNames(styles.textScript)}>
        {paragraphs.map((v, i) => {
          return (
            <div key={i} className={styles.textParagraph}>
              {v.trim()}
            </div>
          )
        })}
      </div> */}
      {isDebugUI && (
        <>
          <div className={classNames(styles.textScript)}>
            {paragraphsWithReadSign.map((v, i) => {
              // const sentences = splitWithSeparators(v, sentenceEndPunctuation)
              const sentences = v.sentences
              return (
                <div
                  key={i}
                  className={classNames(styles.textParagraph, `bg-[#b4aeb0]`)}
                >
                  {sentences.map((sentence, i) => {
                    return (
                      <span
                        key={i}
                        className={classNames(styles.textSentence, {
                          [`bg-white`]:
                            !sentenceEndPunctuation.includes(
                              sentence.sentence,
                            ) && sentence.type === 'unread',
                          [`bg-red-500`]:
                            !sentenceEndPunctuation.includes(
                              sentence.sentence,
                            ) && sentence.type === 'read',
                        })}
                      >
                        {sentence.sentence}
                      </span>
                    )
                  })}
                </div>
              )
            })}
          </div>
          <div className={`flex flex-col gap-1`}>
            {fragments.map((item, index) => {
              return (
                <div
                  key={item.sequence}
                  className={classNames(
                    `px-2 rounded-[8px] whitespace-pre-wrap`,
                    item.type === 'read'
                      ? `opacity-50 bg-[#dfdfdf]`
                      : `bg-white`,
                  )}
                >
                  {item.content}
                </div>
              )
            })}
          </div>
        </>
      )}
      <div className={classNames(styles.textScript)}>
        {paragraphsWithReadSign.map((paragraphItem, paragraphIndex) => {
          const sentences = paragraphItem.sentences
          return (
            <div
              key={paragraphIndex}
              className={classNames(styles.textParagraph)}
            >
              {sentences.map((sentenceItem, sentenceIndex) => {
                const isSentenceRead =
                  paragraphIndex < lastReadParagraphIndex ||
                  (paragraphIndex === lastReadParagraphIndex &&
                    sentenceIndex < lastReadSentenceIndex)
                const isSentenceReading =
                  paragraphIndex === lastReadParagraphIndex &&
                  sentenceIndex === lastReadSentenceIndex

                const shouldSkipPunctuationSentenceAmountAtLastReadParagraph =
                  paragraphIndex === lastReadParagraphIndex &&
                  sentenceIndex > lastReadSentenceIndex
                    ? sentences
                        .slice(lastReadSentenceIndex, sentenceIndex)
                        .filter(
                          (sentenceItem) =>
                            !sentenceEndPunctuation.includes(
                              sentenceItem.sentence,
                            ),
                        ).length
                    : paragraphIndex === lastReadParagraphIndex + 1
                      ? sentences
                          .slice(lastReadSentenceIndex)
                          .filter((sentenceItem) =>
                            sentenceEndPunctuation.includes(
                              sentenceItem.sentence,
                            ),
                          ).length
                      : 0
                const shouldSkipPunctuationSentenceAmountAtNextReadParagraph =
                  paragraphIndex === lastReadParagraphIndex + 1
                    ? sentences
                        .slice(0, sentenceIndex)
                        .filter((sentenceItem) =>
                          sentenceEndPunctuation.includes(
                            sentenceItem.sentence,
                          ),
                        ).length
                    : 0

                const isSentenceNextToRead =
                  lastReadParagraphIndex >= 0
                    ? // with read recognition result
                      (paragraphIndex === lastReadParagraphIndex &&
                        sentenceIndex > lastReadSentenceIndex &&
                        sentenceIndex <=
                          lastReadSentenceIndex +
                            shouldSkipPunctuationSentenceAmountAtLastReadParagraph +
                            nextToReadIndicatorPreserve) ||
                      (paragraphIndex === lastReadParagraphIndex + 1 &&
                        lastReadSentenceIndex +
                          shouldSkipPunctuationSentenceAmountAtLastReadParagraph ===
                          paragraphsWithReadSign[paragraphIndex - 1]?.sentences
                            ?.length -
                            1 &&
                        0 +
                          shouldSkipPunctuationSentenceAmountAtNextReadParagraph ===
                          sentenceIndex)
                    : // without read recognition result (on first start reading)
                      0 === paragraphIndex &&
                        0 +
                          shouldSkipPunctuationSentenceAmountAtNextReadParagraph >=
                          sentenceIndex
                      ? true
                      : false

                return (
                  <span
                    key={sentenceIndex}
                    className={classNames({
                      [styles.textRead]:
                        isEnableHighlight &&
                        isRecordingUserAudio &&
                        isSentenceRead,
                      [styles.textToRead]:
                        isEnableHighlight &&
                        isRecordingUserAudio &&
                        (isSentenceReading || isSentenceNextToRead),
                    })}
                  >
                    {sentenceItem.sentence}
                  </span>
                )
              })}
            </div>
          )
        })}
      </div>
    </>
  )
}
