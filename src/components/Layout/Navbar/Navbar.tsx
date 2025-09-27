import { FC, ReactNode, memo, useState } from 'react';
import Drawer from 'antd/lib/drawer';
import Button from 'antd/lib/button';
import Space from 'antd/lib/space';
import styles from './Navbar.module.scss';
import LangNav from './LangNav';
import styled from 'styled-components';
import { useRouter } from 'next/router';
import getConfig from 'next/config';
import { useTranslation } from 'react-i18next';
import NextImage from 'next/image';
import { assetFile } from '~/constant/assets';

const Row = styled.div`
  display: flex;
  align-items: center;
`;

interface NavBarProps {
  menu: ReactNode;
  showMenuBtnAlways?: boolean;
}

const { publicRuntimeConfig } = getConfig();

const NavBar: FC<NavBarProps> = memo(({ menu, showMenuBtnAlways }) => {
  const router = useRouter();
  const { t } = useTranslation();

  const [visible, setVisible] = useState(false);

  return (
    <nav className={styles.dnavbar}>
      <div className={styles.logoContainer}>
        <NextImage
          src={assetFile.IMAGE_CHUNWO_LOGO_png}
          alt="chunwo-logo"
          layout="fill"
        />
      </div>
      <Row></Row>
      <Space>
        <LangNav />
      </Space>
    </nav>
  );
});

export default NavBar;
