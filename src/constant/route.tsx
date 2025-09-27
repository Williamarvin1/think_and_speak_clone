import AppsOutlined from '@material-ui/icons/AppsOutlined';
import GavelIcon from '@mui/icons-material/Gavel';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
export interface Route {
  tKey: string;
  roleKey?: string;
  path: string;
  icon?: string | React.ReactNode;
}

export interface RouteGroup {
  tKey: string;
  roleKey?: string;
  icon?: string | React.ReactNode;
  routes: (Route | RouteGroup)[];
}

export type NavBarItem = RouteGroup | Route;

export const NAVBAR_BUTTONS: NavBarItem[] = [
  {
    tKey: 'nav.course',
    icon: <GavelIcon />,
    path: '/course',
  },
  {
    tKey: 'nav.courseEnrollment',
    icon: <AccountBalanceIcon />,
    path: '/courseEnrollment',
  },
];
