import React, { useEffect, useMemo } from 'react';
import I18nConfig from '~/../next-i18next.config';
import { useTranslation } from 'next-i18next';
import { NextPageWithLayout } from '~/pages/_app';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import {
  GetStaticPaths,
  GetStaticPathsContext,
  GetStaticProps,
  GetStaticPropsContext,
} from 'next';
import PageContainer from '~/components/PageLayout/PageContainer';
import { SEO } from '~/components/Layout/SEO';
import { lessonList } from '~/constant/lessonList';
import LessonAssignment from '~/pageComponents/lesson/LessonAssignment';
import { useCallAllGetTextToSpeech } from '~/api/call/seechange/cognitiveSearch';
import LoadingOverlay from '~/components/Loading/LoadingOverlay';
import { LessonAssignmentContextProvider } from '~/context/lesson/LessonAssignmentContext';
import { useRouter } from 'next/router';

type LessonProps = { id: string };

const Lesson: NextPageWithLayout<LessonProps> = ({ id }) => {
  const { t } = useTranslation();
  const router = useRouter();

  const firstName = useMemo(
    () =>
      router.query?.firstName != null
        ? (router.query.firstName as string)
        : null,
    [router.query.firstName],
  );
  const userEmail = useMemo(
    () => (router.query?.email != null ? (router.query.email as string) : null),
    [router.query.email],
  );
  //todo: lesson list page
  const jobId: string = '66212c72-53da-4b28-a732-062251e41949';

  const selectedLesson = useMemo(() => lessonList?.[jobId], []);

  const {
    callGetAllTextToSpeech,
    isLoading: getAllTextToSpeechLoading,
    data: allTextToSpeech,
  } = useCallAllGetTextToSpeech();

  const isLoading = useMemo(
    () => getAllTextToSpeechLoading,
    [getAllTextToSpeechLoading],
  );

  useEffect(() => {
    if (jobId == null) return;
    callGetAllTextToSpeech({ id: jobId });
  }, [callGetAllTextToSpeech]);

  useEffect(() => {
    console.log('🚀 ~ useEffect ~ id:', id);
    console.log('🚀 ~ useEffect ~ userEmail:', userEmail);
    console.log('🚀 ~ useEffect ~ firstName:', firstName);
  }, [firstName, id, userEmail]);

  return (
    <LessonAssignmentContextProvider>
      <PageContainer>
        <SEO pageName={t('common:nav.lesson')} />
        <LoadingOverlay isLoading={isLoading} />
        <LessonAssignment
          title={selectedLesson?.title}
          assignment={selectedLesson?.assignment}
          audioList={allTextToSpeech}
        />
      </PageContainer>
    </LessonAssignmentContextProvider>
  );
};

export const getStaticPaths: GetStaticPaths = async (
  context: GetStaticPathsContext,
) => {
  return {
    paths: [{ params: { id: '00000000-0000-0000-0000-000000000000' } }],
    fallback: true,
  };
};

export const getStaticProps: GetStaticProps<LessonProps> = async (
  context: GetStaticPropsContext,
) => {
  return {
    props: {
      id: (context.params as any)?.id,
      ...(await serverSideTranslations(
        context.locale ?? I18nConfig.i18n.defaultLocale,
        ['common', 'lesson'],
      )),
    },
  };
};

export default Lesson;
