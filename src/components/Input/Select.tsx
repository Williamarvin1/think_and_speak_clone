import classNames from 'classnames';
import React, { ComponentProps } from 'react';
import { InputLayout, InputLayoutProps } from './InputLayout';
import styles from './Select.module.scss';
import { Controller, ControllerProps } from 'react-hook-form';
import ReactSelect from 'react-select';
import Translate from '../Translate';
import colors from '~/styles/updated-theme/color.module.scss';

const MAX_MENU_HEIGHT = 200;

export type SelectOption = {
  label: string;
  value: string | number;
};

type ReactSelectProps = {
  placeholder?: string;
  disabled?: boolean;
  options: SelectOption[];
  isClearable?: boolean;
  customOnChange?: (
    val: SelectOption,
    onChange: (...event: any[]) => void,
  ) => void;
};

type SelectProps = Omit<InputLayoutProps, 'children'> &
  ReactSelectProps &
  Omit<ControllerProps<any>, 'render'>;

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      vertical,
      label,
      labelClassName,
      asterisk,
      description,
      error,
      placeholder,
      options,
      disabled,
      isClearable,
      customOnChange,
      ...controlledProps
    },
    ref,
  ) => {
    console.log('options', options);
    return (
      <InputLayout
        vertical={vertical}
        label={label}
        labelClassName={labelClassName}
        asterisk={asterisk}
        description={description}
        error={error}
      >
        {/* <select
          ref={ref}
          {...rest}
          className={classNames(styles.select, rest.className)}
        >
          {options.map((option) => {
            return (
              <option key={option.value} value={option.value}>
                {option.title}
              </option>
            );
          })}
        </select> */}
        <Controller
          {...controlledProps}
          render={({ field: { onChange, value } }) => (
            <ReactSelect
              isDisabled={disabled}
              maxMenuHeight={MAX_MENU_HEIGHT}
              // shallow comparison to allow '1' == 1
              value={options.find((opt) => opt.value == value)}
              options={options}
              onChange={(val) => {
                if (customOnChange) {
                  customOnChange(val as SelectOption, onChange);
                  return;
                }
                onChange((val as SelectOption)?.value);
              }}
              placeholder={placeholder}
              styles={{
                control: (base, props) => ({
                  ...base,
                  background: props.isDisabled ? colors.grey4 : colors.white,
                  borderColor: `rgba(65, 70, 106, 0.6)`,
                }),
                indicatorSeparator: (base, props) => ({ display: 'none' }),
                menuPortal: (base) => ({ ...base, zIndex: 9999 }),
              }}
              menuPortalTarget={document.body}
              noOptionsMessage={() => (
                <Translate tKey="common:select.noOption" />
              )}
              isClearable={isClearable}
            />
          )}
        />
      </InputLayout>
    );
  },
);
