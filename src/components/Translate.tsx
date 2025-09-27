import { useTranslation } from 'next-i18next';
import { FC } from 'react';

interface TranslateProps {
  tKey: string;
}

const Translate: FC<TranslateProps> = ({ tKey }) => {
  const { t } = useTranslation();
  return <>{t(tKey)}</>;
};

export default Translate;
