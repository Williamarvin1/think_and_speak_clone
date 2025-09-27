import React from 'react';
import { FC } from 'react';
import styled from 'styled-components';
import {
  AccordionDetails as MuiAccordionDetails,
  AccordionDetailsProps as MuiAccordionDetailsProps,
} from '@material-ui/core';

type AccordionDetailsProps = {
  children: React.ReactNode;
} & MuiAccordionDetailsProps;

const CustomAccordionDetails = styled(MuiAccordionDetails)``;

const AccordionDetails: FC<AccordionDetailsProps> = ({ children }) => {
  return <CustomAccordionDetails>{children}</CustomAccordionDetails>;
};

export default React.memo(AccordionDetails);
