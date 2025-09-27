import React, { useCallback } from 'react';
import { useTranslation } from 'next-i18next';
import { FC } from 'react';
import styles from './Assignment.module.scss';
import PlayCircleOutlined from '@ant-design/icons/PlayCircleOutlined';
import { IconButton } from '@material-ui/core';
import AssignmentPlayField from './AssignmentPlayField';

type AssignmentProps = {
  question: string;
  answer: string;
  questionAudio?: string;
  answerAudio?: string;
};

const Assignment: FC<AssignmentProps> = ({
  question,
  answer,
  questionAudio,
  answerAudio,
}) => {
  const { t } = useTranslation();

  return (
    <div className={styles.container}>
      <AssignmentPlayField
        type="question"
        text={question}
        audioUrl={questionAudio}
      />
      <AssignmentPlayField type="answer" text={answer} audioUrl={answerAudio} />
    </div>
  );
};

export default React.memo(Assignment);
