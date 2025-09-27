import {} from 'react'
import styles from './index.module.scss'
import Image from 'next/image'
import imageStudentPlatformAvatar from '~/assets/icons/StudentPlatformAvatar.svg'
import { useSelector, useDispatch } from 'react-redux'
import { AppState } from '~/redux/store'
import { userAction } from '~/redux/user/userSlice'
import Dropdown from 'antd/es/dropdown/dropdown'
import { MenuProps } from 'antd/lib'
import { selectAppCms } from '~/redux/appCms/slice'
import { APP_TITLE } from '~/constant/app'

interface Props {}

const AppHeader = ({}: Props) => {
  const dispatch = useDispatch()

  const { userInfo } = useSelector(selectAppCms)

  const nickName = [userInfo?.firstname, userInfo?.lastname]
    .filter((v) => v)
    .join(' ')

  const userMenuItems: MenuProps['items'] = [
    { key: 'logout', label: 'Log Out' },
  ]

  const handleDropdownUserMenuItemClick: MenuProps['onClick'] = ({ key }) => {
    if ('logout' === key) {
      dispatch(userAction.logoutAdminPlatform())
    }
  }
  return (
    <div className={styles.appHeader}>
      <div className={`flex justify-between items-center h-full`}>
        <div className={`flex items-center h-full px-4`}>
          <div className={styles.appTitle}>{APP_TITLE}</div>
        </div>
        <div className={`flex items-center h-full pr-4`}>
          <Dropdown
            menu={{
              items: userMenuItems,
              onClick: handleDropdownUserMenuItemClick,
            }}
            trigger={['click']}
          >
            <div className={styles.userInfo}>
              <Image
                className={styles.userAvatar}
                width={32}
                height={32}
                src={imageStudentPlatformAvatar}
                alt=""
              />
              <div className={styles.userName}>{nickName || ''}</div>
            </div>
          </Dropdown>
        </div>
      </div>
    </div>
  )
}

export default AppHeader
