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
import { cmsUserActions, selectCmsUser } from '~/redux/cmsUser/slice'
import { useDispatch } from 'react-redux'
import ImportDialog from '../ImportDialog'

interface Props {}

export default function ListToolbar({}: Props) {
  const router = useRouter()
  const dispatch = useDispatch()

  const { listPagination } = useSelector(selectCmsUser)
  const { total } = listPagination

  const handleImport = () => {
    dispatch(
      cmsUserActions.setImportProps({
        show: true,
      }),
    )
  }

  const handleAdd = () => {
    router.push(`/cms/users/create`)
  }

  const handleReload = () => {
    dispatch(cmsUserActions.setReloadList(true))
  }

  const handleSetting = () => {
    // TODO:
  }

  return (
    <>
      <div className={`flex items-center gap-4 px-2 py-4`}>
        <div className={`flex-1 ${styles.title}`}>{total} Users</div>
        <ListSorting />
        <div className={`flex items-center gap-2`}>
          <Button onClick={handleImport}>Import</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Add New
          </Button>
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
      <ImportDialog />
    </>
  )
}
