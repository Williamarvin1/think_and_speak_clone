import React from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { useSelector } from 'react-redux'
import { scriptsAction, selectScripts } from '~/redux/scripts/slice'
import { PlusOutlined } from '@ant-design/icons'
import { useDispatch } from 'react-redux'
import PageTitle from '../PageTitle'
import PreviewControlVisible from '~/components/StudentLayout/PreviewControlVisible'
import { checkSubscriptionBeforeAction } from '~/pageComponents/subscription/utils'

interface Props {}

export default function PageHeader({}: Props) {
  const dispatch = useDispatch()
  const { practiceScripts: list, scriptListMax } = useSelector(selectScripts)

  const handleBtnAddClick = checkSubscriptionBeforeAction(() => {
    dispatch(scriptsAction.toggleAddScriptDialog(true))
  })

  const isScriptsLessThanMax = list.length < scriptListMax

  return (
    <div className={`${styles.pageHeader}`}>
      <div className={`${styles.pageHeaderMain}`}>
        <PageTitle />
      </div>
      <PreviewControlVisible>
        <div className={`${styles.pageHeaderExtra}`}>
          <button
            className={`${stylesButton['btn-primary']} tour-target-script-add`}
            type="button"
            onClick={handleBtnAddClick}
          >
            <div className={`flex justify-center items-center gap-1`}>
              <span>Add New</span>
              <PlusOutlined style={{ fontSize: 16 }} />
            </div>
          </button>
        </div>
      </PreviewControlVisible>
    </div>
  )
}
