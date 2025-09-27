import React, { ComponentProps } from 'react';
import { InputLayout, InputLayoutProps } from './InputLayout';
import styles from './Checkbox.module.scss';
import classNames from 'classnames';

type Checkbox = {};

export type CheckboxProps = Omit<InputLayoutProps, 'children'> &
  Checkbox &
  ComponentProps<'input'>;

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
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
        /*asterisk={asterisk} */
        description={description}
        error={error}
        className={className}
      >
        <div className={styles.checkboxContainer}>
          <input type="checkbox" ref={ref} {...rest} />
        </div>
      </InputLayout>
    );
  },
);
