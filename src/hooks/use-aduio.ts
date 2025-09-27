import { useCallback, useEffect, useState } from 'react';

export const useAudio = (url: string) => {
  const [audio, setAudio] = useState<HTMLAudioElement>();
  const [playing, setPlaying] = useState(false);

  const toggle = useCallback(() => setPlaying(!playing), [playing]);

  useEffect(() => {
    setAudio(new Audio(url));
  }, [url]);

  useEffect(() => {
    if (audio == null) return;
    playing ? audio.play() : audio.pause();
  }, [audio, playing]);

  useEffect(() => {
    if (audio == null) return;
    audio.addEventListener('ended', () => setPlaying(false));
    return () => {
      audio.removeEventListener('ended', () => setPlaying(false));
    };
  }, [audio]);

  return { playing, toggle };
};
