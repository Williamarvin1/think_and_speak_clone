import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import styles from './index.module.scss'
import {
  Button,
  Drawer,
  Flex,
  message,
  Popover,
  Tour,
  TourProps,
  TourStepProps,
} from 'antd'
import Image from 'next/image'
// import imageStudentPlatformAvatar from '~/assets/icons/StudentPlatformAvatar.svg'
import imageStudentPlatformAvatar from '~/assets/icons/StudentPlatformAvatarWhite.svg'
// import imageCmsEntryIcon from '~/assets/icons/CmsEntryIcon.svg'
import imageCmsEntryIcon from '~/assets/icons/CmsEntryIconWhite.svg'
import MenuIconDashboard from '~/assets/icons/MenuIconDashboard'
import MenuIconWords from '~/assets/icons/MenuIconWords'
import MenuIconScripts from '~/assets/icons/MenuIconScripts'
import MenuIconReward from '~/assets/icons/MenuIconReward'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { useSelector } from 'react-redux'
import Dropdown from 'antd/es/dropdown/dropdown'
import { MenuProps } from 'antd/lib'
import { useDispatch } from 'react-redux'
import { selectUser, userAction } from '~/redux/user/userSlice'
import {
  appStudentPlatformActions,
  selectAppStudentPlatform,
} from '~/redux/appStudentPlatform/slice'
import {
  DownOutlined,
  UnorderedListOutlined,
  UpOutlined,
} from '@ant-design/icons'
import useBreakpoints from '~/hooks/useBreakpoints'
import { capitalize, debounce, flatMap, flatMapDeep } from 'lodash'
import MenuIconThinkAndSpeak from '~/assets/icons/MenuIconLesson'
import MenuIconSettings from '~/assets/icons/MenuIconSettings'
import MenuIconRobot from '~/assets/icons/MenuIconRobot'
import MenuIconInfo from '~/assets/icons/MenuIconInfo'
import MenuIconVocabBank from '~/assets/icons/MenuIconVocabBank'
import MenuIconConversation from '~/assets/icons/MenuIconConversation'
import MenuIconLiveTranslation from '~/assets/icons/MenuIconLiveTranslation'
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
import PlanUsageDialog from '../PlanUsageDialog'
import { PAGE_TITLE as vocabBankPageTitle } from '~/pageComponents/vocab-bank/constant'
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
import SubscriptionDialog from '../SubscriptionDialog'
import { useLoadAppData } from '~/components/StudentLayout/hooks/useLoadAppData'
import { useAutoCollapseSidebar } from '~/components/StudentLayout/hooks/useAutoCollapseSidebar'
import { useBeforeLoadDataProcess } from '~/components/StudentLayout/hooks/useBeforeLoadDataProcess'
import { useBreakPointStyle } from '../hooks/useBreakpointStyle'
import { RoutePatterns } from '~/constant/app'

interface Props {
  children: React.ReactNode
}

const StudentLayout: React.FC<Props> = ({ children }) => {
  const router = useRouter()
  const dispatch = useDispatch()

  const breakpoints = useBreakpoints()

  useVocabBankSettings()

  const { tokenStudentPlatform: token } = useSelector(selectUser)
  const {
    userInfo,
    subscriptionStatus,
    isPreviewing,
    isLoadingAppData,
    isLoadAppDataDone,
    aioPermissions,
  } = useSelector(selectAppStudentPlatform)

  const { isSiderCollapsed } = useSelector(selectAppStudentPlatform)

  useBreakPointStyle()
  // useAutoCollapseSidebar()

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

  const isFetchedSubscriptionStatus = 'boolean' === typeof subscriptionStatus
  const isSubscribed = !!subscriptionStatus

  const refMenuItemThinkAndSpeak = useRef(null)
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

  useBeforeLoadDataProcess()
  useLoadAppData()

  const [separatedMenuKeys, setSeparatedMenuKeys] = useState<string[]>([])
  const handleMenuSeparate = (key: string) => {
    setSeparatedMenuKeys((prev) => {
      if (prev.includes(key)) {
        return prev.filter((k) => k !== key)
      }
      return [...prev, key]
    })
  }

  const isModuleEntryMenuDisabled =
    !isPreviewing && (!isFetchedSubscriptionStatus || !isSubscribed)
  const menuItems = useMemo(() => {
    const itemsStudent = [
      {
        key: 'dashboard',
        title: 'Dashboard',
        icon: <MenuIconReward />,
        pathname: RoutePatterns.Dashboard,
      },
      {
        key: 'thinkAndSpeak',
        title: 'Course Adventure',
        icon: <MenuIconThinkAndSpeak />,
        pathname: RoutePatterns.ThinkAndSpeakCourses,
        ref: refMenuItemThinkAndSpeak,
        tourKey: TourKeys.Course,
      },
      {
        key: 'speakingExercise',
        title: 'Conversation Role-Play',
        icon: <MenuIconConversation />,
        pathname: RoutePatterns.SpeakingCoursesList,
        ref: refMenuItemCourse,
        tourKey: TourKeys.Course,
      },
      {
        key: 'words',
        title: 'Words',
        icon: <MenuIconWords />,
        pathname: RoutePatterns.WrongWordsList,
        ref: refMenuItemWord,
        tourKey: TourKeys.Word,
        // disabled: isModuleEntryMenuDisabled,
      },
      {
        key: 'vocabBank',
        title: vocabBankPageTitle,
        icon: <MenuIconVocabBank />,
        pathname: RoutePatterns.VocabularyTrainerList,
        // disabled: isModuleEntryMenuDisabled,
      },
      {
        key: 'scripts',
        title: 'Scripts',
        icon: <MenuIconScripts />,
        // pathname: RoutePatterns.PersonalizedScriptsList,
        className: styles.sm,
        ref: refMenuItemScript,
        tourKey: TourKeys.Script,
        // disabled: isModuleEntryMenuDisabled,
        children: [
          {
            key: 'dailySpeaking',
            title: 'Daily Speaking',
            pathname: RoutePatterns.DailyScript,
          },
          {
            key: 'personalizedScripts',
            title: 'Personalized Scripts',
            pathname: RoutePatterns.PersonalizedScriptsList,
          },
        ],
      },
      {
        key: 'chat',
        title: 'AI Tutor',
        icon: <MenuIconRobot />,
        pathname: RoutePatterns.AITutor,
        ref: refMenuItemAITutor,
        tourKey: TourKeys.AI,
        disabled: isModuleEntryMenuDisabled,
      },
      {
        key: 'liveTranslation',
        title: 'Live Translation',
        icon: <MenuIconLiveTranslation />,
        pathname: RoutePatterns.LiveTranslation,
      },
      {
        key: 'settings',
        title: 'Settings',
        icon: <MenuIconSettings />,
        pathname: RoutePatterns.Settings,
        // disabled: isModuleEntryMenuDisabled,
      },
      {
        key: 'billing',
        title: 'Billing',
        icon: <MenuIconBilling />,
        pathname: RoutePatterns.Billing,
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
        pathname: RoutePatterns.ProgressReport,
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
      <div className={styles.menu}>
        {menuItems.map((item) => {
          const isActive = router.pathname.startsWith(item.pathname)
          const isMenuCurrentPage = item.pathname === router.pathname
          const isContainSubMenu = item.children?.length
          const isSubMenuActive = item.children?.some(
            (child: any) =>
              router.pathname.startsWith(child.pathname) ||
              router.asPath.startsWith(child.pathname),
          )
          const submenu = (
            <div
              className={classNames(
                isSiderCollapsed ? `py-2 pl-2` : `pl-[36px]`,
              )}
            >
              {item.children?.map((child: any) => {
                const isChildActive =
                  router.asPath.startsWith(child.pathname) ||
                  router.pathname.startsWith(child.pathname)
                const isChildCurrentPage =
                  router.asPath === child.pathname ||
                  child.pathname === router.pathname
                const childContent = (
                  <Popover
                    rootClassName={styles.menuItemPopover}
                    trigger={
                      isChildActive || breakpoints.isMobile ? [] : 'hover'
                    }
                    // mouseEnterDelay={0.1}
                    // mouseLeaveDelay={0.1}
                    mouseEnterDelay={0.01}
                    mouseLeaveDelay={0.01}
                    arrow={false}
                    align={{
                      points: ['tl', 'tl'],
                    }}
                    title={null}
                    content={
                      <div
                        className={classNames(styles.menuItemFloating, {
                          [styles.disabled]: item.disabled,
                        })}
                      >
                        <div className={styles.menuItemTitle}>
                          {child.title}
                        </div>
                      </div>
                    }
                  >
                    <div
                      className={classNames(
                        styles.menuItem,
                        child.className || '',
                        {
                          active: isChildActive,
                          [styles.disabled]: child.disabled,
                        },
                      )}
                      ref={child.ref ? child.ref : null}
                    >
                      <div className={styles.menuItemTitle}>{child.title}</div>
                    </div>
                  </Popover>
                )
                return isChildCurrentPage ? (
                  <div
                    className={classNames(
                      styles.menuItemWrapper,
                      styles.menuItemWrapperChild,
                    )}
                    key={child.key}
                  >
                    {childContent}
                  </div>
                ) : (
                  <Link
                    className={classNames(
                      styles.menuItemWrapper,
                      styles.menuItemWrapperChild,
                    )}
                    href={child.pathname || ''}
                    key={child.key}
                    onClick={() => handleMenuItemClick(child)}
                  >
                    {childContent}
                  </Link>
                )
              })}
            </div>
          )
          const content = (
            <>
              <Popover
                rootClassName={styles.menuItemPopover}
                // trigger={isActive || breakpoints.isMobile ? [] : 'hover'}
                trigger={
                  isActive ||
                  breakpoints.isMobile ||
                  (isContainSubMenu && !isSiderCollapsed)
                    ? []
                    : 'hover'
                }
                // mouseEnterDelay={0.1}
                // mouseLeaveDelay={0.1}
                mouseEnterDelay={0.01}
                mouseLeaveDelay={0.01}
                arrow={false}
                align={
                  isContainSubMenu
                    ? {
                        points: ['tl', 'tl'],
                        offset: [64, 0],
                      }
                    : {
                        points: ['tl', 'tl'],
                      }
                }
                title={null}
                content={
                  isSiderCollapsed && isContainSubMenu ? (
                    submenu
                  ) : (
                    <div
                      className={classNames(styles.menuItemFloating, {
                        [styles.disabled]: item.disabled,
                      })}
                    >
                      <div className={styles.menuIcon}>{item.icon}</div>
                      <div className={styles.menuItemTitle}>{item.title}</div>
                    </div>
                  )
                }
              >
                <div
                  className={classNames(styles.menuItem, item.className || '', {
                    // active: isActive,
                    active: isActive || (isSiderCollapsed && isSubMenuActive),
                    [styles.disabled]: item.disabled,
                  })}
                  ref={item.ref ? item.ref : null}
                >
                  <div className={styles.menuIcon}>{item.icon}</div>
                  <div className={styles.menuItemTitle}>{item.title}</div>
                  {isContainSubMenu && (
                    <div className={styles.menuIcon}>
                      <DownOutlined
                        style={{
                          transform: separatedMenuKeys.includes(item.key)
                            ? 'rotateX(180deg)'
                            : 'rotateX(0deg)',
                          transition: 'all 0.2s',
                        }}
                      />
                    </div>
                  )}
                </div>
                {isContainSubMenu &&
                  separatedMenuKeys.includes(item.key) &&
                  !isSiderCollapsed &&
                  submenu}
              </Popover>
            </>
          )
          return isMenuCurrentPage || isContainSubMenu ? (
            <div
              className={styles.menuItemWrapper}
              key={item.key}
              onClick={() => isContainSubMenu && handleMenuSeparate(item.key)}
            >
              {content}
            </div>
          ) : item.disabled ? (
            <a
              className={classNames(styles.menuItemWrapper)}
              key={item.key}
              onClick={() => handleMenuItemClick(item)}
            >
              {content}
            </a>
          ) : (
            <Link
              className={styles.menuItemWrapper}
              href={item.pathname || ''}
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
            <div className={classNames(styles.layout, styles.layoutCourse)}>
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
            <div className={classNames(styles.layout, styles.layoutWord)}>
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
            <div className={classNames(styles.layout, styles.layoutScript)}>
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
            <div className={classNames(styles.layout, styles.layoutAI)}>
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
            <div className={classNames(styles.layout, styles.layoutInfo)}>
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
    <div className={classNames(styles.appContainer)}>
      <div
        className={classNames(styles.appLayout, {
          [styles.siderCollapsed]: isSiderCollapsed,
        })}
      >
        {!breakpoints.isMobile && (
          <div className={styles.appHeader}>
            <div className={styles.appHeaderLayout}>
              <div className={styles.appHeaderLeft}>
                <div
                  className={classNames(styles.menuAction, {
                    active: !isSiderCollapsed,
                  })}
                  onClick={handleSiderToggleCollapse}
                >
                  <div className={styles.menuIcon}>
                    <MenuIconDashboard />
                  </div>
                </div>
              </div>
              <div className={styles.appHeaderMain}>
                <div className={styles.appTitle}>{APP_TITLE}</div>
              </div>
              <div className={styles.appHeaderRight}>
                {isUserAdminAioSpeaking && (
                  <div className={styles.userInfo} onClick={handleOpenCms}>
                    <Image
                      className={styles.userAvatar}
                      width={32}
                      height={32}
                      src={imageCmsEntryIcon}
                      alt=""
                    />
                    <div className={styles.userName}>CMS</div>
                  </div>
                )}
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
                    {breakpoints.isDesktop && (
                      <div className={styles.userName}>
                        {[
                          capitalize(userInfo?.firstname || ''),
                          capitalize(userInfo?.lastname || ''),
                        ]
                          .filter((v) => v)
                          .join(' ') || ''}
                      </div>
                    )}
                  </div>
                </Dropdown>
              </div>
            </div>
          </div>
        )}
        <div className={classNames(styles.appMain)}>
          <div className={styles.appMainLayout}>
            <div className={classNames(styles.appSider)}>
              <div className={styles.appSiderMain}>
                <div className={styles.appSiderMainContainer}>
                  <Menu />
                </div>
              </div>
              {/* <div
                className={styles.siderCollapseButton}
                onClick={handleSiderToggleCollapse}
              >
                <DownOutlined style={{ fontSize: 12 }} />
              </div> */}
            </div>
            <div className={styles.appContentWrapper}>
              <div className={styles.appContent}>
                {isLoadAppDataDone ? children : null}
              </div>
            </div>
            <Drawer
              rootClassName={styles.drawerMenu}
              open={breakpoints.isMobile && !isSiderCollapsed}
              placement="left"
              width={240}
              getContainer={false}
              footer={
                <div className={`flex justify-center gap-3`}>
                  <Button
                    shape="round"
                    color="default"
                    variant="outlined"
                    size="middle"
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
          </div>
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
