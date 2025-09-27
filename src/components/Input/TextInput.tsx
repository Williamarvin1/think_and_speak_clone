import classNames from 'classnames';
import React, { ComponentProps } from 'react';
import { InputLayout, InputLayoutProps } from './InputLayout';
import styles from './TextInput.module.scss';

type TextInput = {
  inputClassName?: string;
};

export type TextInputProps = Omit<InputLayoutProps, 'children'> &
  TextInput &
  ComponentProps<'input'>;

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
  (
    {
      vertical,
      noVerticalOnMobile,
      layoutStyle,
      label,
      labelClassName,
      asterisk,
      description,
      error,
      className,
      inputClassName,
      readOnly,
      ...rest
    },
    ref,
  ) => {
    return (
      <InputLayout
        vertical={vertical}
        noVerticalOnMobile={noVerticalOnMobile}
        layoutStyle={layoutStyle}
        label={label}
        labelClassName={labelClassName}
        asterisk={asterisk}
        description={description}
        error={error}
        className={className}
      >
        <input
          ref={ref}
          {...rest}
          className={classNames(
            readOnly ? styles.readOnly : styles.textInput,
            inputClassName,
          )}
          readOnly={readOnly}
        />
      </InputLayout>
    );
  },
);
