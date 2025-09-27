import React, { useEffect, useRef, useState } from 'react'
import styles from './index.module.scss'
import { Button, message, Modal, Table } from 'antd'
import {
  GetProgressReportStudentLessonDetailResponse,
  LessonProgress,
  useCallGetProgressReportStudentLessonDetail,
} from '~/api/call/adminPlatform/callSchoolApi'
import classNames from 'classnames'
import ScoreBadge from '../ScoreBadge'
import EarListening from '~/assets/icons/EarListening'
import { useAudio } from 'react-use'
import VolumeIcon from '~/assets/icons/VolumeIcon'
import { useRouter } from 'next/router'
import { selectCmsProgressReport } from '~/redux/cmsProgressReport/slice'
import { useSelector } from 'react-redux'

const placeholder = '-'

const getPhonemeAssessPropsByScore = (score: number) => {
  const assessStyles = [
    {
      style: classNames(styles.assessBlue),
      min: 91,
      max: 100,
    },
    {
      style: classNames(styles.assessGreen),
      min: 71,
      max: 90,
    },
    {
      style: classNames(styles.assessYellow),
      min: 61,
      max: 70,
    },
    {
      style: classNames(styles.assessOrange),
      min: 51,
      max: 60,
    },
    { style: classNames(styles.assessRed), min: 0, max: 50 },
    // { style: classNames(styles.assessRed), min: 1, max: 50 },
    // { style: classNames(styles.assessGray), min: 0, max: 0 },
  ]
  const target = assessStyles.find(
    ({ min, max }) => Math.floor(score) >= min && Math.floor(score) <= max,
  )
  return {
    style: target?.style,
  }
}

type ListItem = GetProgressReportStudentLessonDetailResponse['data'][number]

export interface LessonDetailDialogProps {
  open: boolean
  onClose: () => any
  dataObj: LessonProgress | null
}

export default function LessonDetailDialog(props: LessonDetailDialogProps) {
  const { open, onClose, dataObj } = props

  // const router = useRouter()
  // const userId = Number.parseInt(String(router.query.userId))

  const { viewingStudentId: userId } = useSelector(selectCmsProgressReport)

  const [data, setData] = useState<
    GetProgressReportStudentLessonDetailResponse['data'] | null
  >(null)
  const { call, isLoading } = useCallGetProgressReportStudentLessonDetail()

  const refIsWordAutoPlayed = useRef(false)
  const [activeWord, setActiveWord] = useState<ListItem | null>(null)
  const [wordAudioUrl, setWordAudioUrl] = useState('')
  const [audio, state, controls, ref] = useAudio({
    src: wordAudioUrl,
    autoPlay: true,
  })

  const lessonTitle =
    `${['Lesson', dataObj?.sequence].filter((v) => v).join(' ')}: ` +
    dataObj?.name

  const handleWordAudio = (item: ListItem) => {
    console.log('handleWordAudio', item)
    if (!activeWord) {
      if (item.audioUrl) {
        setActiveWord(item)
        setWordAudioUrl(item.audioUrl)
        refIsWordAutoPlayed.current = false
      }
      return
    }
    if (activeWord.vocabulary === item.vocabulary) {
      if (state.playing) {
        controls.pause()
        controls.seek(0)
      } else {
        controls.play()
      }
      return
    }

    if (state.playing) {
      controls.pause()
      controls.seek(0)
    }
    if (item.audioUrl) {
      setActiveWord(item)
      setWordAudioUrl(item.audioUrl)
      refIsWordAutoPlayed.current = false
    }
  }

  // Autoplay word audio on fetching word audio url done
  useEffect(() => {
    if (activeWord && wordAudioUrl && !refIsWordAutoPlayed.current) {
      console.log('autoPlay')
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
        content: `Playing word: ${activeWord?.vocabulary}`,
        duration: 0,
      })
    } else {
      message.destroy(msgKey)
    }
    return () => {
      message.destroy(msgKey)
    }
  }, [state.playing, activeWord?.vocabulary])

  useEffect(() => {
    const fetchData = async () => {
      const msgKey = Date.now().toString()
      if (!userId || !dataObj?.contentId) {
        return
      }
      try {
        const reqData = {
          schoolId: null,
          userId,
          contentId: dataObj?.contentId,
        }
        const result = await call(reqData)
        console.log('call', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          throw new Error(error?.message)
        }
        setData(Array.isArray(data) ? data : [])
      } catch (err: any) {
        console.log(`call err`, err)
        message.error({
          key: msgKey,
          content: err?.message || 'Request failed',
        })
        setData([])
      }
    }

    if (open && dataObj && !data && !isLoading) {
      fetchData()
    }
    if (!open) {
      setData(null)
    }
  }, [call, data, dataObj, isLoading, open, userId])

  useEffect(() => {
    if (!open) {
      setData(null)
      setActiveWord(null)
      setWordAudioUrl('')

      if (state.playing) {
        controls.pause()
      }
    }
  }, [open, state.playing, controls])

  return (
    <Modal
      open={open}
      width={1024}
      title={null}
      footer={null}
      closable={true}
      keyboard={false}
      mask={true}
      destroyOnClose={true}
      onCancel={onClose}
    >
      <div
        className={`px-2 pt-12 pb-6 text-[16px] font-medium leading-[24px] text-[#666]`}
      >
        <div
          className={`flex flex-col gap-4 px-4 pt-6 pb-8 border-[1px] border-solid border-[#0000001A] rounded-[8px]`}
        >
          <div>
            {`${lessonTitle}`}{' '}
            <span className={`text-[#000000D9]`}>{`Details`}</span>
          </div>
          <div className={classNames(styles.table)}>
            <Table<ListItem>
              loading={isLoading}
              rowKey={'vocabulary'}
              tableLayout="fixed"
              scroll={{ x: true }}
              bordered={true}
              dataSource={data || []}
              pagination={false}
              columns={[
                {
                  dataIndex: `index`,
                  title: () => null,
                  className: `bg-[#fbfbfb]`,
                  align: 'center',
                  width: 60,
                  render(value, record, index) {
                    return (
                      <div>
                        {(index + 1).toLocaleString(undefined, {
                          minimumIntegerDigits: 2,
                        })}
                      </div>
                    )
                  },
                },
                {
                  dataIndex: `Mispronounced words`,
                  title: `Mispronounced words`,
                  align: 'center',
                  render(value, record, index) {
                    const isPhonemeValid =
                      record.phonemeScores?.filter(({ phoneme }) => !!phoneme)
                        ?.length > 0
                    const isUserPhonemeValid =
                      record.phonemeScores?.filter(
                        ({ voicePhoneme }) => !!voicePhoneme.trim(),
                      )?.length > 0
                    const phonemeWholeWithStyle = (
                      <div>
                        /
                        {record.phonemeScores?.map((item, index) => {
                          const isPhonemeMatched =
                            item.phoneme === item.voicePhoneme
                          return (
                            <span
                              key={item.phoneme + index}
                              className={
                                isPhonemeMatched || !isUserPhonemeValid
                                  ? ``
                                  : getPhonemeAssessPropsByScore(100).style
                              }
                            >
                              {item.phoneme}
                            </span>
                          )
                        })}
                        /
                      </div>
                    )
                    const userPhonemeWholeWithStyle = (
                      <div>
                        /
                        {record.phonemeScores?.map((item, index) => {
                          const isPhonemeMatched =
                            item.phoneme === item.voicePhoneme
                          return (
                            <span
                              key={item.voicePhoneme + index}
                              className={
                                isPhonemeMatched
                                  ? ``
                                  : getPhonemeAssessPropsByScore(1).style
                              }
                            >
                              {item.voicePhoneme.trim()}
                            </span>
                          )
                        })}
                        /
                      </div>
                    )

                    return (
                      <div
                        className={`flex justify-center items-start gap-1 text-nowrap`}
                      >
                        <div className={`text-[#222]`}>{record.vocabulary}</div>
                        <div className={`flex flex-col items-center`}>
                          {isPhonemeValid && phonemeWholeWithStyle}
                          {isUserPhonemeValid && userPhonemeWholeWithStyle}
                        </div>
                        {record.audioUrl && (
                          <Button
                            className={`p-0 min-h-[22px] h-auto`}
                            type="link"
                            onClick={() => handleWordAudio(record)}
                          >
                            <EarListening />
                          </Button>
                        )}
                      </div>
                    )
                  },
                },
                {
                  dataIndex: `Learning Context`,
                  title: `Learning Context`,
                  align: 'center',
                  render(value, record, index) {
                    // return (
                    //   <div className={`text-[#666] text-left`}>
                    //     {`Effective`}
                    //     {` `}
                    //     <span
                    //       className={`font-medium text-[#222]`}
                    //     >{`communication`}</span>
                    //     {` `}
                    //     {`is key to building strong relationships, whether in personal or professional settings.`}
                    //   </div>
                    // )
                    return (
                      <div className={`text-[#666] text-left`}>
                        {record.sentenceText
                          .split(record.vocabulary)
                          .map((value, index, arr) => {
                            return (
                              <>
                                {value}
                                {arr.length - 1 === index ? null : (
                                  <span
                                    className={`font-medium text-[#222] underline`}
                                  >
                                    {record.vocabulary}
                                  </span>
                                )}
                              </>
                            )
                          })}
                      </div>
                    )
                  },
                },
                {
                  dataIndex: `Score`,
                  title: `Score`,
                  align: 'center',
                  render(value, record, index) {
                    const score = record.score
                    if ('number' !== typeof score) {
                      return placeholder
                    }
                    return <ScoreBadge score={score} />
                  },
                },
              ]}
            />
            {audio}
          </div>
        </div>
      </div>
    </Modal>
  )
}
