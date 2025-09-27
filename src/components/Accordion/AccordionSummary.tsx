import React from 'react';
import { FC } from 'react';
import styled from 'styled-components';
import {
  AccordionSummary as MuiAccordionSummary,
  AccordionSummaryProps as MuiAccordionSummaryProps,
} from '@material-ui/core';
import colors from '~/styles/theme/color.module.scss';

type AccordionSummaryProps = {
  children: React.ReactNode;
} & MuiAccordionSummaryProps;

const CustomAccordionSummary = styled(MuiAccordionSummary)`
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  border: solid 2px ${colors.sentenceScoreBorder};
`;

const AccordionSummary: FC<AccordionSummaryProps> = ({ children }) => {
  return <CustomAccordionSummary>{children}</CustomAccordionSummary>;
};

export default React.memo(AccordionSummary);
