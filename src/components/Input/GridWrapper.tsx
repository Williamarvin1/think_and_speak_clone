import styled from 'styled-components';

const GridWrapper = styled('div')<{ size: number }>`
  display: grid;
  grid-template-columns: repeat(${(p) => p.size}, 1fr);
  row-gap: 20px;
  column-gap: 28px;
  margin-top: 20px;
  margin-bottom: 20px;
`;
export default GridWrapper;
