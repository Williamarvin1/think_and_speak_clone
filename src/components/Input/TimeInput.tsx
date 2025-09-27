import React from 'react';
import { useTranslation } from 'next-i18next';
import { FC } from 'react';
import { InputLayout, InputLayoutProps } from './InputLayout';
import { TimePicker } from 'antd';
import { Controller, ControllerProps } from 'react-hook-form';
import dayjs from 'dayjs';

type TimePickerProps = {
  changeOnBlur: boolean;
  format: string;
};

type TimeInputProps = Omit<InputLayoutProps, 'children'> &
  TimePickerProps &
  Omit<ControllerProps<any>, 'render'>;

const TimeInput: FC<TimeInputProps> = ({
  vertical,
  label,
  labelClassName,
  asterisk,
  description,
  error,
  changeOnBlur,
  format,
  ...controlledProps
}) => {
  TimePicker;
  const { t } = useTranslation();
  return (
    <InputLayout
      vertical={vertical}
      label={label}
      labelClassName={labelClassName}
      asterisk={asterisk}
      description={description}
      error={error}
    >
      <Controller
        {...controlledProps}
        render={({ field: { onChange, value } }) => (
          <TimePicker
            allowClear={false}
            changeOnBlur={changeOnBlur}
            format={format}
            defaultValue={dayjs(value) ?? null}
            value={dayjs(value) ?? null}
            onChange={onChange}
          />
        )}
      />
    </InputLayout>
  );
};

export default TimeInput;
