import Button, { ButtonProps } from 'antd/lib/button';
import ConfigProvider from 'antd/lib/config-provider';
import { useTranslation } from 'next-i18next';
import React, { FC } from 'react';
import colors from '~/styles/theme/color.module.scss';
import styled from 'styled-components';

type StyledButtonProps = {
  $color: string;
};

const StyledButton = styled(Button)<StyledButtonProps>`
  color: ${({ $color }) => $color};
`;

interface AppButtonProps extends Omit<ButtonProps, 'type'> {
  children: React.ReactNode;
  customTextColor?: string;
}

const AppButton: FC<AppButtonProps> = ({
  children,
  customTextColor,
  ...props
}) => {
  const { t } = useTranslation();
  return (
    <StyledButton
      type="primary"
      {...props}
      $color={customTextColor ?? 'black'}
    >
      {children}
    </StyledButton>
  );
};

export default AppButton;
