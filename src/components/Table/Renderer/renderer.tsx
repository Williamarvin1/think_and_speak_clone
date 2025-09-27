import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import RightOutlined from '@ant-design/icons/RightOutlined';
import { Column } from '@material-table/core';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Translate from '~/components/Translate';
import { toDateFormat, toDateTimeSecondFormat } from '~/utils/dateUtils';

interface BasicParam<T extends object> extends Column<T> {
  field: string;
}

export function dateRenderer<T extends object>(
  param: BasicParam<T>,
): Column<T> {
  return {
    ...param,
    render: (data) => {
      return toDateFormat(
        (data as unknown as { [key: string]: any })[param.field],
      );
    },
  };
}

export function dateTimeSecondRenderer<T extends object>(
  param: BasicParam<T>,
): Column<T> {
  return {
    ...param,
    render: (data) => {
      return toDateTimeSecondFormat(
        (data as unknown as { [key: string]: any })[param.field],
      );
    },
  };
}

interface IconRenderer<T extends object> extends Column<T> {
  icon: 'detail' | 'edit' | 'view' | 'delete';
  handleClick: (data: T) => void;
  tooltip?: string;
  displayConditional?: (data: T) => boolean;
}

export function iconRenderer<T extends object>(
  param: IconRenderer<T>,
): Column<T> {
  const {
    icon,
    handleClick,
    tooltip = '',
    displayConditional = () => true,
    ...basicParam
  } = param;
  return {
    width: 80,
    minWidth: 80,
    sorting: false,
    ...basicParam,
    render: (data) => {
      if (!displayConditional(data)) return null;

      const ICON_SIZE = 32;
      let Icon = <></>;
      switch (icon) {
        case 'detail':
          Icon = <RightOutlined size={ICON_SIZE} />;
          break;
        case 'edit':
          Icon = <EditOutlined size={ICON_SIZE} />;
          break;
        case 'view':
          Icon = <EyeOutlined size={ICON_SIZE} />;
          break;
        case 'delete':
          Icon = <DeleteOutlined size={ICON_SIZE} />;
      }

      let tooltipTitle: React.ReactNode = tooltip;
      if (!tooltip) {
        switch (icon) {
          case 'detail':
            tooltipTitle = <Translate tKey={'renderer.detail'} />;
            break;
          case 'edit':
            tooltipTitle = <Translate tKey={'renderer.edit'} />;
            break;
          case 'view':
            tooltipTitle = <Translate tKey={'renderer.view'} />;
            break;
          case 'delete':
            tooltipTitle = <Translate tKey={'renderer.delete'} />;
        }
      }

      return (
        <Tooltip title={tooltipTitle}>
          <IconButton
            onClick={() => handleClick(data)}
            size="small"
            sx={{ ml: 2 }}
          >
            {Icon}
          </IconButton>
        </Tooltip>
      );
    },
  };
}
