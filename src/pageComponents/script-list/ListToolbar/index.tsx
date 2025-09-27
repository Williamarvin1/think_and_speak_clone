import React from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { Flex } from 'antd'
import ListFiltering from '../ListFiltering/index'
import ListSorting from '../ListSorting/index'
import ListFilteringTags from '../ListFilteringTags'
import PreviewControlVisible from '~/components/StudentLayout/PreviewControlVisible'
import { PlusOutlined } from '@ant-design/icons'
import { checkSubscriptionBeforeAction } from '~/pageComponents/subscription/utils'
import { useDispatch } from 'react-redux'
import { scriptsAction } from '~/redux/scripts/slice'

interface Props {}

const ListToolbar: React.FC<Props> = ({}) => {
  const dispatch = useDispatch()

  const handleBtnAddClick = checkSubscriptionBeforeAction(() => {
    dispatch(scriptsAction.toggleAddScriptDialog(true))
  })

  return (
    <Flex className={`${styles.listControl}`} vertical={true} gap={16}>
      <div className={styles.listFilterFormAndAction}>
        <div className={`flex-1`}>
          <ListFiltering />
        </div>
        <PreviewControlVisible>
          <div className={`flex-none`}>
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
      <div className={styles.listFilterTagsAndSort}>
        <div className={`flex-1`}>
          <ListFilteringTags />
        </div>
        <ListSorting />
      </div>
    </Flex>
  )
}

export default ListToolbar
