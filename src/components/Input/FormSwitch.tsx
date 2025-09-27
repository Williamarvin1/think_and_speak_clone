import { ReactNode, memo } from 'react';
import { InputLayout, InputLayoutProps } from './InputLayout';
import { Controller, ControllerProps } from 'react-hook-form';
import { Switch } from '@mui/material';
import { SwitchProps } from '@material-ui/core/Switch/Switch';
import { styled } from '@mui/material/styles';
import colors from '~/styles/updated-theme/color.module.scss';

type ControlledSwitchProps = Omit<ControllerProps<any>, 'render'> & SwitchProps;

type Props = Omit<InputLayoutProps, 'children'> &
  Omit<ControllerProps<any>, 'render'> & {
    disabled?: boolean;
  };

type CustomSwitchProps = SwitchProps & {
  activeColor?: string;
};

export const CustomSwitch = styled((props: CustomSwitchProps) => (
  <Switch focusVisibleClassName=".Mui-focusVisible" disableRipple {...props} />
))(({ theme, activeColor }) => ({
  width: 35,
  height: 20,
  padding: 0,
  '& .MuiSwitch-switchBase': {
    padding: 1,
    margin: 2,
    transitionDuration: '300ms',
    color: '#000000',
    '&.Mui-checked': {
      transform: 'translate(15px, -0.2px)',
      color: activeColor ?? colors.secondary,
      '& + .MuiSwitch-track': {
        border: '2px solid #000000',
        backgroundColor: 'white',
        opacity: 1,
      },
      '&.Mui-disabled + .MuiSwitch-track': {
        opacity: 0.5,
      },
    },
    '&.Mui-focusVisible .MuiSwitch-thumb': {
      color: '#33cf4d',
      border: '6px solid #fff',
    },
    '&.Mui-disabled .MuiSwitch-thumb': {
      color: '#F3A71E',
    },
    '&.Mui-disabled + .MuiSwitch-track': {
      opacity: theme.palette.mode === 'light' ? 0.7 : 0.3,
    },
  },
  '& .MuiSwitch-thumb': {
    boxSizing: 'border-box',
    width: 14,
    height: 14,
  },
  '& .MuiSwitch-track': {
    border: '2px solid #000000',
    borderRadius: 26 / 2,
    backgroundColor: 'white',
    opacity: 1,
  },
}));

export const ControlledSwitch = memo<ControlledSwitchProps>(
  ({ disabled, ...controlledProps }) => {
    return (
      <Controller
        {...controlledProps}
        render={({ field: { onChange, value } }) => (
          /*  <Switch checked={!!value} onChange={onChange} disabled={disabled} /> */
          <CustomSwitch
            checked={!!value}
            onChange={onChange}
            disabled={disabled}
          />
        )}
      />
    );
  },
);

export const FormSwitch = memo<Props>(
  ({
    vertical,
    label,
    asterisk,
    description,
    error,
    disabled,
    labelStyle,
    ...controlledProps
  }) => {
    return (
      <InputLayout
        vertical={vertical}
        label={label}
        asterisk={asterisk}
        description={description}
        error={error}
        noVerticalOnMobile
        isSwitch
        labelStyle={labelStyle}
      >
        <ControlledSwitch {...controlledProps} disabled={disabled} />
      </InputLayout>
    );
  },
);
