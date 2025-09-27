import React from 'react';
import { useTranslation } from 'next-i18next';
import { FC } from 'react';
import styles from './Layout.module.scss';
import NavBar from './Navbar/Navbar';
import SideBar from './Sidebar';

import RouteMenu from './RouteMenu';
import RightClaim from './RightClaim';

interface FullScreenLayoutProps {
  children: React.ReactNode;
}

const FullScreenLayout: FC<FullScreenLayoutProps> = ({ children }) => {
  const { t } = useTranslation();
  return (
    <div className={styles.container}>
      <div className={styles.dark_content}>
        <NavBar menu={<RouteMenu />} showMenuBtnAlways />
        <div className={styles.fullPageContent}>
          <div className={styles.pageContentChildren}>{children}</div>
          <RightClaim />
        </div>
      </div>
    </div>
  );
};

export default FullScreenLayout;
