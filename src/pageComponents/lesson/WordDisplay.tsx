import React, { useMemo } from 'react';
import { useTranslation } from 'next-i18next';
import { FC } from 'react';
import { Word } from '~/api/serverTypes';
import styled from 'styled-components';
import colors from '~/styles/theme/color.module.scss';

type WordDisplayProps = {
  word: Word;
};

function convertScoreToColor(score: number) {
  if (score > 70) return colors.scoreHigh;
  if (score > 40) return colors.scoreMedium;
  return colors.scoreLow;
}

const DisplayText = styled.div<{ scoreColor: string }>`
  color: ${({ scoreColor }) => scoreColor};
  margin-right: 4px;
`;

const WordDisplay: FC<WordDisplayProps> = ({ word }) => {
  const { t } = useTranslation();

  const text = useMemo(() => word.Word, [word.Word]);
  const scoreColor = useMemo(
    () =>
      convertScoreToColor(word?.PronunciationAssessment?.AccuracyScore ?? 0),
    [word?.PronunciationAssessment?.AccuracyScore],
  );

  return <DisplayText scoreColor={scoreColor}>{text}</DisplayText>;
};

export default React.memo(WordDisplay);
