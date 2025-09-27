import React, { useMemo } from 'react';
import { useTranslation } from 'next-i18next';
import { FC } from 'react';
import styles from './SentenceScore.module.scss';
import {
  AllPronunciationAssessment,
  AllPronunciationAssessmentDetail,
} from '~/api/serverTypes';
import WordDisplay from './WordDisplay';
import Accordion from '~/components/Accordion/Accordion';
import AccordionSummary from '~/components/Accordion/AccordionSummary';
import AccordionDetails from '~/components/Accordion/AccordionDetails';

type SentenceScoreProps = {
  fullSentence: AllPronunciationAssessmentDetail;
  pronunciationAssessmentResult: AllPronunciationAssessment;
};

const SentenceScore: FC<SentenceScoreProps> = ({
  fullSentence,
  pronunciationAssessmentResult,
}) => {
  const { t } = useTranslation();

  const accuracyScore = useMemo(
    () => fullSentence?.PronunciationAssessment?.AccuracyScore,
    [fullSentence],
  );
  const fluencyScore = useMemo(
    () => fullSentence?.PronunciationAssessment?.FluencyScore,
    [fullSentence],
  );
  const completenessScore = useMemo(
    () => fullSentence?.PronunciationAssessment?.CompletenessScore,
    [fullSentence],
  );
  const pronunciationScore = useMemo(
    () => fullSentence?.PronunciationAssessment?.PronScore,
    [fullSentence],
  );

  const fullSentenceScore = useMemo(() => {
    return Math.round(
      (accuracyScore + fluencyScore + completenessScore + pronunciationScore) /
        4,
    );
  }, [accuracyScore, completenessScore, fluencyScore, pronunciationScore]);

  const renderWords = useMemo(
    () =>
      fullSentence.Words.map((word, index) => (
        <div key={`${index}-${word}`}>
          <WordDisplay word={word} />
        </div>
      )),
    [fullSentence.Words],
  );

  return (
    <Accordion>
      <AccordionSummary>
        <div className={styles.container}>
          <div>
            <div className={styles.description}>{t('lesson:assessment')}</div>
            <div className={styles.wordContainer}>{renderWords}</div>
          </div>
          <div className={styles.score}>{fullSentenceScore}</div>
        </div>
      </AccordionSummary>
      <AccordionDetails>
        <div className={styles.resultJson}>
          <pre>{JSON.stringify(pronunciationAssessmentResult, null, 2)}</pre>
        </div>
      </AccordionDetails>
    </Accordion>
  );
};

export default React.memo(SentenceScore);
