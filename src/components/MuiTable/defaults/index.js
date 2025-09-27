import components from './props.components';
import icons from './props.icons';
import localization from './props.localization';
import options from './props.options';

import { TablePagination } from '@mui/material';

import Container from '../components/Container';
import MTableAction from '../components/MTableAction';
import MTableActions from '../components/MTableActions';
import MTableBodyRow from '../components/MTableBodyRow';
import MTableCell from '../components/MTableCell';
import MTableEditCell from '../components/MTableEditCell';
import MTableEditField from '../components/MTableEditField';
import MTableEditRow from '../components/MTableEditRow';
import MTableFilterRow from '../components/MTableFilterRow';
import MTableGroupRow from '../components/MTableGroupRow';
import MTableGroupbar from '../components/MTableGroupbar';
import MTableHeader from '../components/MTableHeader';
import MTableSummaryRow from '../components/MTableSummaryRow';
import MTableToolbar from '../components/MTableToolbar';
import OverlayError from '../components/Overlay/OverlayError';
import OverlayLoading from '../components/Overlay/OverlayLoading';
import MTableBody from '../components/m-table-body';

export const defaultProps = {
  actions: [],
  classes: {},
  columns: [],
  components: {
    Action: MTableAction,
    Actions: MTableActions,
    Body: MTableBody,
    Cell: MTableCell,
    Container: Container,
    EditCell: MTableEditCell,
    EditField: MTableEditField,
    EditRow: MTableEditRow,
    FilterRow: MTableFilterRow,
    Groupbar: MTableGroupbar,
    GroupRow: MTableGroupRow,
    Header: MTableHeader,
    OverlayLoading: OverlayLoading,
    OverlayError: OverlayError,
    Pagination: TablePagination,
    Row: MTableBodyRow,
    SummaryRow: MTableSummaryRow,
    Toolbar: MTableToolbar,
  },
  data: [],
  icons: icons,
  isLoading: false,
  title: 'Table Title',
  options: options,
  localization: localization,
  style: {},
};
