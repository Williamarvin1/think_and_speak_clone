import React, { useMemo } from 'react';
import { useTranslation } from 'next-i18next';
import { FC } from 'react';
import styles from './OverallDisplay.module.scss';
import { useLessonAssignmentContext } from '~/context/lesson/LessonAssignmentContext';
import { sumOfNumberArray } from '~/utils/utils';

type OverallDisplayProps = {};

function getAverageScore(list: number[], total: number) {
  return Math.round(sumOfNumberArray(list) / total);
}

const OverallDisplay: FC<OverallDisplayProps> = () => {
  const { t } = useTranslation();
  const {
    scoreList,
    accuracyList,
    completenessList,
    fluencyList,
    pronunciationList,
    numberOfAssignments,
  } = useLessonAssignmentContext();

  const isCompleted = useMemo(
    () =>
      numberOfAssignments != null && scoreList?.length === numberOfAssignments,
    [numberOfAssignments, scoreList],
  );

  const averageScore = useMemo(
    () =>
      scoreList?.length === numberOfAssignments
        ? getAverageScore(scoreList, numberOfAssignments)
        : undefined,
    [numberOfAssignments, scoreList],
  );
  const averageAccuracy = useMemo(
    () =>
      accuracyList?.length === numberOfAssignments
        ? getAverageScore(accuracyList, numberOfAssignments)
        : undefined,
    [numberOfAssignments, accuracyList],
  );
  const averageFluency = useMemo(
    () =>
      fluencyList?.length === numberOfAssignments
        ? getAverageScore(fluencyList, numberOfAssignments)
        : undefined,
    [numberOfAssignments, fluencyList],
  );
  const averageCompleteness = useMemo(
    () =>
      completenessList?.length === numberOfAssignments
        ? getAverageScore(completenessList, numberOfAssignments)
        : undefined,
    [numberOfAssignments, completenessList],
  );
  const averagePronunciation = useMemo(
    () =>
      pronunciationList?.length === numberOfAssignments
        ? getAverageScore(pronunciationList, numberOfAssignments)
        : undefined,
    [numberOfAssignments, pronunciationList],
  );

  if (!isCompleted) return null;

  return (
    <div className={styles.container}>
      <div className={styles.title}>{t('lesson:lessonAssessment')}</div>
      <div className={styles.averageScoreContainer}>
        <div className={styles.averageScore}>
          <div className={styles.score}>{averageScore}</div>
          <div className={styles.description}>{t('lesson:score')}</div>
        </div>
        <div className={styles.categoryScoreContainer}>
          <div className={styles.categoryScore}>
            <div className={styles.score}>{averageAccuracy}</div>
            <div>{t('lesson:accuracy')}</div>
          </div>
          <div className={styles.categoryScore}>
            <div className={styles.score}>{averageFluency}</div>
            <div>{t('lesson:fluency')}</div>
          </div>
          <div className={styles.categoryScore}>
            <div className={styles.score}>{averageCompleteness}</div>
            <div>{t('lesson:completeness')}</div>
          </div>
          <div className={styles.categoryScore}>
            <div className={styles.score}>{averagePronunciation}</div>
            <div>{t('lesson:pronunciation')}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverallDisplay;
