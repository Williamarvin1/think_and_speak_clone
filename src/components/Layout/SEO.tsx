import Head from 'next/head';
import { FC } from 'react';
import { useTranslation } from 'next-i18next';

interface SEOProps {
  pageName: string;
}

export const SEO: FC<SEOProps> = ({ pageName }) => {
  const { t } = useTranslation();
  return (
    <Head>
      <title>{t('title_{{pageName}}', { pageName })}</title>
    </Head>
  );
};
