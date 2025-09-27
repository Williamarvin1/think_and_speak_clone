import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import styles from './index.module.scss'
import {
  Button,
  Drawer,
  Flex,
  message,
  Tour,
  TourProps,
  TourStepProps,
} from 'antd'
import Image from 'next/image'
import imageStudentPlatformAvatar from '~/assets/icons/StudentPlatformAvatar.svg'
import imageCmsEntryIcon from '~/assets/icons/CmsEntryIcon.svg'
import MenuIconDashboard from '~/assets/icons/MenuIconDashboard'
import MenuIconWords from '~/assets/icons/MenuIconWords'
import MenuIconScripts from '~/assets/icons/MenuIconScripts'
import MenuIconReward from '~/assets/icons/MenuIconReward'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { useSelector } from 'react-redux'
import { AppState } from '~/redux/store'
import { motion } from 'motion/react'
import Dropdown from 'antd/es/dropdown/dropdown'
import { MenuProps } from 'antd/lib'
import { useDispatch } from 'react-redux'
import { selectUser, userAction } from '~/redux/user/userSlice'
import {
  appStudentPlatformActions,
  selectAppStudentPlatform,
} from '~/redux/appStudentPlatform/slice'
import { DownOutlined, UnorderedListOutlined } from '@ant-design/icons'
import useBreakpoints from '~/hooks/useBreakpoints'
import { capitalize, debounce, flatMapDeep } from 'lodash'
import {
  useCallGetUserInfoGuide,
  useCallGetUserSetting,
} from '~/api/call/studentPlatform/callSettingsApi'
import MenuIconLesson from '~/assets/icons/MenuIconLesson'
import MenuIconSettings from '~/assets/icons/MenuIconSettings'
import MenuIconRobot from '~/assets/icons/MenuIconRobot'
import MenuIconInfo from '~/assets/icons/MenuIconInfo'
import imgTommyHi from '~/assets/images/tommy-hi.png'
import imgTommyCool from '~/assets/images/tommy-cool.png'
import imgAmyVictory from '~/assets/images/amy-victory.png'
import imgOllieVictory from '~/assets/images/ollie-victory.png'
import imageTitleBgBlue from '~/assets/images/dashboard/title-bg-blue.png'
import imageTitleBgYellow from '~/assets/images/dashboard/title-bg-yellow.png'
import imageTitleBgGreen from '~/assets/images/dashboard/title-bg-green.png'
import { selectTour, tourAction } from '~/redux/tour/slice'
import { aioPermissionsSpeaking, APP_TITLE, TourKeys } from '~/constant/app'
import MenuIconBilling from '~/assets/icons/MenuIconBilling'
import {
  useCallGetInfoUserSubscription,
  useCallGetSubscriptionMember,
  useCallGetSubscriptionStatus,
} from '~/api/call/studentPlatform/callSubscriptionApi'
import PlanUsageDialog from '../PlanUsageDialog'
import { useCallGetListSubscriptionPlan } from '~/api/call/adminPlatform/callOrderApi'
import { useRollbar } from '@rollbar/react'
import MenuIconVocabBank from '~/assets/icons/MenuIconVocabBank'
import {
  RoutePatterns,
  PAGE_TITLE as vocabBankPageTitle,
} from '~/pageComponents/vocab-bank/constant'
import { useVocabBankSettings } from '~/pageComponents/settings/utils'
import { useModuleEnterTracking } from '~/hooks/useModuleEnterTracking'
import { useModuleStayTracking } from '~/hooks/useModuleStayTracking'
import LoadingOverlay from '../../Loading/LoadingOverlay'
import {
  isAccountAdmin,
  isAccountSchool,
  isAccountTeacher,
  isAccountStudentFromSpeaking,
  isAccountStudentFromThinkific,
  isAccountStudent,
} from '~/pageComponents/user/utils'
import MenuIconReport from '~/assets/icons/MenuIconReport'
import classNames from 'classnames'
import { useCallGetAioPermissions } from '~/api/call/studentPlatform/callAioApi'
import { flatMap } from 'lodash'
import SubscriptionDialog from '../SubscriptionDialog'
import { useCallBackdoorLogin } from '~/api/call/studentPlatform/callCommonApi'

interface Props {
  children: React.ReactNode
}

const StudentLayout: React.FC<Props> = ({ children }) => {
  const router = useRouter()
  const dispatch = useDispatch()

  const rollbar = useRollbar()

  const breakpoints = useBreakpoints()
  useEffect(() => {
    // update body style
    document.body.classList.toggle('mobile', breakpoints.isMobile)
    document.body.classList.toggle('tablet', breakpoints.isTablet)
    document.body.classList.toggle('desktop', breakpoints.isDesktop)
  }, [breakpoints])
  useEffect(() => {
    if (breakpoints.isDesktop) {
      dispatch(appStudentPlatformActions.setIsSiderCollapsed(false))
    } else {
      dispatch(appStudentPlatformActions.setIsSiderCollapsed(true))
    }
  }, [breakpoints.isDesktop, dispatch])

  useVocabBankSettings()

  const {
    tokenStudentPlatform: token,
    isPreviewingStudent: isPreviewingStudentPersisted,
  } = useSelector(selectUser)
  const {
    userInfo,
    subscriptionStatus,
    isPreviewing,
    isBeforeLoadDataProcessDone,
    isLoadingAppData,
    isLoadAppDataDone,
    aioPermissions,
  } = useSelector(selectAppStudentPlatform)

  const { isSiderCollapsed } = useSelector(selectAppStudentPlatform)

  const isUserAdminAioSpeaking = useMemo(() => {
    // const permissionsFlat = flatMapDeep(aioPermissionsSpeaking, (route) => {
    //   if (route.children) {
    //     return [route, ...route.children]
    //   }
    //   return [route]
    // })

    return aioPermissions?.some((v) =>
      aioPermissionsSpeaking.some((route: any) =>
        route.codes?.includes(v.permissionId),
      ),
    )
  }, [aioPermissions])

  const { call: callGetUserSetting, isLoading: isLoadingGetUserSetting } =
    useCallGetUserSetting()
  const { call: callGetUserInfoGuide, isLoading: isLoadingGetUserInfoGuide } =
    useCallGetUserInfoGuide()
  const {
    call: callGetSubscriptionStatus,
    isLoading: isLoadingSubscriptionStatus,
  } = useCallGetSubscriptionStatus()
  const { call: callGetListSubscriptionPlan } = useCallGetListSubscriptionPlan()
  const { call: callGetInfoUserSubscription } = useCallGetInfoUserSubscription()
  const { call: callGetSubscriptionMember } = useCallGetSubscriptionMember()
  const { call: callGetAioPermissions } = useCallGetAioPermissions()
  const { call: callBackdoorLogin, isLoading: isLoadingBackdoorLogin } =
    useCallBackdoorLogin()

  const isFetchedSubscriptionStatus = 'boolean' === typeof subscriptionStatus
  const isSubscribed = !!subscriptionStatus

  const refMenuItemCourse = useRef(null)
  const refMenuItemWord = useRef(null)
  const refMenuItemScript = useRef(null)
  const refMenuItemAITutor = useRef(null)
  const refMenuItemTutorial = useRef(null)

  useModuleEnterTracking({ isEnabled: !isPreviewing })
  useModuleStayTracking({ isEnabled: !isPreviewing })

  // useEffect(() => {
  //   // console.log('token', token)
  //   if (!token && router.pathname !== '/login') {
  //     router.push('/login')
  //   }
  // }, [router, token])

  const fetchAppData = useCallback(() => {
    dispatch(
      appStudentPlatformActions.setState({
        isLoadingAppData: true,
      }),
    )

    const calls = [
      callGetUserSetting().then((result) => {
        console.log('callGetUserSetting', result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          return
        }
        dispatch(appStudentPlatformActions.updateUserSetting(data))
      }),
      callGetUserInfoGuide().then((result) => {
        console.log('callGetUserInfoGuide', result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          return
        }
        const { userGuide } = data
        let userGuideData: any = null
        try {
          userGuideData = JSON.parse(userGuide!)
        } catch (err: any) {
          console.log(`parse userGuide err`, err)
        }
        dispatch(
          appStudentPlatformActions.setState({
            userInfo: {
              ...data,
              userGuide: userGuideData,
            },
          }),
        )
        dispatch(
          tourAction.setState({
            tourProgress: Object.fromEntries(
              Object.values(TourKeys).map((k) => [
                k,
                userGuideData?.[k] ? true : false,
              ]),
            ),
          }),
        )

        rollbar.configure({
          payload: {
            person: {
              id: data.id,
              email: data.email,
              username: [data.firstname, data.lastname]
                .filter((v) => v)
                .join(' '),
            },
          },
        })
      }),
      callGetSubscriptionStatus(null).then((result) => {
        console.log('callGetSubscriptionStatus', result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          return
        }
        dispatch(
          appStudentPlatformActions.setState({ subscriptionStatus: !!data }),
        )
      }),
      callGetListSubscriptionPlan(null).then((result) => {
        console.log('callGetListSubscriptionPlan', result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          return
        }
        dispatch(
          appStudentPlatformActions.setState({ subscriptionPlans: data }),
        )
      }),
      callGetInfoUserSubscription(null).then((result) => {
        console.log('callGetInfoUserSubscription', result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          return
        }
        dispatch(
          appStudentPlatformActions.setState({ subscriptionDetail: data }),
        )
      }),
      // get subscription plan usage
      callGetSubscriptionMember(null).then((result) => {
        console.log('callGetSubscriptionMember', result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          return
        }
        dispatch(
          appStudentPlatformActions.setState({
            subscriptionPlanUsage: {
              used: data.usedTime,
              total: data.totalTime,
            },
          }),
        )
      }),
      callGetAioPermissions(null).then((result) => {
        console.log('callGetAioPermissions', result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode || !data) {
          return
        }
        dispatch(appStudentPlatformActions.setState({ aioPermissions: data }))
      }),
      // fetch any other app data
    ]

    Promise.allSettled(calls).finally(() => {
      dispatch(
        appStudentPlatformActions.setState({
          isLoadingAppData: false,
          isLoadAppDataDone: true,
        }),
      )
    })
  }, [
    callGetUserSetting,
    callGetUserInfoGuide,
    callGetSubscriptionStatus,
    callGetListSubscriptionPlan,
    callGetInfoUserSubscription,
    callGetSubscriptionMember,
    dispatch,
  ])

  // Before load data process

  useEffect(() => {
    const preprocess = async () => {
      try {
        const { mode } = router.query
        if ('preview' === mode) {
          const { ott } = router.query
          if ('string' === typeof ott) {
            const token = atob(ott as string)
            dispatch(userAction.setStudentPlatformToken(token))
            dispatch(userAction.setState({ isPreviewingStudent: true }))
            dispatch(appStudentPlatformActions.setState({ isPreviewing: true }))
          }
        } else {
          if (isPreviewingStudentPersisted) {
            dispatch(userAction.setStudentPlatformToken(null))
            dispatch(
              userAction.setState({
                isPreviewingStudent: false,
              }),
            )
          }
          const { email, secret, userId } = router.query
          if ((email || userId) && secret) {
            const reqData = Object.fromEntries(
              Object.entries({
                email,
                secret,
                userId,
              }).filter(([, v]) => !!v),
            )
            const result = await callBackdoorLogin(reqData)
            console.log('callBackdoorLogin', reqData, result)
            const { statusCode, data, error } = result ?? {}
            if (200 !== statusCode || !data) {
              message.error({ content: error?.message || `Login failed` })
              return
            }
            const { token } = data
            dispatch(userAction.setStudentPlatformToken(token))
            // dispatch(userAction.setState({ isPreviewingStudent: true }))
            if ('/validate-login' === router.pathname) {
              router.replace({
                pathname: '/dashboard',
                query: router.query,
              })
            }
          }
        }
      } catch (err: any) {
        console.log(`Before load data process err`, err)
      } finally {
        dispatch(
          appStudentPlatformActions.setState({
            isBeforeLoadDataProcessDone: true,
          }),
        )
        const newQuery = { ...router.query }
        delete newQuery.email
        delete newQuery.secret
        router.replace(
          {
            pathname: router.pathname,
            query: newQuery,
          },
          undefined,
          {
            shallow: true,
          },
        )
      }
    }
    if (!router.isReady || isBeforeLoadDataProcessDone) {
      return
    }
    preprocess()
  }, [
    // router.isReady,
    isBeforeLoadDataProcessDone,
    // router.query,
    dispatch,
    isPreviewingStudentPersisted,
    callBackdoorLogin,
    router,
  ])

  useEffect(() => {
    if (isBeforeLoadDataProcessDone && !isLoadAppDataDone) {
      fetchAppData()
    }
  }, [fetchAppData, isBeforeLoadDataProcessDone, isLoadAppDataDone])

  const isModuleEntryMenuDisabled =
    !isPreviewing && (!isFetchedSubscriptionStatus || !isSubscribed)
  const menuItems = useMemo(() => {
    const itemsStudent = [
      {
        key: 'dashboard',
        title: 'Dashboard',
        icon: <MenuIconReward />,
        pathname: '/dashboard',
      },
      {
        key: 'course',
        title: 'Courses',
        icon: <MenuIconLesson />,
        pathname: '/course',
        ref: refMenuItemCourse,
        tourKey: TourKeys.Course,
      },
      {
        key: 'words',
        title: 'Words',
        icon: <MenuIconWords />,
        pathname: '/words',
        ref: refMenuItemWord,
        tourKey: TourKeys.Word,
        // disabled: isModuleEntryMenuDisabled,
      },
      {
        key: 'vocabBank',
        title: vocabBankPageTitle,
        icon: <MenuIconVocabBank />,
        pathname: RoutePatterns.categoryList,
        // disabled: isModuleEntryMenuDisabled,
      },
      {
        key: 'scripts',
        title: 'Personalized Scripts',
        icon: <MenuIconScripts />,
        pathname: '/scripts',
        className: styles.sm,
        ref: refMenuItemScript,
        tourKey: TourKeys.Script,
        // disabled: isModuleEntryMenuDisabled,
      },
      {
        key: 'chat',
        title: 'AI Tutor',
        icon: <MenuIconRobot />,
        pathname: '/chat',
        ref: refMenuItemAITutor,
        tourKey: TourKeys.AI,
        disabled: isModuleEntryMenuDisabled,
      },
      {
        key: 'settings',
        title: 'Settings',
        icon: <MenuIconSettings />,
        pathname: '/settings',
        // disabled: isModuleEntryMenuDisabled,
      },
      {
        key: 'billing',
        title: 'Billing',
        icon: <MenuIconBilling />,
        pathname: '/billing',
      },
      // {
      //   key: 'info',
      //   title: 'Info',
      //   icon: <MenuIconInfo />,
      //   pathname: '/info',
      //   ref: refMenuItemTutorial,
      //   tourKey: TourKeys.Info,
      // },
    ]
    const itemsAdmin = [
      {
        key: 'studentProgress',
        title: 'Student Progress',
        icon: <MenuIconReport />,
        pathname: '/student-progress',
      },
    ]
    let items: any[] = []
    if (userInfo?.roles?.some((role) => isAccountStudent({ role }))) {
      items = [...items, ...itemsStudent]
    }
    if (
      userInfo?.roles?.some(
        (role) =>
          isAccountAdmin({ role }) ||
          isAccountSchool({ role }) ||
          isAccountTeacher({ role }),
      )
    ) {
      items = [...items, ...itemsAdmin]
    }
    return items
  }, [isModuleEntryMenuDisabled, userInfo?.roles])

  const userMenuItems: MenuProps['items'] = [
    { key: 'logout', label: 'Log Out' },
  ]

  const handleDropdownUserMenuItemClick: MenuProps['onClick'] = ({ key }) => {
    if ('logout' === key) {
      handleLogout()
    }
  }

  const handleSiderToggleCollapse = () => {
    dispatch(appStudentPlatformActions.toggleIsSiderCollapsed())
  }

  const handleMenuItemClick = (item: any) => {
    // console.log('handleMenuItemClick', item)
    if (item.disabled) {
      if ('/billing' !== router.pathname) {
        router.push('/billing')
        dispatch(
          appStudentPlatformActions.setSubscriptionDialogProps({
            show: true,
          }),
        )
      }
      message.warning(`Please subscribe to experience advanced features`)
      return
    }

    if (!breakpoints.isMobile) {
      return
    }
    dispatch(appStudentPlatformActions.setIsSiderCollapsed(true))
  }

  const Menu = () => {
    return (
      <div className={styles.Menu}>
        {menuItems.map((item) => {
          const content = (
            <>
              <div
                className={`${styles.MenuItem} ${item.className || ''} ${router.pathname.startsWith(item.pathname) ? 'active' : ''}`}
                ref={item.ref ? item.ref : null}
              >
                <div className={styles.MenuIcon}>{item.icon}</div>
                <div className={styles.MenuItemTitle}>{item.title}</div>
              </div>
              <div className={styles.MenuItemFloating}>
                <div className={styles.MenuIcon}>{item.icon}</div>
                <div className={styles.MenuItemTitle}>{item.title}</div>
              </div>
            </>
          )
          return item.pathname === router.pathname ? (
            <div className={styles.MenuItemWrapper} key={item.key}>
              {content}
            </div>
          ) : item.disabled ? (
            <a key={item.key} onClick={() => handleMenuItemClick(item)}>
              {content}
            </a>
          ) : (
            <Link
              className={styles.MenuItemWrapper}
              href={item.pathname}
              key={item.key}
              onClick={() => handleMenuItemClick(item)}
            >
              {content}
            </Link>
          )
        })}
      </div>
    )
  }

  const { isTouringAppNav, isTouringAppPage, tourProgress, isAutoTouring } =
    useSelector(selectTour)
  const isTourOpen = isTouringAppNav
  const isTouring = isTouringAppNav || isTouringAppPage

  const tourSteps = useMemo(() => {
    return [
      {
        key: TourKeys.Course,
        target: breakpoints.isMobile ? null : () => refMenuItemCourse.current,
        title: (
          <div className={styles.tourStepContainer}>
            <div className={`${styles.layout} ${styles.layoutCourse}`}>
              <div className={styles.title}>
                <div className={`opacity-0`}>{`Course Page`}</div>
                <div className={styles.decorator}>
                  <Image src={imageTitleBgYellow} alt="" />
                </div>
                <div className={`absolute top-0 left-0 right-0 bottom-0`}>
                  {`Course Page`}
                </div>
              </div>
              <div className={styles.content}>
                <div>
                  Ready to{' '}
                  <span className={styles['highlight-lg']}>
                    talk like a pro
                  </span>
                  ? Click on a lesson and dive into fun speaking exercises by
                  answering cool questions and prompts!
                </div>
                <div className={`font-semibold`}>
                  <span className={styles.highlight}>想說一口流利外語？</span>
                  立即開始課程，挑戰趣味問答與口語練習！
                  <span style={{ fontSize: 48 }}>🎯</span>
                </div>
              </div>
              <div className={`absolute`} style={{ bottom: -80, right: -55 }}>
                <Image width={168} height={162} src={imgTommyHi} alt="" />
              </div>
            </div>
          </div>
        ),
        placement: 'right' as TourStepProps['placement'],
        prevButtonProps: { children: null },
        nextButtonProps: { className: 'ant-btn-lg ant-btn-round' },
      },
      {
        key: TourKeys.Word,
        target: breakpoints.isMobile ? null : () => refMenuItemWord.current,
        title: (
          <div className={styles.tourStepContainer}>
            <div className={`${styles.layout} ${styles.layoutWord}`}>
              <div className={styles.title}>
                <div className={`opacity-0`}>{`Word List`}</div>
                <div className={styles.decorator}>
                  <Image src={imageTitleBgYellow} alt="" />
                </div>
                <div className={`absolute top-0 left-0 right-0 bottom-0`}>
                  {`Word List`}
                </div>
              </div>
              <div className={styles.content}>
                <div>
                  Oops! We&apos;ve rounded up the tricky words you stumbled on.
                  Practice them here to turn mistakes into mastery and{' '}
                  <span className={styles['highlight-lg']}>
                    speak like a superstar!
                  </span>
                </div>
                <div className={`font-semibold`}>
                  哎呀！我們已幫您揪出卡關的難詞，現在就練習，把挫折變實力，讓您開口就
                  <span className={styles.highlight}>驚豔全場！</span>
                </div>
              </div>
              <div className={`absolute`} style={{ bottom: -76, right: -56 }}>
                <Image width={168} height={162} src={imgTommyCool} alt="" />
              </div>
            </div>
          </div>
        ),
        placement: 'right' as TourStepProps['placement'],
        prevButtonProps: { children: null },
        nextButtonProps: { className: 'ant-btn-lg ant-btn-round' },
      },
      {
        key: TourKeys.Script,
        target: breakpoints.isMobile ? null : () => refMenuItemScript.current,
        title: (
          <div className={styles.tourStepContainer}>
            <div className={`${styles.layout} ${styles.layoutScript}`}>
              <div className={styles.title}>
                <div className={`opacity-0`}>{`Personalized Scripts`}</div>
                <div className={styles.decorator}>
                  <Image src={imageTitleBgGreen} alt="" />
                </div>
                <div className={`absolute top-0 left-0 right-0 bottom-0`}>
                  {`Personalized Scripts`}
                </div>
              </div>
              <div className={styles.content}>
                <div>
                  Upload your script and speak{' '}
                  <span className={styles['highlight-lg']}>
                    like a TED Talk pro!
                  </span>
                </div>
                <div className={`font-semibold`}>
                  上傳你的講稿，
                  <span className={styles.highlight}>
                    像 TED 演講專家一樣自信開講！
                  </span>
                </div>
              </div>
              <div className={`absolute`} style={{ bottom: -90, right: -160 }}>
                <Image width={288} height={330} src={imgAmyVictory} alt="" />
              </div>
            </div>
          </div>
        ),
        placement: 'right' as TourStepProps['placement'],
        prevButtonProps: { children: null },
        nextButtonProps: { className: 'ant-btn-lg ant-btn-round' },
      },
      {
        key: TourKeys.AI,
        target: breakpoints.isMobile ? null : () => refMenuItemAITutor.current,
        title: (
          <div className={styles.tourStepContainer}>
            <div className={`${styles.layout} ${styles.layoutAI}`}>
              <div className={styles.title}>
                <div className={`opacity-0`}>{`AI Tutor`}</div>
                <div className={styles.decorator}>
                  <Image src={imageTitleBgBlue} alt="" />
                </div>
                <div className={`absolute top-0 left-0 right-0 bottom-0`}>
                  {`AI Tutor`}
                </div>
              </div>
              <div className={styles.content}>
                <div>Hello,  I am your AI Tutor. Nice to meet you!</div>
                <div className={`font-semibold`}>
                  哈囉～我是你的AI輔導老師，即日起將協助你逐步掌握學習內容💡
                </div>
              </div>
              <div className={`absolute`} style={{ bottom: -110, right: -160 }}>
                <Image width={288} height={330} src={imgOllieVictory} alt="" />
              </div>
            </div>
          </div>
        ),
        placement: 'right' as TourStepProps['placement'],
        prevButtonProps: { children: null },
        nextButtonProps: { className: 'ant-btn-lg ant-btn-round' },
      },
      {
        key: TourKeys.Info,
        target: breakpoints.isMobile ? null : () => refMenuItemTutorial.current,
        title: (
          <div className={styles.tourStepContainer}>
            <div className={`${styles.layout} ${styles.layoutInfo}`}>
              <div className={styles.title}>
                <div className={`opacity-0`}>{`Info`}</div>
                <div className={styles.decorator}>
                  <Image src={imageTitleBgYellow} alt="" />
                </div>
                <div className={`absolute top-0 left-0 right-0 bottom-0`}>
                  {`Info`}
                </div>
              </div>
              <div className={styles.content}>
                <div>
                  Click here to view the user manual and{' '}
                  <span className={styles['highlight-lg']}>
                    get started quickly⚡️.
                  </span>
                </div>
                <div className={`font-semibold`}>
                  點擊此處查看使用指南，就能快速上手啦！⚡️
                </div>
              </div>
              <div
                className={`absolute`}
                style={{
                  fontSize: 48,
                  top: -48,
                  right: 0,
                  transform: 'rotateZ(15deg)',
                }}
              >
                👀
              </div>
              <div
                className={`absolute`}
                style={{
                  fontSize: 48,
                  bottom: 12,
                  right: 0,
                  transform: 'rotateZ(15deg)',
                }}
              >
                ✌️
              </div>
              <div
                className={`absolute`}
                style={{
                  fontSize: 32,
                  bottom: -12,
                  right: 48,
                  transform: 'rotateZ(-15deg)',
                }}
              >
                ✌️
              </div>
            </div>
          </div>
        ),
        placement: 'right' as TourStepProps['placement'],
        nextButtonProps: {
          className: 'ant-btn-lg ant-btn-round',
          children: 'Next',
        },
      },
    ]
  }, [breakpoints.isMobile])
  const initialTourKey = TourKeys.Course
  const [currentTourKey, setCurrentTourKey] = useState<string | null>(
    initialTourKey,
  )
  const currentTourStepIndex = useMemo(() => {
    return tourSteps.findIndex((step) => currentTourKey === step.key)
  }, [currentTourKey, tourSteps])
  const currentTourStep = tourSteps[currentTourStepIndex]
  const handleTourClose: TourProps['onClose'] = (current) => {
    dispatch(
      tourAction.setState({ isTouringAppNav: false, isTouringAppPage: true }),
    )
    setCurrentTourKey(null)
  }
  const handleTourChange: TourProps['onChange'] = (current) => {
    const currentStep = currentTourStep
    const nextStep = tourSteps[current]
    console.log('handleTourChange', 'current', currentStep, 'next', nextStep)
    dispatch(
      tourAction.setState({ isTouringAppNav: false, isTouringAppPage: true }),
    )
    setCurrentTourKey(null)
  }

  const handleOpenCms = () => {
    window.open(
      process.env.NEXT_PUBLIC_SITE_CMS_URL,
      // process.env.NEXT_PUBLIC_SITE_CMS_URL + '/speaking',
      '_blank',
    )
  }

  const handleLogout = () => {
    dispatch(userAction.logoutStudentPlatform())
  }

  useEffect(() => {
    const menuItem = menuItems.find((item) => router.pathname === item.pathname)
    const tourStep = tourSteps.find((step) => menuItem?.tourKey === step.key)
    if (!tourStep) {
      return
    }
    const isTourDone = tourProgress[tourStep.key]
    if (isTourDone) {
      return
    }
    if (isPreviewing) {
      return
    }
    // Turn on Module Touring
    dispatch(
      tourAction.setState({ isTouringAppNav: true, isTouringAppPage: false }),
    )
    setCurrentTourKey(tourStep?.key)
  }, [
    router.pathname,
    dispatch,
    menuItems,
    tourSteps,
    tourProgress,
    isPreviewing,
  ])

  // Auto touring effects
  useEffect(() => {
    const switchInitialTourRouteOnAutoTouring = () => {
      // When start auto touring, switch router to initial tour route
      if (!isAutoTouring) {
        return
      }
      const tourKey = initialTourKey
      const tourStep = tourSteps.find((step) => tourKey === step.key)
      const menuItem = menuItems.find((item) => tourStep?.key === item.tourKey)
      if (menuItem) {
        router.push(menuItem.pathname)
      }
    }

    switchInitialTourRouteOnAutoTouring()
  }, [isAutoTouring, initialTourKey, dispatch, tourSteps, menuItems])

  // Auto touring effects
  useEffect(() => {
    const handleModuleTourDoneOnAutoTouring = () => {
      if (!isAutoTouring) {
        return
      }
      const menuItem = menuItems.find(
        (item) => router.pathname === item.pathname,
      )
      const tourStepIndex = tourSteps.findIndex(
        (step) => menuItem?.tourKey === step.key,
      )
      const tourStep = tourSteps[tourStepIndex]
      if (!tourStep) {
        return
      }
      const isTourDone = tourProgress[tourStep.key]
      if (!isTourDone) {
        return
      }
      // In auto touring, when a module tour done, switch router to next tour route
      // In auto touring, when all module tour done, cancel auto touring
      const nextStep = tourSteps[tourStepIndex + 1]
      const nextMenuItem = menuItems.find(
        (item) => nextStep?.key === item.tourKey,
      )
      if (nextStep) {
        if (nextMenuItem) {
          router.push(nextMenuItem.pathname)
        }
      } else {
        dispatch(tourAction.setState({ isAutoTouring: false }))
      }
    }

    handleModuleTourDoneOnAutoTouring()
  }, [
    dispatch,
    isAutoTouring,
    isTouringAppNav,
    isTouringAppPage,
    menuItems,
    router,
    tourProgress,
    tourSteps,
  ])

  return (
    <div className={`${styles.AppContainer}`}>
      <div
        className={`${styles.AppLayout} ${isSiderCollapsed ? styles.SiderCollapsed : ''}`}
      >
        {!breakpoints.isMobile && (
          <div className={styles.AppHeader}>
            <Flex
              className={`h-full py-0`}
              justify="space-between"
              align="center"
            >
              <div className={styles.AppHeaderLeft}>
                <div
                  className={`${styles.MenuAction} ${isSiderCollapsed ? '' : 'active'}`}
                  onClick={handleSiderToggleCollapse}
                >
                  <div className={styles.MenuIcon}>
                    <MenuIconDashboard />
                  </div>
                </div>
              </div>
              <div className={styles.AppHeaderMain}>
                <div className={styles.AppTitle}>{APP_TITLE}</div>
              </div>
              <div className={styles.AppHeaderRight}>
                {isUserAdminAioSpeaking && (
                  <div className={styles.UserInfo} onClick={handleOpenCms}>
                    <Image
                      className={styles.UserAvatar}
                      width={32}
                      height={32}
                      src={imageCmsEntryIcon}
                      alt=""
                    />
                    <div className={styles.UserName}>CMS</div>
                  </div>
                )}
                <Dropdown
                  menu={{
                    items: userMenuItems,
                    onClick: handleDropdownUserMenuItemClick,
                  }}
                  trigger={['click']}
                >
                  <div className={styles.UserInfo}>
                    <Image
                      className={styles.UserAvatar}
                      width={32}
                      height={32}
                      src={imageStudentPlatformAvatar}
                      alt=""
                    />
                    <div className={styles.UserName}>
                      {[
                        capitalize(userInfo?.firstname || ''),
                        capitalize(userInfo?.lastname || ''),
                      ]
                        .filter((v) => v)
                        .join(' ') || ''}
                    </div>
                  </div>
                </Dropdown>
              </div>
            </Flex>
          </div>
        )}
        <div className={`${styles.AppMain}`}>
          <Flex className={`h-full`} vertical={true}>
            <div className={`${styles.AppSider}`}>
              <Menu />
              {/* <div
                className={styles.SiderCollapseButton}
                onClick={handleSiderToggleCollapse}
              >
                <DownOutlined style={{ fontSize: 12 }} />
              </div> */}
            </div>
            <div className={styles.AppContent}>
              {isLoadAppDataDone ? children : null}
            </div>
            <Drawer
              className={styles.DrawerMenu}
              open={breakpoints.isMobile && !isSiderCollapsed}
              placement="left"
              width={208}
              getContainer={false}
              footer={
                <div className={`flex justify-center gap-3`}>
                  <Button
                    shape="round"
                    color="default"
                    variant="filled"
                    block
                    onClick={handleLogout}
                  >
                    Log out
                  </Button>
                </div>
              }
              onClose={handleSiderToggleCollapse}
            >
              <Menu />
            </Drawer>
          </Flex>
        </div>
        <Tour
          rootClassName={styles.tour}
          open={isTourOpen}
          closable={false}
          disabledInteraction={true}
          gap={{ offset: 0, radius: 16 }}
          mask={true}
          indicatorsRender={(current, total) => null}
          current={currentTourStepIndex}
          steps={tourSteps}
          onClose={handleTourClose}
          onChange={handleTourChange}
        />
        <PlanUsageDialog />
        <SubscriptionDialog />
      </div>
      <LoadingOverlay isLoading={isLoadingAppData} />
    </div>
  )
}

export default StudentLayout
