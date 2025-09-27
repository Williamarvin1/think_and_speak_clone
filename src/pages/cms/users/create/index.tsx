import React, {
  ReactElement,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import styles from './index.module.scss'
import { NextPageWithLayout } from '~/pages/_app'
import AdminLayout from '~/components/AdminLayout/AdminLayout'
import GeneralPageHeader from '~/components/AdminLayout/GeneralPageHeader'
import Head from 'next/head'
import {
  Button,
  Form,
  Input,
  message,
  Space,
  Select,
  InputNumber,
  Checkbox,
  Radio,
  SelectProps,
  RadioGroupProps,
  RadioChangeEvent,
} from 'antd'
import { useRouter } from 'next/router'
import { useDispatch } from 'react-redux'
import { cmsUserActions, selectCmsUser } from '~/redux/cmsUser/slice'
import { useSelector } from 'react-redux'
import { useCallAddUser } from '~/api/call/adminPlatform/callUserApi'
import { useSelectSchoolList } from '~/redux/appCms/slice'
import {
  formConfigs,
  roleOptions,
  voiceSpeedDefault,
  voiceSpeedOptions,
} from '~/constant/cmsUser'
import { Role } from '~/constant/user'
import { useCallGetListSchoolClass } from '~/api/call/adminPlatform/callSchoolApi'
import { SchoolClass } from '~/redux/cmsUser/type'
import { APP_TITLE } from '~/constant/app'

const pageTitle = 'Create User'

interface Props {}

const CreateUserPage: NextPageWithLayout<Props> = () => {
  const router = useRouter()
  const dispatch = useDispatch()

  const [form] = Form.useForm()
  const formValueRole = Form.useWatch(formConfigs.role.key, form)
  const formValueClasses = Form.useWatch(formConfigs.classes.key, form)

  const { call, isLoading } = useCallAddUser()
  const {
    call: callGetListSchoolClass,
    isLoading: isLoadingGetListSchoolClass,
  } = useCallGetListSchoolClass()

  const { schoolList } = useSelectSchoolList()
  const optionsSchool = useMemo(() => {
    return schoolList.map((school) => {
      return {
        key: school.id,
        value: school.id,
        label: school.name,
        data: school,
      }
    })
  }, [schoolList])

  const [classes, setClasses] = useState<SchoolClass[]>([])
  const optionsClasses = useMemo(() => {
    return classes.map((c) => {
      return {
        value: c.id,
        label: c.name,
        data: c,
      }
    })
  }, [classes])

  const optionsRole = roleOptions
  const optionsVoiceSpeed = voiceSpeedOptions

  const fetchGetClassesList = useCallback(
    async (schoolId: any) => {
      try {
        const reqData = {
          schoolId,
        }
        const result = await callGetListSchoolClass(reqData)
        console.log('callGetListSchoolClass', reqData, result)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          throw new Error(error?.message)
        }
        setClasses(Array.isArray(data) ? data : [])
      } catch (err: any) {
        console.log('fetchGetClassesList err', err)
        setClasses([])
      }
    },
    [callGetListSchoolClass],
  )

  const resetForm = useCallback(() => {
    // console.log('resetForm')
    form.resetFields()

    const defaultValues = Object.fromEntries(
      Object.entries(formConfigs)
        .filter(([k, v]) => 'default' in v)
        .map(([k, v]) => [k, v['default']]),
    )
    console.log('defaultValues', defaultValues)
    form.setFieldsValue(defaultValues)
  }, [form])

  const hydrateForm = useCallback(() => {
    // console.log('hydrateForm')
  }, [])

  const submitForm = useCallback(async () => {
    const formData = form.getFieldsValue()
    try {
      await form.validateFields()
    } catch (err: any) {
      console.log(`form.validateFields err`, err)
      return
    }
    try {
      const {
        role,
        email,
        firstName,
        lastName,
        password,
        school,
        classes,
        voiceSpeed,
      } = formData
      const reqData = {
        role,
        email,
        firstname: firstName,
        lastname: lastName,
        password,
        schoolId: school,
        schoolClassIds: classes,
        voiceSpeed,
      }
      const result = await call(reqData)
      console.log('call', reqData, result)
      const { statusCode, data, error } = result ?? {}
      if (200 !== statusCode) {
        throw new Error(error?.message)
      }
      message.success(`Create user succeed`)
      const newUserId = data
      if (Role.Common === reqData.role) {
        router.push(`/cms/users/${newUserId}/edit/courses`)
      } else {
        router.push(`/cms/users`)
      }
    } catch (err: any) {
      console.log('submitForm err', err)
      message.error(err?.message || `Request failed`)
    }
  }, [call, form, router])

  useEffect(() => {
    if (router.isReady) {
      resetForm()
    }
  }, [resetForm, router])

  useEffect(() => {
    if (router.isReady) {
      hydrateForm()
    }
  }, [hydrateForm, router])

  const handleFormItemRoleChange = useCallback(
    (e: RadioChangeEvent) => {
      const { value } = e.target
      if (Role.Common === value && formValueClasses?.length > 1) {
        form.setFieldsValue({
          [formConfigs.classes.key]: formValueClasses?.slice(0, 1),
        })
      }
    },
    [formValueClasses, form],
  )

  const handleFormItemSchoolChange: SelectProps['onChange'] = (
    value,
    option,
  ) => {
    form.setFieldsValue({ [formConfigs.classes.key]: [] })
    if (value) {
      fetchGetClassesList(value)
    }
  }

  return (
    <div className={`px-6 py-5`}>
      <div className={`py-6 bg-white`}>
        <Form
          form={form}
          layout="horizontal"
          labelCol={{ span: 8 }}
          wrapperCol={{ span: 8 }}
          // disabled={isLoadingCreateLesson}
        >
          <Form.Item
            name={formConfigs.role.key}
            label={formConfigs.role.label}
            rules={[
              {
                required: true,
                message: '${label} is required',
              },
            ]}
          >
            <Radio.Group
              options={optionsRole}
              onChange={handleFormItemRoleChange}
            ></Radio.Group>
          </Form.Item>
          <Form.Item
            name={formConfigs.email.key}
            label={formConfigs.email.label}
            rules={[
              {
                required: true,
                message: '${label} is required',
              },
              {
                type: 'email',
                message: '${label} have to be a valid email address',
              },
            ]}
          >
            <Input
              type="email"
              placeholder={
                formConfigs.email.placeholder || formConfigs.email.label
              }
              autoComplete="off"
              maxLength={formConfigs.email.maxLength}
            />
          </Form.Item>
          <Form.Item
            name={formConfigs.password.key}
            label={formConfigs.password.label}
            rules={[
              { required: true, message: '${label} is required' },

              {
                min: 8,
                message: '${label} must be at least ${min} characters',
              },
              {
                max: 20,
                message: '${label} must be up to ${max} characters',
              },
              {
                pattern: /^(?!.*[\s!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?`~]).*$/,
                message:
                  '${label} must not contain special characters or spaces',
              },
              {
                pattern: /^(?=.*[A-Z]).*$/,
                message: '${label} must contain at least one uppercase letter',
              },
              {
                pattern: /^(?=.*[a-z]).*$/,
                message: '${label} must contain at least one lowercase letter',
              },
              {
                pattern: /^(?=.*\d).*$/,
                message: '${label} must contain at least one number',
              },
            ]}
          >
            <Input.Password
              placeholder={
                formConfigs.password.placeholder || formConfigs.password.label
              }
              autoComplete="off"
              maxLength={formConfigs.password.maxLength}
            />
          </Form.Item>
          <Form.Item
            name={formConfigs.confirmPassword.key}
            label={formConfigs.confirmPassword.label}
            rules={[
              { required: true, message: '${label} is required' },
              {
                validator(rule, value, callback) {
                  const password = form.getFieldValue(formConfigs.password.key)
                  const confirmPassword = value
                  if (confirmPassword !== password) {
                    return Promise.reject(
                      `${formConfigs.confirmPassword.label} have to be as same as ${formConfigs.password.label}`,
                    )
                  } else {
                    return Promise.resolve()
                  }
                },
              },
            ]}
          >
            <Input.Password
              placeholder={
                formConfigs.confirmPassword.placeholder ||
                formConfigs.confirmPassword.label
              }
              autoComplete="off"
              maxLength={formConfigs.confirmPassword.maxLength}
            />
          </Form.Item>
          <Form.Item
            name={formConfigs.firstName.key}
            label={formConfigs.firstName.label}
            rules={[{ required: true, message: '${label} is required' }]}
          >
            <Input
              placeholder={
                formConfigs.firstName.placeholder || formConfigs.firstName.label
              }
              autoComplete="off"
              maxLength={formConfigs.firstName.maxLength}
            />
          </Form.Item>
          <Form.Item
            name={formConfigs.lastName.key}
            label={formConfigs.lastName.label}
            rules={[{ required: true, message: '${label} is required' }]}
          >
            <Input
              placeholder={
                formConfigs.lastName.placeholder || formConfigs.lastName.label
              }
              autoComplete="off"
              maxLength={formConfigs.lastName.maxLength}
            />
          </Form.Item>
          <Form.Item
            name={formConfigs.school.key}
            label={formConfigs.school.label}
            rules={[{ required: true, message: '${label} is required' }]}
          >
            <Select
              showSearch
              filterOption={(input, option) => {
                return [option?.label, option?.data.region].some((v) =>
                  v?.toLowerCase().includes(input.toLowerCase()),
                )
              }}
              options={optionsSchool}
              optionRender={(option, { index }) => {
                return (
                  <Space>
                    <span>({option.data.data.region})</span>
                    <span>{option.data.label}</span>
                  </Space>
                )
              }}
              placeholder={
                formConfigs.school.placeholder || formConfigs.school.label
              }
              onChange={handleFormItemSchoolChange}
            ></Select>
          </Form.Item>
          <Form.Item
            name={formConfigs.classes.key}
            label={formConfigs.classes.label}
            rules={[
              // {
              //   required: true,
              //   type: 'array',
              //   message: '${label} is required',
              // },
              {
                type: 'array',
                message: '${label} have to be list',
              },
            ]}
          >
            <Select
              loading={isLoadingGetListSchoolClass}
              mode="multiple"
              maxCount={Role.Common === formValueRole ? 1 : 100}
              showSearch
              // filterOption={(input, option) => {
              //   return [option?.label, option?.data.region].some((v) =>
              //     v?.toLowerCase().includes(input.toLowerCase()),
              //   )
              // }}
              options={optionsClasses}
              optionRender={(option, { index }) => {
                return [
                  option.data.data.grade ? `（${option.data.data.grade}）` : '',
                  option.data.data.name,
                ].join('')
              }}
              placeholder={
                formConfigs.classes.placeholder || formConfigs.classes.label
              }
            ></Select>
          </Form.Item>
          <Form.Item
            name={formConfigs.voiceSpeed.key}
            label={formConfigs.voiceSpeed.label}
            rules={[
              {
                required: true,
                message: '${label} is required',
              },
            ]}
          >
            <Select
              options={optionsVoiceSpeed}
              placeholder={
                formConfigs.voiceSpeed.placeholder ||
                formConfigs.voiceSpeed.label
              }
            ></Select>
          </Form.Item>
          <Form.Item wrapperCol={{ span: 8, offset: 8 }}>
            <div className={`flex items-center gap-2`}>
              <Button
                htmlType="button"
                type="primary"
                loading={isLoading}
                onClick={submitForm}
              >
                {`Submit`}
              </Button>
            </div>
          </Form.Item>
        </Form>
      </div>
    </div>
  )
}

CreateUserPage.getLayout = (page: ReactElement) => {
  return (
    <AdminLayout>
      <Head>
        <title>
          {APP_TITLE} - {pageTitle}
        </title>
      </Head>
      <div className={`flex flex-col h-full`}>
        <GeneralPageHeader />
        <div className={`flex-1 h-0 overflow-auto`}>{page}</div>
      </div>
    </AdminLayout>
  )
}

export default CreateUserPage
