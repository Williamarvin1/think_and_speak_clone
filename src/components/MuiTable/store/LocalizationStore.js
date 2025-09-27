import create from 'zustand';
import createContext from 'zustand/context';
import React from 'react';
import deepEql from 'deep-eql';
import defaultLocalization from '../defaults/props.localization';
import defaultOptions from '../defaults/props.options';
import defaultIcons from '../defaults/props.icons';
import defaultComponents from '../defaults/props.components';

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

const merge = require('deepmerge');

const { Provider, useStore } = createContext();

const createStore = (props) =>
  create((set) => ({
    // Localization
    localization: merge(defaultLocalization, props.localization ?? {}),
    mergeLocalization: (nextLocalization) => {
      set(({ localization }) => {
        const mergedLocalization = merge(localization, nextLocalization ?? {});
        mergedLocalization.body.editRow.dateTimePickerLocalization =
          mergedLocalization.dateTimePickerLocalization;
        mergedLocalization.body.filterRow.dateTimePickerLocalization =
          mergedLocalization.dateTimePickerLocalization;
        if (!deepEql(mergedLocalization, nextLocalization)) {
          return { localization: mergedLocalization };
        } else {
          return { localization };
        }
      });
    },
    // Options
    options: { ...defaultOptions, ...props.options },
    mergeOptions: (nextOptions) => {
      set(() => {
        const mergedOptions = { ...defaultOptions, ...nextOptions };
        if (!deepEql(mergedOptions, nextOptions)) {
          return { options: mergedOptions };
        } else {
          return { options: defaultOptions };
        }
      });
    },
    //  Icons
    icons: defaultIcons,
    mergeIcons: (nextIcons) => {
      set({
        icons: {
          ...defaultIcons,
          ...nextIcons,
        },
      });
    },
    // Components
    components: defaultComponents,
    // components:  {
    //   Action: MTableAction,
    //   Actions: MTableActions,
    //   Body: MTableBody,
    //   Cell: MTableCell,
    //   Container: Container,
    //   EditCell: MTableEditCell,
    //   EditField: MTableEditField,
    //   EditRow: MTableEditRow,
    //   FilterRow: MTableFilterRow,
    //   Groupbar: MTableGroupbar,
    //   GroupRow: MTableGroupRow,
    //   Header: MTableHeader,
    //   OverlayLoading: OverlayLoading,
    //   OverlayError: OverlayError,
    //   Pagination: TablePagination,
    //   Row: MTableBodyRow,
    //   SummaryRow: MTableSummaryRow,
    //   Toolbar: MTableToolbar,
    // },
    mergeComponents: (nextComponents) => {
      set(({ components }) => ({
        components: {
          ...components,
          ...nextComponents,
        },
      }));
    },
  }));

const useLocalizationStore = () => {
  const localization = useStore((state) => state.localization);
  return localization;
};

const useOptionStore = () => {
  const options = useStore((state) => state.options);
  return options;
};
const useIconStore = () => {
  const icons = useStore((state) => state.icons);
  return icons;
};

function useMergeProps(props) {
  const {
    mergeLocalization,
    mergeOptions,
    mergeIcons,
    mergeComponents,
    localization,
    options,
    icons,
    components,
  } = useStore();
  React.useEffect(() => {
    if (props.localization) {
      mergeLocalization(props.localization);
    }
  }, [props.localization]);

  React.useEffect(() => {
    if (props.options) {
      mergeOptions(props.options);
    }
  }, [props.options]);
  React.useEffect(() => {
    if (props.icons) {
      mergeIcons(props.icons);
    }
  }, [props.icons]);
  React.useEffect(() => {
    if (props.components) {
      mergeComponents(props.components);
    }
  }, [props.components]);

  return {
    localization,
    options,
    icons,
    components,
  };
}

function withContext(WrappedComponent) {
  return function Wrapped(props) {
    return (
      <Provider createStore={() => createStore(props)}>
        <WrappedComponent {...props} />
      </Provider>
    );
  };
}

export {
  useLocalizationStore,
  useOptionStore,
  useMergeProps,
  withContext,
  useIconStore,
};
