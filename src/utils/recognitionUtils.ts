export const CompatibleSpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition
export const CompatibleSpeechGrammarList =
  window.SpeechGrammarList || window.webkitSpeechGrammarList
export const CompatibleSpeechRecognitionEvent =
  window.SpeechRecognitionEvent || window.webkitSpeechRecognitionEvent

export function isSupportSpeechRecognition() {
  return !!CompatibleSpeechRecognition
}
