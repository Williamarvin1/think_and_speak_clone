import React, {
  ReactElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import styles from './index.module.scss'
import { NextPageWithLayout } from '~/pages/_app'
import AdminLayout from '~/components/AdminLayout/AdminLayout'
import GeneralPageHeader from '~/components/AdminLayout/GeneralPageHeader'
import Head from 'next/head'
import {
  Button,
  Divider,
  Form,
  GetProp,
  Input,
  message,
  Space,
  Table,
  Upload,
  UploadFile,
  UploadProps,
  Image,
  Select,
  Badge,
  InputNumber,
} from 'antd'
import { useRouter } from 'next/router'
import { PlusOutlined, UploadOutlined } from '@ant-design/icons'
import {
  SaveLessonResponse,
  useCallGetInfoLesson,
  useCallPublishLLesson,
  useCallSaveLesson,
} from '~/api/call/adminPlatform/callLessonApi'
import { LessonSentence } from '~/redux/cmsLesson/type'
import { LESSON_SENTENCE_ROLE, LESSON_STATUS } from '~/constant/cmsLesson'
import {
  ApiResponseUploadFile,
  useCallGetListVoiceType,
  useCallUploadFile,
} from '~/api/call/adminPlatform/callCommonApi'
import PublishDialog from '~/pageComponents/cms-lesson-list/PublishDialog'
import { useDispatch } from 'react-redux'
import { cmsLessonActions, selectCmsLesson } from '~/redux/cmsLesson/slice'
import { useSelector } from 'react-redux'
import { sentenceTranslationOptions } from '~/constant/speakExercise'
import { APP_TITLE } from '~/constant/app'

const PAGE_TITLE = 'Edit Lesson'

type FileType = Parameters<GetProp<UploadProps, 'beforeUpload'>>[0]

const getBase64 = (file: FileType): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = (error) => reject(error)
  })

const createSentenceByIndex = (index: number): DataType => {
  const sequence = index + 1
  return {
    key: sequence,
    sequence,
    lessonRole:
      0 === index % 2
        ? LESSON_SENTENCE_ROLE.TEACHER
        : LESSON_SENTENCE_ROLE.STUDENT,
    text: '',
    i18n: Object.fromEntries(
      sentenceI18nOptions
        .filter((option) => option.i18n)
        .map((option) => [option.value, '']),
    ),
  }
}

type DataType = LessonSentence & {
  key: LessonSentence['sequence']
}

const sentenceI18nOptions = sentenceTranslationOptions
// .filter(
//   (option) => option.i18n,
// )

interface Props {}

const LessonEdit: NextPageWithLayout<Props> = () => {
  const router = useRouter()
  const { id: dataId } = router.query

  const dispatch = useDispatch()

  const [form] = Form.useForm()

  const { call: callGetInfoLesson, isLoading: isLoadingGetInfoLesson } =
    useCallGetInfoLesson()
  const { call: callUploadFile, isLoading: isLoadingUploadFile } =
    useCallUploadFile()
  const { call: callGetListVoiceType, isLoading: isLoadingGetListVoiceType } =
    useCallGetListVoiceType()
  const { call: callSaveLesson, isLoading: isLoadingSaveContent } =
    useCallSaveLesson()
  const { call: callPublishLesson, isLoading: isLoadingPublishLesson } =
    useCallPublishLLesson()

  const isUploadSuccess = useRef(false)
  const isSaveLessonSuccess = useRef(false)
  const isPublishLessonSuccess = useRef(false)

  const { editSentencesMax, edit } = useSelector(selectCmsLesson)
  const { dataObj } = edit

  const [fileList, setFileList] = useState<UploadFile[]>([])

  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewImage, setPreviewImage] = useState('')

  const [optionsVoiceType, setOptionsVoiceType] = useState<any[]>([])
  const [isOptionsVoiceTypeFetched, setIsOptionsVoiceTypeFetched] =
    useState(false)
  const voiceTypeDefault = 'en-US-AndrewMultilingualNeural'

  const isLoadingCreateLesson =
    isLoadingUploadFile || isLoadingSaveContent || isLoadingPublishLesson

  const fetchUploadImage = useCallback(async () => {
    const formValues = form.getFieldsValue()
    // console.log('fetchUploadImage', formValues)

    const reqData = {
      format: formValues.image?.[0]?.type?.match(/image\/(\w+)/)?.[1],
      file: formValues.image?.[0]?.originFileObj,
    }
    const result = await callUploadFile(reqData)
    // console.log('callUploadFile', reqData, result)
    const { data, statusCode, error } = result ?? {}
    if (200 !== statusCode) {
      message.error(error?.message || `Request failed`)
      return
    }
    isUploadSuccess.current = true
    return data
  }, [callUploadFile, form])

  const fetchSaveLesson = useCallback(
    async (uploadRespData: ApiResponseUploadFile['data']) => {
      const formValues = form.getFieldsValue()
      // console.log('fetchSaveLesson', formValues)
      const reqData = {
        id: dataObj?.id,
        // refCourseId: Number.parseInt(formValues.refCourseId),
        refCourseId: dataObj?.refCourseId,
        sequence: formValues.sequence,
        name: formValues.name,
        description: formValues.description,
        descriptionI18n: formValues.descriptionI18n,
        welcome: formValues.welcome,
        welcomeI18n: formValues.welcomeI18n,
        locale: dataObj?.locale,
        gifUrl: uploadRespData?.path || '',
        audioVoice: formValues.audioVoice,
        status: dataObj?.status,
        sentences: formValues.sentences,
      }
      // @ts-ignore
      const result = await callSaveLesson(reqData)
      // console.log('callSaveLesson', reqData, result)
      const { data, statusCode, error } = result ?? {}
      if (200 !== statusCode) {
        message.error(error?.message || `Request failed`)
        return
      }
      isSaveLessonSuccess.current = true
      return data
    },
    [callSaveLesson, dataObj, form],
  )

  const fetchPublishLesson = useCallback(
    async (saveLessonRespData: SaveLessonResponse['data']) => {
      const formValues = form.getFieldsValue()
      // console.log('fetchPublishLesson', formValues)
      const reqData = {
        contentId: saveLessonRespData?.id,
        refContentId: formValues.refContentId,
      }
      const result = await callPublishLesson(reqData)
      // console.log('callPublishLesson', reqData, result)
      const { data, statusCode, error } = result ?? {}
      if (200 !== statusCode) {
        message.error(error?.message || `Request failed`)
        return
      }
      isPublishLessonSuccess.current = true
    },
    [callPublishLesson, form],
  )

  const afterBusinessDone = useCallback(() => {
    router.push('/cms/lessons')
  }, [router])

  const hydrateData = useCallback(async () => {
    if (!dataId) {
      return
    }
    const reqData = { contentId: dataId }
    const result = await callGetInfoLesson(reqData)
    // console.log('callGetInfoLesson', reqData, result)
    const { data, statusCode, error } = result ?? {}
    if (!data) {
      return
    }
    dispatch(cmsLessonActions.setEditProps({ dataObj: data }))
  }, [callGetInfoLesson, dataId, dispatch])

  const resetForm = useCallback(() => {
    // console.log('resetForm')
    form.resetFields()
  }, [form])

  const hydrateFormItemAudioVoice = useCallback(async () => {
    // console.log('hydrateFormItemAudioVoice')
    if (isOptionsVoiceTypeFetched || isLoadingGetListVoiceType) {
      return
    }
    const result = await callGetListVoiceType(null)
    // console.log('callGetListVoiceType', result)
    setIsOptionsVoiceTypeFetched(true)
    const { data, statusCode, error } = result ?? {}
    if (!Array.isArray(data)) {
      return
    }
    const options = data.map((item) => {
      return {
        value: item.shortName,
        label: `${item.gender} / ${item.shortName}`,
      }
    })
    setOptionsVoiceType(options)
    const optionDefault =
      options.find(({ value }) => voiceTypeDefault === value) || options[0]
    if (!optionDefault) {
      return
    }
    form.setFieldValue('audioVoice', optionDefault?.value)
  }, [
    callGetListVoiceType,
    form,
    isLoadingGetListVoiceType,
    isOptionsVoiceTypeFetched,
  ])

  const hydrateForm = useCallback(() => {
    // console.log('hydrateForm')
    hydrateFormItemAudioVoice()
  }, [hydrateFormItemAudioVoice])

  const submitForm = useCallback(
    async (isPublish: boolean) => {
      const formValues = form.getFieldsValue()
      console.log('submitForm', formValues)
      try {
        await form.validateFields()
      } catch (err) {
        // console.log('validateFields err', err)
        return
      }

      let uploadRespData
      if (formValues.image?.[0].originFileObj) {
        uploadRespData = await fetchUploadImage()
      } else {
        isUploadSuccess.current = true
        uploadRespData = {
          path: dataObj?.gifUrl || '',
          url: dataObj?.gifViewUrl || '',
        }
      }
      // console.log('beforeUploadImage', isPublish)
      // // if (isPublish) {
      // //   if (!formValues.refContentId) {
      // //     message.info(`Please input Thinkific Lesson ID`)
      // //     return
      // //   }
      // // }
      // const uploadRespData = await fetchUploadImage()

      // console.log('beforeSaveLesson', isUploadSuccess.current, uploadRespData)
      if (!isUploadSuccess.current || !uploadRespData) {
        return
      }
      const saveLessonRespData = await fetchSaveLesson(uploadRespData)

      // console.log(
      //   'beforePublishLesson',
      //   isSaveLessonSuccess.current,
      //   isPublish,
      //   saveLessonRespData,
      // )
      // // if (!isPublish) {
      // //   if (isSaveLessonSuccess.current) {
      // //     message.success(`Save lesson successfully`)
      // //     router.push('/cms/lessons')
      // //   }
      // //   return
      // // }
      if (!isSaveLessonSuccess.current || !saveLessonRespData) {
        return
      }
      message.success(`Save lesson successfully`)
      if (!isPublish) {
        afterBusinessDone()
        return
      }

      afterBusinessDone()
      // dispatch(
      //   cmsLessonActions.setPublishProps({
      //     show: true,
      //     dataId: saveLessonRespData.id,
      //     // @ts-ignore
      //     dataObj: saveLessonRespData,
      //   }),
      // )
      // await fetchPublishLesson(saveLessonRespData)

      // if (isPublishLessonSuccess.current) {
      //   message.success(`Publish lesson successfully`)
      //   router.push('/cms/lessons')
      // }
    },
    [afterBusinessDone, dataObj, fetchSaveLesson, fetchUploadImage, form],
  )

  const handleSentencesAdd = () => {
    // console.log('handleSentencesAdd', sentences)
    const sentences = form.getFieldValue('sentences')
    const newSentence = createSentenceByIndex(sentences.length)
    form.setFieldsValue({
      sentences: [...sentences, newSentence],
    })
  }

  const handleSentencesAddPair = () => {
    const sentences = form.getFieldValue('sentences')
    if (0 === sentences.length % 2) {
      handleSentencesAdd()
      handleSentencesAdd()
    } else {
      handleSentencesAdd()
    }
  }

  const handleSentencesDeleteItem = (item: DataType) => {
    // console.log('handleSentencesDeleteItem', item)
    const sentences = form.getFieldValue('sentences')
    form.setFieldsValue({
      sentences: sentences.filter(
        (sentence: { sequence: number }) => item.sequence !== sentence.sequence,
      ),
    })
  }

  const handleFormItemUploadImageChange: UploadProps['onChange'] = (info) => {
    // console.log('handleFormItemUploadImageChange', info)
    // setFileList([info.file])
    setFileList(info.fileList)
  }

  const handleFormItemUploadImagePreview: UploadProps['onPreview'] = async (
    file,
  ) => {
    // console.log('handleFormItemUploadImagePreview', file)

    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj as FileType)
    }

    setPreviewImage(file.url || (file.preview as string))
    setPreviewOpen(true)
  }

  const handleCancel = useCallback(() => {
    router.back()
  }, [router])

  const handleSaveDraft = useCallback(() => {
    // console.log('handleSaveDraft')
    submitForm(false)
  }, [submitForm])

  const handlePublish = useCallback(() => {
    // console.log('handlePublish')
    submitForm(true)
  }, [submitForm])

  const handlePublishAfterCancel = useCallback(() => {
    afterBusinessDone()
  }, [afterBusinessDone])

  const handlePublishAfterComplete = useCallback(() => {
    afterBusinessDone()
  }, [afterBusinessDone])

  useEffect(() => {
    if (dataId) {
      resetForm()
    }
  }, [dataId, resetForm])

  useEffect(() => {
    if (dataId) {
      hydrateData()
    }
  }, [dataId, hydrateData])

  useEffect(() => {
    hydrateForm()
  }, [hydrateForm])

  useEffect(() => {
    if (!dataObj) {
      return
    }

    const image = dataObj?.gifViewUrl
      ? {
          uid: Date.now().toString(),
          name:
            dataObj?.gifViewUrl?.match(
              /\/([^/]+\.(png|jpg|jpeg|gif|bmp))/,
            )?.[1] ||
            dataObj?.gifUrl ||
            '',
          type: 'image/*',
          url: dataObj?.gifViewUrl,
        }
      : null
    form.setFieldsValue({
      refCourseId: dataObj.refCourseId,
      refContentId: dataObj.refId,
      sequence: dataObj.sequence,
      name: dataObj.name,
      description: dataObj.description,
      descriptionI18n: dataObj.descriptionI18n,
      welcome: dataObj.welcome,
      welcomeI18n: dataObj.welcomeI18n,
      // image: '',
      sentences: dataObj.sentences.map((sentence) => {
        const sequence = sentence.sequence
        return {
          key: sequence,
          sequence,
          lessonRole: sentence.lessonRole as LESSON_SENTENCE_ROLE,
          text: sentence.text,
          i18n: sentence.i18n,
        }
      }),
      image: image ? [image] : null,
    })
    if (image) {
      setFileList([image])
    }
  }, [dataObj, form])

  useEffect(() => {
    if (!dataObj || !optionsVoiceType) {
      return
    }
    form.setFieldsValue({
      audioVoice: optionsVoiceType.find(
        ({ value }) => dataObj.audioVoice === value,
      )?.value,
    })
  }, [dataObj, form, optionsVoiceType])

  return (
    <>
      <div className={`px-6 py-5`}>
        <div className={`py-6 bg-white`}>
          <Form
            form={form}
            layout="horizontal"
            initialValues={{
              sentences: Array.from({ length: 2 }).map((_, index) =>
                createSentenceByIndex(index),
              ),
            }}
            labelCol={{ span: 6 }}
            wrapperCol={{ span: 12 }}
            disabled={isLoadingCreateLesson}
          >
            <Form.Item
              name="refCourseId"
              label="Thinkific Course ID"
              rules={[{ required: true, message: '${label} is required' }]}
            >
              {/* <Input placeholder="" autoComplete="off" type="number" readOnly /> */}
              <span className={`ant-form-text`}>{dataObj?.refCourseId}</span>
            </Form.Item>
            {LESSON_STATUS.PUBLISHED === dataObj?.status && (
              <Form.Item
                name="refContentId"
                label="Thinkific Lesson ID"
                rules={[{ required: true, message: '${label} is required' }]}
              >
                {/* <Input
                  placeholder=""
                  autoComplete="off"
                  type="number"
                  readOnly
                /> */}
                <span className={`ant-form-text`}>{dataObj?.refId}</span>
              </Form.Item>
            )}
            <Form.Item name="status" label="Status">
              <span className={`ant-form-text`}>
                {LESSON_STATUS.DRAFT === dataObj?.status ? (
                  <Badge status="default" text={dataObj.status} />
                ) : LESSON_STATUS.PUBLISHED === dataObj?.status ? (
                  <Badge status="success" text={dataObj.status} />
                ) : null}
              </span>
            </Form.Item>
            <Form.Item
              name="sequence"
              label="Lesson Sequence"
              rules={[
                { required: true, message: '${label} is required' },
                { type: 'integer' },
                // {
                //   max: 50,
                //   type: 'string',
                //   message: '${label} must be up to ${max} characters',
                // },
              ]}
            >
              <InputNumber
                // placeholder="Give the lesson a sequence"
                // maxLength={50}
                autoComplete="off"
              />
            </Form.Item>
            <Form.Item
              name="name"
              label="Lesson Name"
              rules={[
                { required: true, message: '${label} is required' },
                {
                  max: 120,
                  type: 'string',
                  message: '${label} must be up to ${max} characters',
                },
              ]}
            >
              <Input
                placeholder="Give the lesson a name"
                maxLength={120}
                autoComplete="off"
              />
            </Form.Item>
            {/* <Form.Item
              name="description"
              label="Descriptions"
              rules={[
                { required: true, message: '${label} is required' },
                {
                  max: 500,
                  type: 'string',
                  message: '${label} must be up to ${max} characters',
                },
              ]}
            >
              <Input.TextArea
                placeholder="Descriptions"
                maxLength={500}
                autoSize={true}
                autoComplete="off"
              />
            </Form.Item> */}
            <div>
              {sentenceI18nOptions.map((option) => {
                return (
                  <Form.Item
                    key={option.value}
                    name={
                      'en' === option.value
                        ? ['welcome']
                        : ['welcomeI18n', option.value]
                    }
                    label={`Welcome (${option.label})`}
                    rules={[
                      {
                        required: 'en' === option.value,
                        message: '${label} is required',
                      },
                      {
                        max: 500,
                        type: 'string',
                        message: '${label} must be up to ${max} characters',
                      },
                    ]}
                  >
                    <Input.TextArea
                      placeholder={`Welcome (${option.label})`}
                      maxLength={500}
                      autoSize={true}
                      autoComplete="off"
                    />
                  </Form.Item>
                )
              })}
            </div>
            <div>
              {sentenceI18nOptions.map((option) => {
                return (
                  <Form.Item
                    key={option.value}
                    name={
                      'en' === option.value
                        ? ['description']
                        : ['descriptionI18n', option.value]
                    }
                    label={`Descriptions (${option.label})`}
                    rules={[
                      {
                        required: 'en' === option.value,
                        message: '${label} is required',
                      },
                      {
                        max: 500,
                        type: 'string',
                        message: '${label} must be up to ${max} characters',
                      },
                    ]}
                  >
                    <Input.TextArea
                      placeholder={`Descriptions (${option.label})`}
                      maxLength={500}
                      autoSize={true}
                      autoComplete="off"
                    />
                  </Form.Item>
                )
              })}
            </div>
            <Form.Item
              name="image"
              label="Cover Image"
              valuePropName="fileList"
              getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
              required
              rules={[
                {
                  validator: (rule, value) => {
                    if (!value || 0 === value.length) {
                      return Promise.reject(new Error(`Please upload a file`))
                    }
                    if (value.length > 1) {
                      return Promise.reject(
                        new Error(`Only one file is allowed`),
                      )
                    }
                    const fileType = value[0]?.type
                    if (!fileType.startsWith('image/')) {
                      return Promise.reject(
                        new Error(`Only image files are allowed`),
                      )
                    }
                    return Promise.resolve()
                  },
                },
              ]}
            >
              <Upload
                accept="image/*"
                listType="picture-card"
                maxCount={1}
                fileList={fileList}
                beforeUpload={() => false}
                onChange={handleFormItemUploadImageChange}
                onPreview={handleFormItemUploadImagePreview}
              >
                {fileList.length > 0 ? null : (
                  <button
                    style={{ border: 0, background: 'none', cursor: 'pointer' }}
                    type="button"
                  >
                    <PlusOutlined />
                    <div style={{ marginTop: 8 }}>Upload</div>
                  </button>
                  // <Button
                  //   htmlType="button"
                  //   type="default"
                  //   icon={<UploadOutlined />}
                  // >
                  //   Click to Upload
                  // </Button>
                )}
              </Upload>
            </Form.Item>
            <Form.Item
              name="sentences"
              label="Exercise"
              wrapperCol={{ span: 16 }}
              required
              rules={[
                {
                  validator: (rule, value) => {
                    if (value.length < 2) {
                      return Promise.reject(
                        new Error('${label} must be at least 2 sentences'),
                      )
                    }
                    if (0 !== value.length % 2) {
                      return Promise.reject(
                        new Error(
                          '${label} must contain teacher and student one-to-one sentence pairs',
                        ),
                      )
                    }
                    return Promise.resolve()
                  },
                },
              ]}
            >
              <Form.List name="sentences">
                {(fields) => {
                  return (
                    <div className={`flex flex-col gap-4`}>
                      <Table<DataType>
                        rowKey="sequence"
                        columns={[
                          {
                            key: 'index',
                            title: '#',
                            render: (value, record, index) => {
                              return record.sequence
                            },
                          },
                          {
                            key: 'sentenceTeacher',
                            title: 'Teacher Sentence',
                            align: 'center',
                            render: (value, record, index) => {
                              // console.log(value, record, index)
                              if (
                                LESSON_SENTENCE_ROLE.TEACHER ===
                                record.lessonRole
                              ) {
                                return (
                                  <div>
                                    {/* <Form.Item
                                      className={`m-0`}
                                      name={[index, 'text']}
                                      rules={[
                                        {
                                          required: true,
                                          message:
                                            'Teacher Sentence is required',
                                        },
                                        {
                                          max: 500,
                                          type: 'string',
                                          message:
                                            'Teacher sentence must be up to ${max} characters',
                                        },
                                      ]}
                                    >
                                      <Input.TextArea
                                        placeholder="Teacher Sentence"
                                        maxLength={500}
                                        autoSize={true}
                                        autoComplete="off"
                                      />
                                    </Form.Item> */}
                                    {sentenceI18nOptions.map((option) => {
                                      return (
                                        <Form.Item
                                          key={option.value}
                                          name={
                                            'en' === option.value
                                              ? [index, 'text']
                                              : [index, 'i18n', option.value]
                                          }
                                          label={option.label}
                                          rules={[
                                            {
                                              required: 'en' === option.value,
                                              message:
                                                'Teacher Sentence is required',
                                            },
                                            {
                                              max: 500,
                                              type: 'string',
                                              message:
                                                'Teacher sentence must be up to ${max} characters',
                                            },
                                          ]}
                                        >
                                          <Input.TextArea
                                            placeholder={`Teacher Sentence (${option.label})`}
                                            maxLength={500}
                                            autoSize={true}
                                            autoComplete="off"
                                          />
                                        </Form.Item>
                                      )
                                    })}
                                  </div>
                                )
                              } else {
                                return (
                                  // <Form.Item
                                  //   className={`m-0`}
                                  //   validateStatus=""
                                  // >
                                  //   <Input disabled />
                                  // </Form.Item>
                                  `-`
                                )
                              }
                            },
                          },
                          {
                            key: 'sentenceStudent',
                            title: 'Student Sentence',
                            align: 'center',
                            render: (value, record, index) => {
                              if (
                                LESSON_SENTENCE_ROLE.STUDENT ===
                                record.lessonRole
                              ) {
                                return (
                                  <div>
                                    {/* <Form.Item
                                      className={`m-0`}
                                      name={[index, 'text']}
                                      rules={[
                                        {
                                          required: true,
                                          message:
                                            'Student sentence is required',
                                        },
                                        {
                                          max: 500,
                                          type: 'string',
                                          message:
                                            'Student sentence must be up to ${max} characters',
                                        },
                                      ]}
                                    >
                                      <Input.TextArea
                                        placeholder="Student Sentence"
                                        maxLength={500}
                                        autoSize={true}
                                        autoComplete="off"
                                      />
                                    </Form.Item> */}
                                    {sentenceI18nOptions.map((option) => {
                                      return (
                                        <Form.Item
                                          key={option.value}
                                          name={
                                            'en' === option.value
                                              ? [index, 'text']
                                              : [index, 'i18n', option.value]
                                          }
                                          label={option.label}
                                          rules={[
                                            {
                                              required: 'en' === option.value,
                                              message:
                                                'Student Sentence is required',
                                            },
                                            {
                                              max: 500,
                                              type: 'string',
                                              message:
                                                'Student sentence must be up to ${max} characters',
                                            },
                                          ]}
                                        >
                                          <Input.TextArea
                                            placeholder={`Student Sentence (${option.label})`}
                                            maxLength={500}
                                            autoSize={true}
                                            autoComplete="off"
                                          />
                                        </Form.Item>
                                      )
                                    })}
                                  </div>
                                )
                              } else {
                                return (
                                  // <Form.Item
                                  //   className={`m-0`}
                                  //   validateStatus=""
                                  // >
                                  //   <Input disabled />
                                  // </Form.Item>
                                  `-`
                                )
                              }
                            },
                          },
                          {
                            key: 'action',
                            title: 'Action',
                            render: (value, record, index) => {
                              return (
                                <Space
                                  size="small"
                                  split={
                                    <Divider
                                      className={`m-0`}
                                      type="vertical"
                                    />
                                  }
                                >
                                  <Button
                                    className={`p-0`}
                                    htmlType="button"
                                    type="link"
                                    disabled={
                                      index !==
                                        form.getFieldValue('sentences').length -
                                          1 || isLoadingCreateLesson
                                    }
                                    onClick={() =>
                                      handleSentencesDeleteItem(record)
                                    }
                                  >
                                    Delete
                                  </Button>
                                </Space>
                              )
                            },
                          },
                        ]}
                        dataSource={form.getFieldValue('sentences')}
                        pagination={false}
                      ></Table>
                      {/* <Button
                        htmlType="button"
                        type="default"
                        icon={<PlusOutlined />}
                        onClick={handleSentencesAdd}
                        disabled={
                          form.getFieldValue('sentences').length >=
                          editSentencesMax
                        }
                      >
                        Add sentence
                      </Button> */}
                      <Button
                        htmlType="button"
                        type="default"
                        block
                        icon={<PlusOutlined />}
                        onClick={handleSentencesAddPair}
                        disabled={
                          form.getFieldValue('sentences').length >=
                          editSentencesMax
                        }
                      >
                        Add sentence pair
                      </Button>
                    </div>
                  )
                }}
              </Form.List>
            </Form.Item>
            <Form.Item
              name="audioVoice"
              label="Teacher Voice"
              rules={[
                {
                  required: true,
                  message: '${label} is required',
                },
              ]}
            >
              <Select
                options={optionsVoiceType}
                loading={isLoadingGetListVoiceType}
              ></Select>
            </Form.Item>
            <Form.Item wrapperCol={{ span: 8, offset: 8 }}>
              <div className={`flex items-center gap-2`}>
                <Button htmlType="button" type="default" onClick={handleCancel}>
                  Cancel
                </Button>
                {LESSON_STATUS.PUBLISHED !== dataObj?.status && (
                  <Button
                    htmlType="button"
                    type="default"
                    onClick={handleSaveDraft}
                  >
                    Save Draft
                  </Button>
                )}
                <Button
                  htmlType="button"
                  type="primary"
                  loading={isLoadingCreateLesson}
                  onClick={handlePublish}
                >
                  Publish
                </Button>
              </div>
            </Form.Item>
          </Form>
          {previewImage && (
            <Image
              wrapperStyle={{ display: 'none' }}
              preview={{
                visible: previewOpen,
                onVisibleChange: (visible) => setPreviewOpen(visible),
                afterOpenChange: (visible) => !visible && setPreviewImage(''),
              }}
              src={previewImage}
              alt=""
            />
          )}
        </div>
      </div>
      <PublishDialog
        onAfterComplete={handlePublishAfterComplete}
        onAfterCancel={handlePublishAfterCancel}
      />
    </>
  )
}

LessonEdit.getLayout = (page: ReactElement) => {
  return (
    <AdminLayout>
      <Head>
        <title>
          {APP_TITLE} - {PAGE_TITLE}
        </title>
      </Head>
      <div className={`flex flex-col h-full`}>
        <GeneralPageHeader />
        <div className={`flex-1 h-0 overflow-auto`}>{page}</div>
      </div>
    </AdminLayout>
  )
}

export default LessonEdit
