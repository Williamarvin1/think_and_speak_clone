import { useRef, useEffect } from 'react'

export const useAutoplayAudio = ({
  autoplay,
  play,
}: {
  autoplay: boolean
  play: Function
}) => {
  const refIsAudioAutoplayTriggered = useRef(false)

  useEffect(() => {
    if (autoplay && !refIsAudioAutoplayTriggered.current) {
      play?.()
      refIsAudioAutoplayTriggered.current = true
    }
  }, [autoplay, play])
}
