import {
  MaterialTableProps,
  Options,
  MTablePagination,
} from '@material-table/core';
import TablePagination, {
  TablePaginationProps,
} from '@material-ui/core/TablePagination';
import classNames from 'classnames';
import { useTranslation } from 'next-i18next';
import React, { FC } from 'react';
import colors from '~/styles/theme/color.module.scss';
import styles from './AppTable.module.scss';
import { toNumber } from '~/utils/numberUtils';
import MaterialTable from '~/components/MuiTable/index';
interface AppTableProps extends MaterialTableProps<any> {
  tableRef: React.RefObject<any>;
}

export const DEFAULT_PAGE_SIZE = 10;

interface Container {
  style?: React.CSSProperties;
  className?: string;
  children?: React.ReactNode;
}

export const TableContainer: React.FC<Container> = ({
  style,
  className,
  children,
}) => {
  return (
    <div className={classNames(styles.tableContainer, className)} style={style}>
      {children}
    </div>
  );
};

export const TableToolbar: React.FC<Container> = ({
  style,
  className,
  children,
}) => {
  return (
    <div className={classNames(styles.toolbar, className)} style={style}>
      {children}
    </div>
  );
};

export const TableToolbarLeft: React.FC<Container> = ({
  style,
  className,
  children,
}) => {
  return (
    <div className={classNames(styles.toolbarLeft, className)} style={style}>
      {children}
    </div>
  );
};

export const TableToolbarRight: React.FC<Container> = ({
  style,
  className,
  children,
}) => {
  return (
    <div className={classNames(styles.toolbarRight, className)} style={style}>
      {children}
    </div>
  );
};

const AppTable: FC<AppTableProps> = (props) => {
  const { t } = useTranslation();

  const defaultOptions: Options<any> = {
    maxColumnSort: 1,
    showTitle: false,
    search: false,
    headerStyle: {
      wordBreak: 'break-word',
      backgroundColor: colors.tableHeaderBg,
      fontWeight: 'bold',
      color: colors.tableHeaderText,
      fontSize: 16,
    },
    rowStyle: {
      wordBreak: 'break-all',
      color: colors.tableText,
      fontSize: 14,
    },
    toolbar: false,
    pageSize: DEFAULT_PAGE_SIZE,
  };

  return (
    <div className={styles.innerTableWrapper}>
      <MaterialTable
        {...props}
        localization={{
          body: {
            emptyDataSourceMessage: t('table.emptyDataSourceMessage'),
            ...(props.localization?.body || {}),
          },
          pagination: {
            firstTooltip: t('table.firstTooltip') as string,
            firstAriaLabel: t('table.firstAriaLabel') as string,
            previousTooltip: t('table.previousTooltip') as string,
            previousAriaLabel: t('table.previousAriaLabel') as string,
            nextTooltip: t('table.nextTooltip') as string,
            nextAriaLabel: t('table.nextAriaLabel') as string,
            labelRowsPerPage: t('table.labelRowsPerPage') as string,
            lastTooltip: t('table.lastTooltip') as string,
            lastAriaLabel: t('table.lastAriaLabel') as string,
            labelRows: t('table.labelRows') as string,
          },
          ...(props.localization || {}),
        }}
        components={{
          Pagination: (paginationProps: TablePaginationProps) => {
            return (
              <TablePagination
                {...paginationProps}
                page={toNumber(props.page)}
                count={props.totalCount || paginationProps.count}
                labelDisplayedRows={({ from, to, count }) =>
                  `${from}-${to} ${t('table.labelDisplayedRows')} ${count}`
                }
              />
            );
          },
          ...(props.components || {}),
        }}
        options={{
          ...defaultOptions,
          ...(props.options || {}),
        }}
      />
    </div>
  );
};

export default AppTable;
