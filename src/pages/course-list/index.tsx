import React, { useEffect, useMemo } from 'react';
import I18nConfig from '~/../next-i18next.config';
import { useTranslation } from 'next-i18next';
import { NextPageWithLayout } from '~/pages/_app';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { GetStaticProps, GetStaticPropsContext } from 'next';
import NextNProgress from 'nextjs-progressbar';
import { useRouter } from 'next/router';
import { SEO } from '~/components/Layout/SEO';
import CourseTableSection from '~/pageComponents/course/CourseTableSection';
import colors from '~/styles/theme/color.module.scss';
import styles from '~/pageComponents/course/Course.module.scss';
import CourseDetailSection from '~/pageComponents/course/CourseDetailSection';
type CourseListPageProps = {};

const CourseListPage: NextPageWithLayout<CourseListPageProps> = () => {
  const { t } = useTranslation();
  const router = useRouter();

  const courseId = useMemo(
    () =>
      router.query?.courseId != null ? (router.query.courseId as string) : null,
    [router.query.courseId],
  );

  return (
    <>
      <NextNProgress
        color={colors.primary}
        showOnShallow={false}
        options={{ showSpinner: false }}
      />
      <div className={styles.pageContainer}>
        <SEO pageName={t('common:nav.course')} />
        {/* {courseId != null ? <CourseDetailSection /> : <CourseTableSection />} */}
      </div>
    </>
  );
};

export const getStaticProps: GetStaticProps<CourseListPageProps> = async (
  context: GetStaticPropsContext,
) => {
  return {
    props: {
      ...(await serverSideTranslations(
        context.locale ?? I18nConfig.i18n.defaultLocale,
        ['common', 'course'],
      )),
    },
  };
};

export default CourseListPage;
