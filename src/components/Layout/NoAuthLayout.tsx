import React from 'react';
import { useTranslation } from 'next-i18next';
import { FC } from 'react';
import styles from './NoAuthLayout.module.scss';
import Image from 'next/image';
import LangNav from './Navbar/LangNav';

interface NoAuthLayoutProps {
  children: React.ReactNode;
}

const NoAuthLayout: FC<NoAuthLayoutProps> = ({ children }) => {
  const { t } = useTranslation();

  return (
    <div className={styles.root}>
      <div className={styles.navbar}>
        <div></div>
        <Image src={'/assets/hypath_logo.png'} width={81} height={40} alt="" />
        <div className={styles.navbarRight}>
          <LangNav />
        </div>
      </div>
      <div className={styles.content}>{children}</div>
    </div>
  );
};

export default NoAuthLayout;
