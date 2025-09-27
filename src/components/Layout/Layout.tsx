import { useTranslation } from 'next-i18next';
import React, { FC } from 'react';
import styles from './Layout.module.scss';
import NavBar from './Navbar/Navbar';
import SideBar from './Sidebar';

import RouteMenu from './RouteMenu';
import RightClaim from './RightClaim';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: FC<LayoutProps> = ({ children }) => {
  const { t } = useTranslation();

  return (
    <div className={styles.container}>
      <NavBar menu={<RouteMenu />} />
      <div className={styles.dark_content}>
        <SideBar menu={<RouteMenu />} />
        <div className={styles.pageContent}>
          <div className={styles.pageContentChildren}>{children}</div>
          <RightClaim />
        </div>
      </div>
    </div>
  );
};

export default Layout;
