import React, { useCallback, useEffect } from 'react';
import { useTranslation } from 'next-i18next';
import { NextPageWithLayout } from '~/pages/_app';
import PageTitle from '~/components/PageLayout/PageTitle';
import InputSectionSeparator from '~/components/Input/InputSectionSeparator';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/router';
import InputSection from '~/components/Input/InputSection';
import { TextInput } from '~/components/Input/TextInput';
import { useForm } from 'react-hook-form';
import {
  CourseDetailInputField,
  CourseDetailInputForm,
  courseDetailInputFields,
  CourseDetailInputFormResolver,
} from '~/constant/course';
import styles from './CourseDetailSection.module.scss';
import CourseChaptersTable from './CourseChaptersTable';
import { useCallGetCourseDetail } from '~/api/call/seechange/callCourseApi';
type CourseDetailSectionProps = {};

const CourseDetailSection: NextPageWithLayout<
  CourseDetailSectionProps
> = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const { callGetCourseDetail, data, total } = useCallGetCourseDetail();

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: { ...data } as CourseDetailInputForm,
    resolver: yupResolver(CourseDetailInputFormResolver),
  });

  const updateData = useCallback(async () => {
    await callGetCourseDetail({});
  }, [callGetCourseDetail]);

  useEffect(() => {
    updateData();
  }, [updateData]);

  useEffect(() => {
    reset({
      ...data,
    });
  }, [data, reset]);

  return (
    <>
      <PageTitle title={t('course:course')} />
      <div className={styles.inputSection}>
        <InputSection>
          <TextInput
            vertical
            label={t('course:code')}
            disabled
            asterisk={true}
            {...register(
              `${courseDetailInputFields[0].field as CourseDetailInputField}`,
            )}
          />
          <TextInput
            vertical
            label={t('course:name')}
            {...register(
              `${courseDetailInputFields[1].field as CourseDetailInputField}`,
            )}
          />
          <TextInput
            vertical
            label={t('course:sum')}
            {...register(
              `${courseDetailInputFields[2].field as CourseDetailInputField}`,
            )}
          />
        </InputSection>
      </div>
      <div className={styles.tableSection}>
        <PageTitle title={t('course:chapter')} />
        <InputSectionSeparator />
        <CourseChaptersTable />
      </div>
    </>
  );
};

export default CourseDetailSection;
