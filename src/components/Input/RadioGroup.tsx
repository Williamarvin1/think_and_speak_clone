import React, { FC, memo } from 'react';
import styled from 'styled-components';
import Radio, { RadioChangeEvent } from 'antd/lib/radio';
import Space from 'antd/lib/space';
import { useForm, Controller, ControllerProps } from 'react-hook-form';
import { InputLayout, InputLayoutProps } from './InputLayout';

type BaseRadioGroupProps = {
  orientation?: 'horizontal' | 'vertical' | undefined;
  options: Array<{ title: string; value: string; disabled?: boolean }>;
};

export type ControlledRadioGroupProps = {
  value: string;
  onValueChanged(val: string): void;
  disabled?: boolean;
} & BaseRadioGroupProps;

type RadioGroupProps = Omit<InputLayoutProps, 'children'> &
  BaseRadioGroupProps &
  Omit<ControllerProps<any>, 'render'>;

const StyledRadioGroup = styled(Radio.Group)`
  flex-wrap: wrap;
`;

export const ControlledRadioGroup = memo<ControlledRadioGroupProps>(
  ({ value, orientation, options, onValueChanged, disabled }) => {
    const onRadioOptionChanged = (e: RadioChangeEvent) => {
      onValueChanged(e.target.value);
    };

    return (
      <StyledRadioGroup
        defaultValue={options[0]?.value}
        value={value}
        onChange={onRadioOptionChanged}
        disabled={disabled}
      >
        <Space direction={orientation} wrap>
          {options.map((option) => {
            return (
              <Radio
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.title}
              </Radio>
            );
          })}
        </Space>
      </StyledRadioGroup>
    );
  },
);

export const RadioGroup: FC<RadioGroupProps> = ({
  orientation,
  options,
  vertical,
  label,
  asterisk,
  description,
  error,
  ...controlledProps
}) => {
  return (
    <InputLayout
      vertical={vertical}
      label={label}
      asterisk={asterisk}
      description={description}
      error={error}
    >
      <Controller
        {...controlledProps}
        render={({ field: { onChange, value } }) => (
          <ControlledRadioGroup
            options={options}
            orientation={orientation}
            value={value}
            onValueChanged={onChange}
          />
        )}
      />
    </InputLayout>
  );
};
