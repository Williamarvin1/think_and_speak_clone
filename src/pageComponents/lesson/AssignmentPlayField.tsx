import React from 'react';
import { useTranslation } from 'next-i18next';
import styles from './Assignment.module.scss';
import { FC } from 'react';
import PlayCircleOutlined from '@ant-design/icons/PlayCircleOutlined';
import PauseCircleOutlined from '@ant-design/icons/PauseCircleOutlined';
import { IconButton } from '@material-ui/core';
import { useAudio } from '~/hooks/use-aduio';

type AssignmentPlayFieldProps = {
  type: 'question' | 'answer';
  text: string;
  audioUrl?: string;
};

const AssignmentPlayField: FC<AssignmentPlayFieldProps> = ({
  type,
  text,
  audioUrl,
}) => {
  const { t } = useTranslation();

  const { playing, toggle } = useAudio(audioUrl ?? '');

  return (
    <div className={styles.section}>
      <div className={styles.field}>
        <div className={styles.text}>
          {t(`lesson:${type === 'question' ? 'teacher' : 'student'}`)}:{' '}
        </div>
        <div className={styles.text}>{text}</div>
      </div>
      <IconButton onClick={toggle} size="small" disabled={audioUrl == null}>
        {playing ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
      </IconButton>
    </div>
  );
};

export default AssignmentPlayField;
