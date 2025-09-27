import React, { useEffect, useMemo } from 'react';
import I18nConfig from '~/../next-i18next.config';
import { useTranslation } from 'next-i18next';
import { NextPageWithLayout } from '~/pages/_app';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { GetStaticProps, GetStaticPropsContext } from 'next';
import ErrorPage from 'next/error';

type LessonProps = {};

const Lesson: NextPageWithLayout<LessonProps> = () => {
  const { t } = useTranslation();

  return <ErrorPage statusCode={404}></ErrorPage>;
};

export const getStaticProps: GetStaticProps<LessonProps> = async (
  context: GetStaticPropsContext,
) => {
  return {
    props: {
      ...(await serverSideTranslations(
        context.locale ?? I18nConfig.i18n.defaultLocale,
        ['common', 'lesson'],
      )),
    },
  };
};

export default Lesson;
