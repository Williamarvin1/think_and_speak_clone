import React, { FC, memo } from 'react';
import Layout from 'antd/lib/layout';
import styles from './Sidebar.module.scss';
import ConfigProvider from 'antd/lib/config-provider';

interface NavBarProps {
  menu: React.ReactNode;
}

const SideBar: FC<NavBarProps> = memo(({ menu }) => {
  return (
    <div className={styles.sidebarContainer}>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: '#fa8c16',
            colorText: '#030303',
          },
        }}
      >
        <Layout.Sider
          style={{ accentColor: 'red' }}
          className={styles.sidebar}
          breakpoint={'lg'}
          theme="light"
          collapsedWidth={0}
          trigger={null}
          width={250}
        >
          {menu}
        </Layout.Sider>
      </ConfigProvider>
    </div>
  );
});

export default SideBar;
