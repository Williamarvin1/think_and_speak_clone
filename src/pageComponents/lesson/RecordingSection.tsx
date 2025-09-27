import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'next-i18next';
import { FC } from 'react';
import styles from './RecordingSection.module.scss';
import MicOutlinedIcon from '@mui/icons-material/MicOutlined';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import { IconButton } from '@material-ui/core';
import {
  useCallAllPronunciationAssessment,
  useCallCreateSpeechToText,
} from '~/api/call/seechange/cognitiveSearch';
import LoadingOverlay from '~/components/Loading/LoadingOverlay';
import { useAudioRecorder } from '~/hooks/use-audio-recorder';
import SentenceScore from './SentenceScore';
import { toastError } from '~/utils/toast';
import { useLessonAssignmentContext } from '~/context/lesson/LessonAssignmentContext';
import { AllPronunciationAssessmentDetail } from '~/api/serverTypes';

type RecordingSectionProps = {
  answer: string;
};

const RecordingSection: FC<RecordingSectionProps> = ({ answer }) => {
  const { t } = useTranslation();

  const {
    scoreList,
    accuracyList,
    fluencyList,
    completenessList,
    pronunciationList,
    setScoreList,
    setAccuracyList,
    setFluencyList,
    setCompletenessList,
    setPronunciationList,
  } = useLessonAssignmentContext();

  const [updateAudio, setUpdateAudio] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const {
    callCreateSpeechToText,
    isLoading: createSpeechToTextLoading,
    data: sttId,
  } = useCallCreateSpeechToText();

  const {
    callAllGetAllPronunciationAssessment,
    isLoading: getAllPronunciationAssessmentLoading,
    data: allPronunciationAssessment,
  } = useCallAllPronunciationAssessment();

  const isLoading = useMemo(
    () => createSpeechToTextLoading || getAllPronunciationAssessmentLoading,
    [createSpeechToTextLoading, getAllPronunciationAssessmentLoading],
  );

  const {
    startRecording,
    stopRecording,
    audioFormData,
    isRecording,
    recordingTime,
  } = useAudioRecorder();

  const handleRecordingOnClick = useCallback(() => {
    if (isRecording) {
      stopRecording();
      setUpdateAudio(true);
      return;
    }
    startRecording();
  }, [isRecording, startRecording, stopRecording]);

  useEffect(() => {
    if (recordingTime >= 15) {
      stopRecording();
      setUpdateAudio(true);
    }
  }, [recordingTime, stopRecording]);

  const pronunciationAssessmentResult = useMemo(() => {
    if (
      allPronunciationAssessment == null ||
      allPronunciationAssessment.length === 0
    )
      return;
    return allPronunciationAssessment.find(
      (assessment) =>
        assessment?.DisplayText?.toLocaleLowerCase() ===
        answer.toLocaleLowerCase(),
    );
  }, [allPronunciationAssessment, answer]);

  const fullSentence = useMemo(() => {
    if (pronunciationAssessmentResult == null) return;
    return pronunciationAssessmentResult?.NBest?.find(
      (item) =>
        item?.Display?.toLocaleLowerCase() === answer.toLocaleLowerCase(),
    );
  }, [answer, pronunciationAssessmentResult]);

  useEffect(() => {
    if (!updateAudio || audioFormData == null) return;
    setUpdateAudio(false);
    callCreateSpeechToText({
      formData: audioFormData,
    });
  }, [audioFormData, callCreateSpeechToText, updateAudio]);

  const updateContext = useCallback(
    (detail: AllPronunciationAssessmentDetail) => {
      const { AccuracyScore, FluencyScore, CompletenessScore, PronScore } =
        detail.PronunciationAssessment;

      const fullSentenceScore =
        (AccuracyScore + FluencyScore + CompletenessScore + PronScore) / 4;

      setScoreList([fullSentenceScore, ...scoreList]);

      setAccuracyList([AccuracyScore, ...accuracyList]);
      setFluencyList([FluencyScore, ...fluencyList]);
      setCompletenessList([CompletenessScore, ...completenessList]);
      setPronunciationList([PronScore, ...pronunciationList]);
    },
    [
      accuracyList,
      completenessList,
      fluencyList,
      pronunciationList,
      scoreList,
      setAccuracyList,
      setCompletenessList,
      setFluencyList,
      setPronunciationList,
      setScoreList,
    ],
  );

  useEffect(() => {
    if (sttId == null || showResult) return;
    (async () => {
      const results = await callAllGetAllPronunciationAssessment({
        id: sttId,
        data: [answer],
      });
      const audioNoSound = results?.some(
        (item) => item.RecognitionStatus === 'InitialSilenceTimeout',
      );
      if (audioNoSound) {
        toastError(t('noSound'));
        return;
      }
      setShowResult(true);
      const result = results?.find(
        (item) =>
          item.DisplayText.toLocaleLowerCase() === answer.toLocaleLowerCase(),
      );
      if (result == null) return;
      updateContext(result.NBest?.[0]);
    })();
  }, [
    answer,
    callAllGetAllPronunciationAssessment,
    showResult,
    sttId,
    t,
    updateContext,
  ]);

  return (
    <>
      {fullSentence == null || pronunciationAssessmentResult == null ? (
        <div className={styles.container}>
          <div>
            <div className={styles.description}>{t('lesson:try')}</div>
            <div>{answer}</div>
          </div>
          <div className={styles.recordingButton}>
            <IconButton onClick={handleRecordingOnClick} disabled={isLoading}>
              <LoadingOverlay isLoading={isLoading} />
              {isRecording ? <GraphicEqIcon /> : <MicOutlinedIcon />}
            </IconButton>
          </div>
        </div>
      ) : (
        <SentenceScore
          fullSentence={fullSentence}
          pronunciationAssessmentResult={pronunciationAssessmentResult}
        />
      )}
    </>
  );
};

export default React.memo(RecordingSection);
