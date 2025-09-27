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
import { cmsLessonActions, selectCmsLesson } from '~/redux/cmsLesson/slice'
import { useDispatch } from 'react-redux'
import ImportDialog from '../ImportDialog'

interface Props {}

export default function ListToolbar({}: Props) {
  const router = useRouter()
  const dispatch = useDispatch()

  const cmsLessonState = useSelector(selectCmsLesson)
  const { total } = cmsLessonState.listPagination

  const handleImport = () => {
    dispatch(
      cmsLessonActions.setImportProps({
        show: true,
      }),
    )
  }

  const handleAdd = () => {
    router.push('/cms/lessons/create')
  }

  const handleReload = () => {
    dispatch(cmsLessonActions.setReloadList(true))
  }

  const handleSetting = () => {
    // TODO:
  }

  return (
    <>
      <div className={`flex items-center gap-4 px-2 py-4`}>
        <div className={`flex-1 ${styles.title}`}>{total} Lessons</div>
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
