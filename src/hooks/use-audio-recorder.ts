import { useState, useCallback } from 'react';
import { getWaveBlob } from 'webm-to-wav-converter';

export interface recorderControls {
  startRecording: () => void;
  stopRecording: () => void;
  togglePauseResume: () => void;
  recordingBlob?: Blob;
  isRecording: boolean;
  isPaused: boolean;
  recordingTime: number;
}

export function useAudioRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>();
  const [timerInterval, setTimerInterval] = useState<NodeJS.Timeout>();
  const [recordingBlob, setRecordingBlob] = useState<Blob>();
  const [audioFormData, setAudioFormData] = useState<FormData>();

  const startTimer: () => void = () => {
    const interval = setInterval(() => {
      setRecordingTime((time) => time + 1);
    }, 1000);
    setTimerInterval(interval);
  };

  const stopTimer: () => void = () => {
    timerInterval != null && clearInterval(timerInterval);
    setTimerInterval(undefined);
  };

  const startRecording: () => void = useCallback(() => {
    if (timerInterval != null) return;
    if (!navigator.mediaDevices?.getUserMedia) return;

    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        const recorder: MediaRecorder = new MediaRecorder(stream, {
          mimeType: 'audio/webm',
        });
        setMediaRecorder(recorder);
        recorder.start();
        startTimer();
        setIsRecording(true);

        recorder.addEventListener('dataavailable', async (event) => {
          const audioBlob = await getWaveBlob(event.data, false);

          const formData = new FormData();
          const file = new File([audioBlob], 'sampleFile.wav', {
            type: 'audio/wav',
          });
          formData.append('sampleFile.wav', file);
          setRecordingBlob(audioBlob);
          setAudioFormData(formData);
          recorder.stream.getTracks().forEach((t) => t.stop());
          setMediaRecorder(null);
        });
      })
      .catch((err) => console.log(err));
  }, [timerInterval]);

  const stopRecording: () => void = () => {
    mediaRecorder?.stop();
    stopTimer();
    setRecordingTime(0);
    setIsRecording(false);
    setIsPaused(false);
  };

  const togglePauseResume: () => void = () => {
    if (isPaused) {
      setIsPaused(false);
      mediaRecorder?.resume();
      startTimer();
    } else {
      setIsPaused(true);
      stopTimer();
      mediaRecorder?.pause();
    }
  };

  return {
    startRecording,
    stopRecording,
    togglePauseResume,
    recordingBlob,
    audioFormData,
    isRecording,
    isPaused,
    recordingTime,
  };
}
