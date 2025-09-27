import {} from 'react'
import styles from './index.module.scss'
import ListSorting from '../ListSorting'
import { Button, Tooltip } from 'antd'
import {
  PlusOutlined,
  ReloadOutlined,
  SettingOutlined,
} from '@ant-design/icons'
import { useRouter } from 'next/router'
import { useSelector } from 'react-redux'
import { cmsOrderActions, selectCmsOrder } from '~/redux/cmsOrder/slice'
import { useDispatch } from 'react-redux'

interface Props {}

export default function ListToolbar({}: Props) {
  const router = useRouter()
  const dispatch = useDispatch()

  const { listPagination } = useSelector(selectCmsOrder)
  const { total } = listPagination

  const handleAdd = () => {
    router.push(`/cms/users/create`)
  }

  const handleReload = () => {
    dispatch(cmsOrderActions.setReloadList(true))
  }

  const handleSetting = () => {
    // TODO:
  }

  return (
    <>
      <div className={`flex items-center gap-4 px-2 py-4`}>
        <div className={`flex-1 ${styles.title}`}>{total} Orders</div>
        <ListSorting />
        <div className={`flex items-center gap-2`}>
          {/* <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Add New
          </Button> */}
        </div>
        <div className={styles.listToolbarSettings}>
          <Tooltip title="Reload">
            <div
              className={styles.listToolbarSettingsItem}
              onClick={handleReload}
            >
              <ReloadOutlined />
            </div>
          </Tooltip>
          {/* <Tooltip title="Setting">
          <div
            className={styles.listToolbarSettingsItem}
            onClick={handleSetting}
          >
            <SettingOutlined />
          </div>
        </Tooltip> */}
        </div>
      </div>
    </>
  )
}
