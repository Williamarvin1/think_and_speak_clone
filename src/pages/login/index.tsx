import React, { useEffect, useRef, useState } from 'react'
import { Alert, Col, Flex, Form, Input, message, Row, Modal } from 'antd'
import stylesButton from '~/styles/components/button.module.scss'
import styles from './index.module.scss'
import { useCallLogin } from '~/api/call/studentPlatform/callLoginApi'
import { useRouter } from 'next/router'
import LoginIcon from '~/assets/icons/LoginIcon'
import Head from 'next/head'
import classNames from 'classnames'
import useBreakpoints from '~/hooks/useBreakpoints'
import { Role } from '~/constant/user'
import { CloseCircleOutlined } from '@ant-design/icons'
import { isAccountStudent } from '~/pageComponents/user/utils'
import { APP_TITLE } from '~/constant/app'
import Image from 'next/image'
import imgBg from '~/assets/images/login-bg.jpg'
import imgMascot from '~/assets/images/login-mascot.png'

const PAGE_TITLE = 'Login'

interface Props {}

const Login: React.FC<Props> = ({}) => {
  const router = useRouter()
  const { callLogin, isLoading: isLoadingLogin } = useCallLogin()

  const timerRoute = useRef<NodeJS.Timeout>()

  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [form] = Form.useForm()

  const [errorFeedbackMessage, setErrorFeedbackMessage] = useState('')

  useEffect(() => {
    return () => clearTimeout(timerRoute.current)
  }, [])

  const breakpoints = useBreakpoints()
  useEffect(() => {
    // update body style
    document.body.classList.toggle('mobile', breakpoints.isMobile)
    document.body.classList.toggle('tablet', breakpoints.isTablet)
    document.body.classList.toggle('desktop', breakpoints.isDesktop)
  }, [breakpoints])

  const handleFormItemEmailChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    // setUsername(e.currentTarget.value.trim())
    setEmail(e.currentTarget.value)
  }
  const handleFormItemPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    // setPassword(e.currentTarget.value.trim())
    setPassword(e.currentTarget.value)
  }

  const handleFormItemInputKeyUp = (
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if ('Enter' === e.key) {
      handleBtnLoginClick()
    }
  }

  const handleBtnForgetPasswordClick = () => {
    router.push(`/register?type=reset&email=${email}`)
  }

  const handleBtnLoginClick = async () => {
    // if (!email || !password) {
    //   message.info(`Email or password can't be empty`)
    //   return
    // }
    const formData = form.getFieldsValue()
    console.log('formData', formData)
    try {
      await form.validateFields()
    } catch (err: any) {
      console.log('form err', err)
      // message.info(errorInfo?.errorFields?.[0]?.errors?.[0])
      return
    }
    const msgKey = Date.now().toString()
    try {
      const { email, password } = formData
      const reqData = {
        email: email?.trim(),
        password: password?.trim(),
      }
      const result = await callLogin(reqData)
      console.log('callLogin', reqData, result)
      const { data, statusCode, error } = result ?? {}
      if (1002 === statusCode) {
        Modal.info({
          className: '',
          centered: true,
          title: `First time log in`,
          footer: null,
          content: (
            <Alert
              message={
                <div>
                  Please use the same email as your Think & Speak account (
                  <a
                    href="https://echocubes.thinkific.com"
                    target="_blank"
                    rel="noreferrer"
                  >
                    https://echocubes.thinkific.com
                  </a>
                  ) to log in to this speaking platform. For your first login,
                  you will need to set a new password. Please click on
                  &quot;Forgot password&quot; to initialize it.
                </div>
              }
            />
          ),
          closable: true,
          maskClosable: true,
        })
        return
      }
      if (200 !== statusCode || !data) {
        throw new Error(error?.message)
      }
      setErrorFeedbackMessage('')
      setIsLoggedIn(true)
      message.success({ content: `Log in successfully`, key: msgKey })
      const { role, availableRoles: roles } = data
      timerRoute.current = setTimeout(() => {
        // if ([Role.Thinkific, Role.Common].includes(role as any)) {
        //   if (router.query.redirect) {
        //     const redirectUrl = new URL(router.query.redirect as string)
        //     console.log('redirectUrl', redirectUrl)
        //     if (
        //       window.location.origin === redirectUrl.origin &&
        //       !redirectUrl.pathname.startsWith('/cms')
        //     ) {
        //       window.location.href = redirectUrl.href
        //       return
        //     }
        //   }
        //   router.push('/dashboard')
        // }
        // if ([Role.Admin, Role.School, Role.Teacher].includes(role as any)) {
        //   if (router.query.redirect) {
        //     const redirectUrl = new URL(router.query.redirect as string)
        //     console.log('redirectUrl', redirectUrl)
        //     if (
        //       window.location.origin === redirectUrl.origin &&
        //       redirectUrl.pathname.startsWith('/cms')
        //     ) {
        //       window.location.href = redirectUrl.href
        //       return
        //     }
        //   }
        //   let defaultRoute = '/cms/dashboard'
        //   if ([Role.School, Role.Teacher].includes(role as any)) {
        //     defaultRoute = '/cms/student-progress'
        //   }
        //   router.push(defaultRoute)
        // }

        if (router.query.redirect) {
          const redirectUrl = new URL(router.query.redirect as string)
          console.log('redirectUrl', redirectUrl)
          if (
            window.location.origin === redirectUrl.origin &&
            !redirectUrl.pathname.startsWith('/cms')
          ) {
            window.location.href = redirectUrl.href
            return
          }
        }
        const isUserStudent = roles?.some((role) => isAccountStudent({ role }))
        if (isUserStudent) {
          router.push('/dashboard')
        } else {
          router.push('/student-progress')
        }
      }, 1000)
    } catch (err: any) {
      console.log(`handleBtnLoginClick err`, err)
      message.error({ content: err?.message || `Login failed`, key: msgKey })
      setErrorFeedbackMessage(err?.message || `Login failed`)
    }
  }

  const handleBtnRegisterClick = () => {
    router.push(`/register?email=${email}`)
  }

  return (
    <>
      <Head>
        <title>
          {APP_TITLE} - {PAGE_TITLE}
        </title>
      </Head>
      <div className={styles.page}>
        <div className={styles.pageBg}>
          <Image src={imgBg} alt="" />
        </div>
        <div className={styles.pageContainer}>
          <div className={`h-full flex flex-col`}>
            {/* <div className={styles.pageHeader}>
            <Flex className={styles.pageHeaderContainer} align="center">
              <div className={styles.PageHeaderTitle}>{APP_TITLE}</div>
            </Flex>
          </div> */}
            <div className={styles.pageMain}>
              <div className={styles.pageMainLayout}>
                {!breakpoints.isMobile && (
                  <div className={styles.brandTitle}>{APP_TITLE}</div>
                )}
                <div className={styles.mascotAndLogin}>
                  <div className={styles.mascot}>
                    <div className={styles.mascotImage}>
                      <Image src={imgMascot} width={300} height={450} alt="" />
                    </div>
                    {breakpoints.isMobile && (
                      <div className={styles.brandTitle}>{APP_TITLE}</div>
                    )}
                  </div>
                  <div
                    className={classNames(
                      styles.loginWrapper,
                      `flex flex-col justify-center gap-3`,
                    )}
                  >
                    {/* <Alert
                  message={
                    <div>
                      Please use the same email as your Think & Speak account (
                      <a
                        href="https://echocubes.thinkific.com"
                        target="_blank"
                        rel="noreferrer"
                      >
                        https://echocubes.thinkific.com
                      </a>
                      ) to log in to this speaking platform. For your first
                      login, you will need to set a new password. Please click
                      on &quot;Forgot password&quot; to initialize it.
                    </div>
                  }
                /> */}
                    <div className={styles.loginContainer}>
                      <div className={`flex flex-col gap-5`}>
                        <div className={`flex items-center gap-3`}>
                          <LoginIcon />
                          <div className={styles.title}>{'Login'}</div>
                        </div>
                        {errorFeedbackMessage && (
                          <Alert
                            message={errorFeedbackMessage}
                            type="error"
                            showIcon
                          />
                        )}
                        {isLoggedIn && (
                          <Alert
                            message={`Log in successfully`}
                            type="success"
                            showIcon
                          />
                        )}
                        <Form
                          form={form}
                          className={styles.loginForm}
                          layout="vertical"
                          requiredMark={false}
                        >
                          <Form.Item
                            name="email"
                            label="Email"
                            // validateStatus=""
                            // hasFeedback={false}
                            // help={false}
                            rules={[
                              {
                                required: true,
                                message: 'Please enter ${label}',
                              },
                              {
                                type: 'email',
                                message:
                                  'Please enter a valid email address (e.g. user@example.com)',
                              },
                            ]}
                          >
                            <Input
                              value={email}
                              placeholder={'Enter your email'}
                              maxLength={50}
                              onChange={handleFormItemEmailChange}
                              onKeyUp={handleFormItemInputKeyUp}
                            />
                          </Form.Item>
                          <Form.Item
                            className={`mb-0`}
                            name="password"
                            label="Password"
                            // validateStatus=""
                            // hasFeedback={false}
                            // help={false}
                            rules={[
                              {
                                required: true,
                                message: 'Please enter ${label}',
                              },
                            ]}
                          >
                            <Input.Password
                              value={password}
                              placeholder={'Enter your password'}
                              maxLength={50}
                              allowClear={true}
                              onChange={handleFormItemPasswordChange}
                              onKeyUp={handleFormItemInputKeyUp}
                            />
                          </Form.Item>
                          <Flex justify="flex-end">
                            <button
                              className={stylesButton['btn-link']}
                              type="button"
                              onClick={handleBtnForgetPasswordClick}
                              disabled={isLoadingLogin || isLoggedIn}
                            >
                              {'Forgot password?'}
                            </button>
                          </Flex>
                        </Form>
                        <div className={`flex items-center -mx-[10px]`}>
                          <div className={`w-1/2 px-[10px]`}>
                            <button
                              className={classNames(
                                stylesButton['btn-primary'],
                                stylesButton['btn-block'],
                              )}
                              type="button"
                              onClick={handleBtnLoginClick}
                              disabled={isLoadingLogin || isLoggedIn}
                            >
                              {'Log In'}
                            </button>
                          </div>
                          <div className={`w-1/2 px-[10px]`}>
                            <button
                              className={classNames(
                                stylesButton['btn-secondary'],
                                stylesButton['btn-block'],
                              )}
                              type="button"
                              onClick={handleBtnRegisterClick}
                              disabled={isLoadingLogin || isLoggedIn}
                            >
                              {'Register'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Login
