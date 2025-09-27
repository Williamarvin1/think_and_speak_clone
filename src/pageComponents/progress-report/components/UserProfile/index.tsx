import React from 'react'
import styles from './index.module.scss'
import classNames from 'classnames'
import SectionBackboard from '../SectionBackboard'
import { Progress, Skeleton } from 'antd'
import BadgeIcon from '../../assets/icon/BadgeIcon'
import PointIcon from '../../assets/icon/PointIcon'
import { useSelector } from 'react-redux'
import { selectProgressReport } from '../../slice'
import { selectAppStudentPlatform } from '~/redux/appStudentPlatform/slice'
import { capitalize } from 'lodash'

const placeholder = '-'

export interface UserProfileProps {}

const UserProfile = (props: UserProfileProps) => {
  const {} = props

  const { userInfo } = useSelector(selectAppStudentPlatform)
  const { userDashboard, isLoadingUserDashboard } =
    useSelector(selectProgressReport)

  const userName = [
    capitalize(userInfo?.firstname || ''),
    capitalize(userInfo?.lastname || ''),
  ]
    .filter((v) => !!v)
    .join(' ')
  const userNameCap = [userInfo?.lastname, userInfo?.firstname]
    .filter((v) => !!v?.trim())[0]
    ?.slice(0, 1)
    ?.toUpperCase()

  const points = userDashboard?.masteredNums || 0

  return (
    <SectionBackboard>
      <div className={styles.userProfile}>
        <div className={styles.layout}>
          <div className={styles.heading}>
            <div className={styles.avatar}>
              <div className={styles.layout}>
                <div className={styles.main}>
                  <div className={styles.imgWrapper}>
                    {userNameCap || placeholder}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className={styles.main}>
            {isLoadingUserDashboard ? (
              <Skeleton active />
            ) : (
              <>
                <div className={styles.info}>
                  <div className={styles.layout}>
                    <div className={styles.textPrimary}>
                      {userName || placeholder}
                    </div>
                    {/* <div className={``}>{`Third Grade`}</div> */}
                  </div>
                </div>
                {/* <div className={styles.progress}>
                  <div className={styles.layout}>
                    <div className={styles.heading}>{`Level ${8}`}</div>
                    <div className={styles.main}>
                      <Progress percent={80} type="line" showInfo={false} />
                    </div>
                  </div>
                </div> */}
                <div className={styles.reward}>
                  <div className={styles.layout}>
                    {/* <div className={styles.item}>
                      <BadgeIcon className={styles.icon} />
                      <div
                        className={styles.content}
                      >{`12 Badges Collected`}</div>
                    </div> */}
                    <div className={styles.item}>
                      <PointIcon className={styles.icon} />
                      <div className={styles.content}>{`${points} Points`}</div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </SectionBackboard>
  )
}

export default UserProfile
