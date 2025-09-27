import React, { useCallback, useEffect } from 'react';
import { useTranslation } from 'next-i18next';
import { FC } from 'react';
import styles from './LessonAssignment.module.scss';
import EditOutlined from '@ant-design/icons/EditOutlined';
import Assignment from './Assignment';
import { AllPronunciationAssessment, TextToSpeech } from '~/api/serverTypes';
import RecordingSection from './RecordingSection';
import { useLessonAssignmentContext } from '~/context/lesson/LessonAssignmentContext';
import OverallDisplay from './OverallDisplay';

type LessonAssignmentProps = {
  title: string;
  assignment: {
    question: string;
    answer: string;
  }[];
  audioList: TextToSpeech[];
};

const LessonAssignment: FC<LessonAssignmentProps> = ({
  title,
  assignment,
  audioList,
}) => {
  const { t } = useTranslation();

  const { setNumberOfAssignments } = useLessonAssignmentContext();

  const renderAssignment = useCallback(
    () =>
      assignment.map(({ question, answer }, index) => {
        const questionAudio = audioList?.[index * 2];
        const answerAudio = audioList?.[index * 2 + 1];

        return (
          <div key={question}>
            <Assignment
              question={question}
              answer={answer}
              questionAudio={questionAudio}
              answerAudio={answerAudio}
            />
            <RecordingSection answer={answer} />
          </div>
        );
      }),
    [assignment, audioList],
  );

  useEffect(() => {
    setNumberOfAssignments(assignment?.length);
  }, [assignment, setNumberOfAssignments]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <EditOutlined size={32} />
        </div>
        <div className={styles.title}>{title}</div>
      </div>
      {renderAssignment()}
      <OverallDisplay />
    </div>
  );
};

export default React.memo(LessonAssignment);
