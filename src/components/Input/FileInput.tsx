import classNames from 'classnames';
import React, { ComponentProps, useEffect, useRef } from 'react';
import { InputLayout, InputLayoutProps } from './InputLayout';
import styles from './FileInput.module.scss';
import { useTranslation } from 'next-i18next';
import { UseFormWatch } from 'react-hook-form';
import AppButton from '../Button/AppButton';

type FileInput = {
  inputClassName?: string;
  watch: UseFormWatch<any>;
};

export type FileInputProps = Omit<InputLayoutProps, 'children'> &
  FileInput &
  ComponentProps<'input'>;

export const FileInput = React.forwardRef<HTMLInputElement, FileInputProps>(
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
      watch,
      ...rest
    },
    ref,
  ) => {
    const { t } = useTranslation();
    let inputRef = useRef<HTMLInputElement | null>(null);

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
        <div className={styles.control}>
          <AppButton onClick={() => inputRef.current?.click()}>
            {t('common:btn.file')}
          </AppButton>
          <span>
            {watch(rest.name as string)?.[0]
              ?.name?.split?.('\\')
              ?.pop?.() || ''}
          </span>
        </div>
        <input
          ref={(node) => {
            inputRef.current = node;
            if (typeof ref === 'function') {
              ref(node);
            } else if (ref) {
              ref.current = node;
            }
          }}
          {...rest}
          type="file"
          className={classNames(styles.fileInput)}
        />
      </InputLayout>
    );
  },
);
