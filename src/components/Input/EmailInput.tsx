import { useTranslation } from 'next-i18next';
import { FC } from 'react';
import { Controller, ControllerProps } from 'react-hook-form';
import ReactSelect from 'react-select';
import Translate from '../Translate';
import { InputLayout, InputLayoutProps } from './InputLayout';
import { ReactMultiEmail, isEmail } from 'react-multi-email';

type SelectProps = {
  placeholder?: string;
};

type EmailInputProps = Omit<InputLayoutProps, 'children'> &
  SelectProps &
  Omit<ControllerProps<any>, 'render'>;

export const EmailInput: FC<EmailInputProps> = ({
  vertical,
  label,
  asterisk,
  description,
  error,
  placeholder,
  ...controlledProps
}) => {
  const { t } = useTranslation();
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
          <ReactMultiEmail
            placeholder={placeholder}
            emails={value}
            onChange={(_emails: string[]) => {
              onChange(_emails);
            }}
            getLabel={(email, index, removeEmail) => {
              return (
                <div data-tag key={index}>
                  <div data-tag-item>{email}</div>
                  <span data-tag-handle onClick={() => removeEmail(index)}>
                    ×
                  </span>
                </div>
              );
            }}
          />
        )}
      />
    </InputLayout>
  );
};
