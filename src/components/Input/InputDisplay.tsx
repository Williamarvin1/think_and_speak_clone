import React, { FC } from 'react';
import styled from 'styled-components';
import colors from '~/styles/theme/color.module.scss';
import { InputLayout, InputLayoutProps } from './InputLayout';

type InputDisplayProps = Omit<InputLayoutProps, 'children'> & {
  value: React.ReactNode;
};

const DisplayText = styled.span`
  white-space: pre-wrap;
  line-height: 28px;
  word-break: break-word;
  color: ${colors.inputColor};
`;

const InputDisplay: FC<InputDisplayProps> = ({
  vertical,
  label,
  asterisk,
  description,
  error,
  value,
}) => {
  return (
    <InputLayout
      vertical={vertical}
      label={label}
      asterisk={asterisk}
      description={description}
      error={error}
    >
      <DisplayText>{value}</DisplayText>
    </InputLayout>
  );
};

export default InputDisplay;
