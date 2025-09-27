import { useTranslation } from 'next-i18next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { FC, useMemo } from 'react';
import {
  NAVBAR_BUTTONS,
  NavBarItem,
  Route,
  RouteGroup,
} from '~/constant/route';

import Menu, { MenuProps } from 'antd/lib/menu';

type MenuItem = Required<MenuProps>['items'][number];

function getItem(
  label: React.ReactNode,
  key: React.Key,
  icon?: React.ReactNode,
  children?: MenuItem[],
): MenuItem {
  return {
    label,
    key,
    icon,
    children,
  } as MenuItem;
}

interface RouteMenuProps {}

const RouteMenu: FC<RouteMenuProps> = () => {
  const { t } = useTranslation();

  const router = useRouter();

  const routerRootPath = router.pathname;

  const navBarButtons = useMemo(() => {
    // assume selected /user, pathname will be user
    // also subpath under /user should be counted as selecting user
    // so the selected key should match /

    var navBarButtons: MenuItem[] = [];

    const getItemRecursive: any = (btn: NavBarItem) => {
      if ((btn as RouteGroup).routes) {
        const btnGroup = btn as RouteGroup;
        if (!btnGroup.roleKey) {
          const innerRoutes = btnGroup.routes
            .filter((route) => !route.roleKey)
            .map((route: NavBarItem) => {
              return getItemRecursive(route);
            })
            .filter((route) => route);
          if (innerRoutes.length === 0) return undefined;
          return getItem(
            t(btnGroup.tKey),
            btnGroup.tKey,
            btnGroup.icon,
            innerRoutes,
          );
        }
      }
      const route = btn as Route;
      if (!route.roleKey) {
        return getItem(
          <Link href={route.path} legacyBehavior>
            <a>{t(route.tKey)}</a>
          </Link>,
          route.path,
          route.icon,
        );
      }
    };

    navBarButtons = NAVBAR_BUTTONS.map(getItemRecursive).filter(
      (btn) => btn !== undefined,
    ) as MenuItem[];
    return navBarButtons;
  }, [t]);

  return (
    <Menu
      mode="inline"
      theme="light"
      selectedKeys={[routerRootPath]}
      defaultOpenKeys={[
        'nav.main',
        'nav.dwss',
        'nav.requestForInspection',
        'nav.settings',
        'nav.maintenance',
      ]}
      items={navBarButtons}
    />
  );
};

export default RouteMenu;
