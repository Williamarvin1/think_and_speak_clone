import classNames from 'classnames';
import React, { ComponentProps } from 'react';
import { InputLayout, InputLayoutProps } from './InputLayout';
import styles from './TextAreaInput.module.scss';

type TextAreaInput = {};

type TextAreaInputProps = Omit<InputLayoutProps, 'children'> &
  TextAreaInput &
  ComponentProps<'textarea'>;

export const TextAreaInput = React.forwardRef<
  HTMLTextAreaElement,
  TextAreaInputProps
>(({ vertical, label, asterisk, description, error, ...rest }, ref) => {
  return (
    <InputLayout
      vertical={vertical}
      label={label}
      asterisk={asterisk}
      description={description}
      error={error}
    >
      <textarea
        ref={ref}
        {...rest}
        className={classNames(styles.textAreaInput, rest.className)}
      ></textarea>
    </InputLayout>
  );
});
