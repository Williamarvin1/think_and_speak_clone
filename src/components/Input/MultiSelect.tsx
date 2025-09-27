import { useTranslation } from 'next-i18next';
import { FC } from 'react';
import { Controller, ControllerProps } from 'react-hook-form';
import ReactSelect from 'react-select';
import Translate from '../Translate';
import { InputLayout, InputLayoutProps } from './InputLayout';

const MAX_MENU_HEIGHT = 200;

type SelectProps = {
  placeholder?: string;
  options: { label: string; value: string | number }[];
  disabled?: boolean;
};

type MultiSelectProps = Omit<InputLayoutProps, 'children'> &
  SelectProps &
  Omit<ControllerProps<any>, 'render'>;

export const MultiSelect: FC<MultiSelectProps> = ({
  vertical,
  label,
  asterisk,
  description,
  error,
  placeholder,
  options,
  disabled,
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
          <ReactSelect
            isDisabled={disabled}
            isMulti
            maxMenuHeight={MAX_MENU_HEIGHT}
            value={options.filter((opt) =>
              value?.some(
                (selected: string | number[]) => selected === opt.value,
              ),
            )}
            options={options}
            onChange={(val) => {
              onChange(val.map((v) => v.value));
            }}
            placeholder={placeholder}
            styles={{ menuPortal: (base) => ({ ...base, zIndex: 9999 }) }}
            menuPortalTarget={document.body}
            noOptionsMessage={() => <Translate tKey="common:select.noOption" />}
          />
        )}
      />
    </InputLayout>
  );
};
