import React from 'react';
import { useTranslation } from 'next-i18next';
import { FC } from 'react';
import styles from './Layout.module.scss';
import getConfig from 'next/config';

const { publicRuntimeConfig } = getConfig();

interface RightClaimProps {}

const RightClaim: FC<RightClaimProps> = () => {
  const { t } = useTranslation();
  return (
    <h2 className={styles.rightClaim}>
      {t('common:rightClaim_{{version}}', {
        version: publicRuntimeConfig?.version,
      })}
    </h2>
  );
};

export default RightClaim;
