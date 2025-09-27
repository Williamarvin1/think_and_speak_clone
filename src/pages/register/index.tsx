import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Alert, Col, Flex, Form, Input, message, Row, Select, Tag } from 'antd'
import stylesButton from '~/styles/components/button.module.scss'
import styles from '../login/index.module.scss'
import {
  useCallRegister,
  useCallVerifyEmail,
} from '~/api/call/studentPlatform/callLoginApi'
import { useRouter } from 'next/router'
import LoginIcon from '~/assets/icons/LoginIcon'
import { validateEmailFormat } from '~/utils/utils'
import Head from 'next/head'
import useBreakpoints from '~/hooks/useBreakpoints'
import useOptionsSchool from '~/hooks/useOptionsSchool'
import useOptionsSchoolClass from '~/hooks/useOptionsSchoolClass'
import { APP_TITLE } from '~/constant/app'
import classNames from 'classnames'
import Image from 'next/image'
import imgBg from '~/assets/images/login-bg.jpg'
import imgMascot from '~/assets/images/login-mascot.png'

interface Props {}

const Register: React.FC<Props> = ({}) => {
  const router = useRouter()

  const { callVerifyEmail } = useCallVerifyEmail()
  const { callRegister } = useCallRegister()

  const timerLogin = useRef<NodeJS.Timeout>()

  const [isForgetPassword, setIsForgetPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [hasSentEmail, setHasSentEmail] = useState(false)

  const [errorFeedbackMessage, setErrorFeedbackMessage] = useState('')
  const [successFeedbackMessage, setSuccessFeedbackMessage] = useState('')

  const [form] = Form.useForm()
  const formValueSchool = Form.useWatch('school', form)
  const isFormItemClassesDisabled = !formValueSchool

  const { isLoading: isLoadingOptionsSchool, options: optionsSchool } =
    useOptionsSchool()
  const { isLoading: isLoadingOptionsClasses, options: optionsClasses } =
    useOptionsSchoolClass(formValueSchool)

  useEffect(() => {
    return () => clearTimeout(timerLogin.current)
  }, [])

  const breakpoints = useBreakpoints()
  useEffect(() => {
    // update body style
    document.body.classList.toggle('mobile', breakpoints.isMobile)
    document.body.classList.toggle('tablet', breakpoints.isTablet)
    document.body.classList.toggle('desktop', breakpoints.isDesktop)
  }, [breakpoints])

  useEffect(() => {
    if (!router.isReady) {
      return
    }
    const { email, type } = router.query
    if (email && typeof email === 'string') {
      // setEmail(email)
      form.setFieldValue('email', email)
    }
    if (type === 'reset') {
      setIsForgetPassword(true)
    }
  }, [router, form])

  useEffect(() => {
    if (!form.isFieldTouched('school')) {
      return
    }
    form.setFieldValue('classes', null)
  }, [form, formValueSchool])

  const handleFormItemEmailChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    // setUsername(e.currentTarget.value.trim())
    setEmail(e.currentTarget.value)
  }
  const handleFormItemCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // setCode(e.currentTarget.value.trim())
    setCode(e.currentTarget.value)
  }
  const handleFormItemPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    // setPassword(e.currentTarget.value.trim())
    setPassword(e.currentTarget.value)
  }
  const handleFormItemConfirmPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    // setConfirmPassword(e.currentTarget.value.trim())
    setConfirmPassword(e.currentTarget.value)
  }

  const handleFormItemRepasswordKeyUp = (
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if ('Enter' === e.key) {
      handleBtnConfirmClick()
    }
  }

  const handleBtnSendCodeClick = async () => {
    // if (!email) {
    //   message.info(`Email can't be empty`)
    //   return
    // }
    // if (!validateEmailFormat(email)) {
    //   message.info(`Invalid email format`)
    //   return
    // }
    const email = form.getFieldValue('email')
    try {
      await form.validateFields(['email'])
    } catch (errorInfo: any) {
      message.info(errorInfo?.errorFields?.[0]?.errors?.[0])
      return
    }
    if (hasSentEmail) {
      return
    }
    const reqData = {
      email: email?.trim(),
      'g-recaptcha-response': '',
    }
    const result = await callVerifyEmail(reqData)
    // console.log('callVerifyEmail', reqData, result)
    const { statusCode, error } = result || {}
    if (200 !== statusCode) {
      message.error(error?.message || `Request failed`)
      return
    }
    message.info(`Verification code has been sent to your email`)
    setHasSentEmail(true)
  }

  const handleBtnBackLoginClick = () => {
    router.push('/login')
  }

  const handleBtnConfirmClick = async () => {
    // if (!email) {
    //   message.info(`Email can't be empty`)
    //   return
    // }
    // if (!code) {
    //   message.info(`Code can't be empty`)
    //   return
    // }
    // if (!password) {
    //   message.info(`Password can't be empty`)
    //   return
    // }
    const formData = form.getFieldsValue()
    console.log('formData', formData)
    try {
      await form.validateFields()
    } catch (errorInfo: any) {
      // console.log('form err', errorInfo)
      // message.info(errorInfo?.errorFields?.[0]?.errors?.[0])
      return
    }
    const msgKey = Date.now().toString()
    try {
      const { email, code, password, sourceOfReferral, school, classes } =
        formData
      const reqData = {
        email: email?.trim(),
        code: code?.trim(),
        password: password?.trim(),
        utm: {
          source: '',
          medium: '',
          campaign: sourceOfReferral?.trim() || '',
        },
        schoolId: school,
        schoolClassId: classes,
      }
      const result = await callRegister(reqData)
      // console.log('callRegister', reqData, result)
      const { statusCode, error } = result || {}
      if (200 !== statusCode) {
        message.error(error?.message || `Register failed`)
        return
      }
      setErrorFeedbackMessage('')
      if (isForgetPassword) {
        message.success({ content: `Reset password successfully`, key: msgKey })
        setSuccessFeedbackMessage(`Reset password successfully`)
      } else {
        message.success({ content: `Register successfully`, key: msgKey })
        setSuccessFeedbackMessage(`Register successfully`)
      }
      timerLogin.current = setTimeout(() => {
        router.push('/login')
      }, 1000)
    } catch (err: any) {
      console.log(`handleBtnConfirmClick err`, err)
      message.error({ content: err?.message || `Register failed`, key: msgKey })
      setErrorFeedbackMessage(err?.message || `Register failed`)
      return
    }
  }

  return (
    <>
      <Head>
        <title>
          {APP_TITLE} - {isForgetPassword ? 'Reset Password' : 'Register'}
        </title>
      </Head>
      <div className={styles.page}>
        <div className={styles.pageBg}>
          <Image src={imgBg} alt="" />
        </div>
        <div className={styles.pageContainer}>
          <div className={`flex flex-col h-full`}>
            {/* <div className={styles.pageHeader}>
            <div
              className={classNames(
                styles.pageHeaderContainer,
                `flex items-center`,
              )}
            >
              <div className={styles.pageHeaderTitle}>{APP_TITLE}</div>
            </div>
          </div> */}
            <div className={styles.pageMain}>
              <div className={styles.pageMainLayout}>
                <div className={styles.brandTitle}>{APP_TITLE}</div>
                <div className={styles.mascotAndLogin}>
                  <div
                    className={classNames(
                      styles.loginWrapper,
                      `flex flex-col justify-center gap-3`,
                    )}
                  >
                    <div className={styles.loginContainer}>
                      <div className={`flex flex-col gap-4`}>
                        <div className={`flex items-center gap-3`}>
                          <LoginIcon />
                          <div className={styles.title}>
                            {isForgetPassword ? 'Reset Password' : 'Register'}
                          </div>
                        </div>
                        {errorFeedbackMessage && (
                          <Alert
                            message={errorFeedbackMessage}
                            type="error"
                            showIcon
                          />
                        )}
                        {successFeedbackMessage && (
                          <Alert
                            message={successFeedbackMessage}
                            type="success"
                            showIcon
                          />
                        )}
                        <Form
                          form={form}
                          className={styles.registerForm}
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
                              // value={email}
                              placeholder={'Enter your email'}
                              maxLength={50}
                              // onChange={handleFormItemEmailChange}
                            />
                          </Form.Item>
                          <Form.Item
                            name="code"
                            // label="Verification Code"
                            label={
                              <div className={`flex items-center gap-2`}>
                                <div>{`Verification Code`}</div>
                                {hasSentEmail ? (
                                  <Tag color="warning">{`Check email and spam box`}</Tag>
                                ) : null}
                              </div>
                            }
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
                            <Row>
                              <Col flex="auto">
                                <Input
                                  // value={code}
                                  placeholder={'Enter the verification code'}
                                  maxLength={6}
                                  disabled={!hasSentEmail}
                                  // onChange={handleFormItemCodeChange}
                                />
                              </Col>
                              <button
                                className={stylesButton['btn-link']}
                                type="button"
                                disabled={hasSentEmail}
                                onClick={handleBtnSendCodeClick}
                              >
                                {'Send code'}
                              </button>
                            </Row>
                          </Form.Item>
                          <Form.Item
                            name="password"
                            label="New Password"
                            // validateStatus=""
                            // hasFeedback={false}
                            // help={false}
                            rules={[
                              {
                                required: true,
                                message: 'Please enter ${label}',
                              },
                              {
                                min: 8,
                                message:
                                  '${label} must be at least ${min} characters',
                              },
                              {
                                max: 20,
                                message:
                                  '${label} must be up to ${max} characters',
                              },
                              {
                                pattern:
                                  /^(?!.*[\s!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?`~]).*$/,
                                message:
                                  '${label} must not contain special characters or spaces',
                              },
                              {
                                pattern: /^(?=.*[A-Z]).*$/,
                                message:
                                  '${label} must contain at least one uppercase letter',
                              },
                              {
                                pattern: /^(?=.*[a-z]).*$/,
                                message:
                                  '${label} must contain at least one lowercase letter',
                              },
                              {
                                pattern: /^(?=.*\d).*$/,
                                message:
                                  '${label} must contain at least one number',
                              },
                            ]}
                          >
                            <Input.Password
                              // value={password}
                              placeholder={'Enter your password'}
                              minLength={8}
                              maxLength={20}
                              allowClear={true}
                              // onChange={handleFormItemPasswordChange}
                            />
                          </Form.Item>
                          {/* <Form.Item label="Re-Password">
                        <Input.Password
                          // value={repassword}
                          placeholder={'Confirm your password'}
                          minLength={8}
                          maxLength={20}
                          allowClear={true}
                          // onChange={handleFormItemRepasswordChange}
                          onKeyUp={handleFormItemRepasswordKeyUp}
                        />
                      </Form.Item> */}
                          <Form.Item label="School & Class">
                            <div className={`flex gap-2`}>
                              <div className={`flex-1`}>
                                <Form.Item name="school" noStyle>
                                  <Select
                                    placeholder="School (Optional)"
                                    loading={isLoadingOptionsSchool}
                                    disabled={false}
                                    showSearch={true}
                                    filterOption={(inputValue, option) => {
                                      return (
                                        option?.label.includes(
                                          inputValue.trim(),
                                        ) || false
                                      )
                                    }}
                                    options={optionsSchool}
                                  />
                                </Form.Item>
                              </div>
                              <div className={`flex-1`}>
                                <Form.Item name="classes" noStyle>
                                  <Select
                                    placeholder="Class (Optional)"
                                    loading={isLoadingOptionsClasses}
                                    disabled={isFormItemClassesDisabled}
                                    showSearch={true}
                                    filterOption={(inputValue, option) => {
                                      return (
                                        option?.label.includes(
                                          inputValue.trim(),
                                        ) || false
                                      )
                                    }}
                                    options={optionsClasses}
                                  />
                                </Form.Item>
                              </div>
                            </div>
                          </Form.Item>
                          <Form.Item
                            name="sourceOfReferral"
                            label="Where did you learn about us?"
                            // validateStatus=""
                            // hasFeedback={false}
                            // help={false}
                          >
                            <Input
                              placeholder={'Optional'}
                              maxLength={50}
                              autoComplete="off"
                            />
                          </Form.Item>
                        </Form>
                        <div className={`flex items-center -mx-[10px]`}>
                          <div className={`w-1/2 px-[10px]`}>
                            <button
                              className={classNames(
                                stylesButton['btn-secondary'],
                                stylesButton['btn-block'],
                              )}
                              onClick={handleBtnBackLoginClick}
                            >
                              {'Back'}
                            </button>
                          </div>
                          <div className={`w-1/2 px-[10px]`}>
                            <button
                              className={classNames(
                                stylesButton['btn-primary'],
                                stylesButton['btn-block'],
                              )}
                              onClick={handleBtnConfirmClick}
                              // disabled={!hasSentEmail}
                            >
                              {'Confirm'}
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

export default Register
