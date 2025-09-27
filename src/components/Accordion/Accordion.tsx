import React from 'react';
import { FC } from 'react';
import styled from 'styled-components';
import {
  Accordion as MuiAccordion,
  AccordionProps as MuiAccordionProps,
} from '@material-ui/core';

type AccordionProps = {
  children: React.ReactNode;
} & MuiAccordionProps;

const CustomAccordion = styled(MuiAccordion)`
  border-radius: 8px;
`;

const Accordion: FC<AccordionProps> = ({ children }) => {
  return <CustomAccordion>{children}</CustomAccordion>;
};

export default React.memo(Accordion);
