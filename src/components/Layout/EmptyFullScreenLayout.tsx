import { useTranslation } from 'next-i18next';
import React, { FC } from 'react';
import styles from './Layout.module.scss';
import RightClaim from './RightClaim';

interface EmptyFullScreenLayoutProps {
  children: React.ReactNode;
}

const EmptyFullScreenLayout: FC<EmptyFullScreenLayoutProps> = ({
  children,
}) => {
  const { t } = useTranslation();
  return (
    <div className={styles.container}>
      <div className={styles.dark_content}>
        <div className={styles.fullPageContent}>
          <div className={styles.pageContentChildren}>{children}</div>
          <RightClaim />
        </div>
      </div>
    </div>
  );
};

export default EmptyFullScreenLayout;
