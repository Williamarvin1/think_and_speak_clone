import React, { useEffect } from 'react'
import styles from './index.module.scss'
import { useSelector } from 'react-redux'
import { selectVocabBank, vocabBankActions, VocabBankState } from '../../slice'
import classNames from 'classnames'
import { useDispatch } from 'react-redux'
import WordDetailDialog from '../WordDetailDialog'
import { useCallGetListWordOnRound } from '~/api/call/studentPlatform/callVocabBankApi'
import { Empty, message, Skeleton } from 'antd'

export interface WordListProps {}

export default function WordList(props: WordListProps) {
  const {} = props

  const dispatch = useDispatch()

  const {
    call: callGetListWord,
    isLoading: isLoadingGetListWord,
    data: dataGetListWord,
  } = useCallGetListWordOnRound()

  const { practicingLevel, wordListData } = useSelector(selectVocabBank)
  // const wordListData = Array.from({ length: 1000 }).map((_, index) => ({}))

  const handleClick = (item: VocabBankState['wordListData'][number]) => {
    dispatch(
      vocabBankActions.setWordDetailProps({
        open: true,
        dataId: item?.vocabWordId,
        dataObj: item,
      }),
    )
  }

  useEffect(() => {
    const fetchList = async () => {
      const msgKey = Date.now().toString()
      try {
        const reqData = {
          roundId: practicingLevel?.currentRoundId,
        }
        const result = await callGetListWord(reqData)
        console.log('callGetListWord', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          throw new Error(error?.message)
        }
        dispatch(
          vocabBankActions.setState({
            wordListData: Array.isArray(data) ? data : [],
          }),
        )
      } catch (err: any) {
        console.log('callGetListWord err', err)
        message.error({
          content: err?.message || `Request failed`,
          key: msgKey,
        })
      }
    }

    if (practicingLevel?.currentRoundId) {
      fetchList()

      return () => {
        // dispatch(vocabBankActions.())
      }
    }
  }, [practicingLevel?.currentRoundId])

  return (
    <>
      <div className={styles.listContainer}>
        <div className={styles.layout}>
          <div className={styles.heading}>
            <div
              className={``}
            >{`Total ${wordListData?.length || 0} words`}</div>
          </div>
          <div className={styles.main}>
            {!dataGetListWord && isLoadingGetListWord ? (
              <Skeleton active />
            ) : 0 === wordListData?.length ? (
              <Empty
                className={`h-full flex justify-center items-center`}
                image={null}
              />
            ) : (
              <div className={styles.list}>
                {wordListData.map((item, index) => {
                  return (
                    <div
                      key={index}
                      className={classNames(styles.listItem, {
                        [styles.active]: false,
                      })}
                      onClick={() => handleClick(item)}
                    >
                      <div className={styles.listItemContent}>
                        <div className={`flex flex-col gap-1`}>
                          <div className={`flex items-center gap-4`}>
                            <div className={styles.primary}>
                              {item.vocabWord}
                            </div>
                            {/* <div className={styles.secondary}>{`/word/`}</div> */}
                          </div>
                          {/* <div className={``}>{`n. 单词`}</div> */}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
      <WordDetailDialog />
    </>
  )
}
