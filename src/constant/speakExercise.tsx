import colors from '~/styles/theme/color.module.scss'
import Image from 'next/image'
import imgCongrats from '~/assets/images/exercise/mascot-congrats.png'
import imgGoodeffort from '~/assets/images/exercise/mascot-goodeffort.png'
import imgGoodtry from '~/assets/images/exercise/mascot-goodtry.png'
import imgGreatjob from '~/assets/images/exercise/mascot-greatjob.png'
import imgNicetry from '~/assets/images/exercise/mascot-nicetry.png'
import imgSatisfactory from '~/assets/images/exercise/mascot-satisfactory.png'
import { smartNumberToString } from '~/utils/utils'
import { getMascotByScore } from '~/pageComponents/assessment/utils'

export const lessonContent = {
  id: 1,
  courseId: 1,
  refId: '59975563',
  name: 'Speak Exercise (Sprint 1)',
  type: 'Iframe',
  locale: 'en-US',
  videoUrl:
    'https://drive.google.com/file/d/1xoIYmtZ-Lq3mM3BEjY1zbYYKUBSwX9jd/view?usp=sharing',
  result: null,
  sentences: [
    {
      id: 1,
      courseId: 1,
      contentId: 1,
      sequence: 1,
      lessonRole: 'System',
      text: 'Welcome to Lesson 12! In this lesson, We will explore all about Adjectives. We will discuss what is a adjective,and the different type od adjectives in English. Let\'s listen to pronunciation and "Tap to Speak" to practice the vocabulary together!',
      // audioUrl:
      //   'https://speaking-exercise.s3.ap-southeast-1.amazonaws.com/CourseRecording/1/1/1/5fdab26b-6144-4dcc-be3d-2b5dc1da751e.wav?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20241219T101753Z&X-Amz-SignedHeaders=host&X-Amz-Credential=AKIATBRPQDEOA7T7PA6O%2F20241219%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Expires=3600&X-Amz-Signature=d26d683b6db6a37f821b356956610860304494e28205c23f9f8b1cf814e0e817',
      // audioUrl: 'http://localhost:3000/Developer/outputaudio.mp3',
      audioUrl: null,
      videoStart: 10000,
      videoEnd: 20000,
      result: null,
      userAudioUrl: null,
    },
    {
      id: 2,
      courseId: 1,
      contentId: 1,
      sequence: 2,
      lessonRole: 'Teacher',
      text: 'Let\'s learn a new word: Serene. It means feeling calm and peaceful. Example:"The lake was serence in the early morning light."',
      // audioUrl:
      //   'https://speaking-exercise.s3.ap-southeast-1.amazonaws.com/CourseRecording/1/1/2/639ca5de-5f5f-4274-98f0-9b84d43d9425.wav?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20241219T101753Z&X-Amz-SignedHeaders=host&X-Amz-Credential=AKIATBRPQDEOA7T7PA6O%2F20241219%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Expires=3600&X-Amz-Signature=09c46ea51208ca0ba207ca78b29f2fdc2f110a38f0a30d9623c0a64e2e180000',
      audioUrl: 'http://localhost:3000/Developer/outputaudio.mp3',
      videoStart: 20000,
      videoEnd: 30000,
      result: null,
      userAudioUrl: null,
    },
    {
      id: 3,
      courseId: 1,
      contentId: 1,
      sequence: 3,
      lessonRole: 'Student',
      text: 'The lake was serence in the early morning light.',
      // audioUrl:
      //   'https://speaking-exercise.s3.ap-southeast-1.amazonaws.com/CourseRecording/1/1/3/b3b4040a-df7f-4db5-9ea9-7fbcd52241be.wav?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20241219T101753Z&X-Amz-SignedHeaders=host&X-Amz-Credential=AKIATBRPQDEOA7T7PA6O%2F20241219%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Expires=3600&X-Amz-Signature=eee0b470d9815d33aca75ffa677502e7fa6274706a601998cb4c282245c2f617',
      audioUrl: 'http://localhost:3000/Developer/file2.wav',
      videoStart: 30000,
      videoEnd: 40000,
      result:
        '{"id": "3f23c1a2ca024c02825faf61a0626b98", "snr": 8.041347, "nbest": [{"itn": "The lake was serence in the early morning light", "words": [{"word": "The", "offset": 18900000, "duration": 500000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": null, "unexpectedBreak": null}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 50.0}}, {"word": "lake", "offset": 19500000, "duration": 800000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}, {"word": "was", "offset": 20400000, "duration": 800000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}, {"word": "serence", "offset": 21300000, "duration": 1400000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}, {"word": "in", "offset": 22800000, "duration": 500000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 50.0}}, {"word": "the", "offset": 23400000, "duration": 500000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 50.0}}, {"word": "early", "offset": 24000000, "duration": 1100000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}, {"word": "morning", "offset": 25200000, "duration": 1700000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}, {"word": "light", "offset": 27000000, "duration": 800000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}], "display": "The lake was serence in the early morning light.", "lexical": "The lake was serence in the early morning light", "maskedITN": "the lake was serence in the early morning light", "confidence": 0.43345475, "pronunciationAssessment": {"pronScore": 10.3, "fluencyScore": 30.0, "prosodyScore": 4.4, "accuracyScore": 17.0, "completenessScore": 0.0}}], "score": 12.3, "offset": 18900000, "channel": 0, "duration": 8900000, "displayText": "The lake was serence in the early morning light.", "userAudioUrl": null, "recognitionStatus": "Success"}',
      userAudioUrl:
        'https://speaking-exercise.s3.ap-southeast-1.amazonaws.com/CourseRecording/1/1/3/b3b4040a-df7f-4db5-9ea9-7fbcd52241be.wav?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20241219T101753Z&X-Amz-SignedHeaders=host&X-Amz-Credential=AKIATBRPQDEOA7T7PA6O%2F20241219%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Expires=3600&X-Amz-Signature=eee0b470d9815d33aca75ffa677502e7fa6274706a601998cb4c282245c2f617',
      // result: null,
      // userAudioUrl: null,
    },
    {
      id: 4,
      courseId: 1,
      contentId: 1,
      sequence: 4,
      lessonRole: 'Teacher',
      text: 'Good! Let\'s learn a new word: Joyful. It means feeling very happy. Example:"The child was joyful when playing in the park."',
      // audioUrl:
      //   'https://speaking-exercise.s3.ap-southeast-1.amazonaws.com/CourseRecording/1/1/4/d3896163-4ee0-41ef-a2e0-a1d8b7297815.wav?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20241219T101753Z&X-Amz-SignedHeaders=host&X-Amz-Credential=AKIATBRPQDEOA7T7PA6O%2F20241219%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Expires=3600&X-Amz-Signature=f27c4148c0ca5b2b2674408c0fd0fef28baa0daa7a256c6407483d5f3fe248d0',
      audioUrl: 'http://localhost:3000/Developer/outputaudio.mp3',
      videoStart: 40000,
      videoEnd: 50000,
      result: null,
      userAudioUrl: null,
    },
    {
      id: 5,
      courseId: 1,
      contentId: 1,
      sequence: 5,
      lessonRole: 'Student',
      text: 'The child was joyful when playing in the park.',
      // audioUrl:
      //   'https://speaking-exercise.s3.ap-southeast-1.amazonaws.com/CourseRecording/1/1/5/474771b2-9a37-400d-8f8d-6af4baedc156.wav?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20241219T101753Z&X-Amz-SignedHeaders=host&X-Amz-Credential=AKIATBRPQDEOA7T7PA6O%2F20241219%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Expires=3600&X-Amz-Signature=fac6c91489c01beb135ca367a8c586e2bc4fe5c4efca8d6ff8030aa29fde4988',
      audioUrl: 'http://localhost:3000/Developer/file2.wav',
      videoStart: 50000,
      videoEnd: 60000,
      result:
        '{"id": "3f23c1a2ca024c02825faf61a0626b98", "snr": 8.041347, "nbest": [{"itn": "The lake was serence in the early morning light", "words": [{"word": "The", "offset": 18900000, "duration": 500000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": null, "unexpectedBreak": null}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 50.0}}, {"word": "lake", "offset": 19500000, "duration": 800000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}, {"word": "was", "offset": 20400000, "duration": 800000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}, {"word": "serence", "offset": 21300000, "duration": 1400000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}, {"word": "in", "offset": 22800000, "duration": 500000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 50.0}}, {"word": "the", "offset": 23400000, "duration": 500000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 50.0}}, {"word": "early", "offset": 24000000, "duration": 1100000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}, {"word": "morning", "offset": 25200000, "duration": 1700000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}, {"word": "light", "offset": 27000000, "duration": 800000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}], "display": "The lake was serence in the early morning light.", "lexical": "The lake was serence in the early morning light", "maskedITN": "the lake was serence in the early morning light", "confidence": 0.43345475, "pronunciationAssessment": {"pronScore": 10.3, "fluencyScore": 30.0, "prosodyScore": 4.4, "accuracyScore": 17.0, "completenessScore": 0.0}}], "score": 12.3, "offset": 18900000, "channel": 0, "duration": 8900000, "displayText": "The lake was serence in the early morning light.", "userAudioUrl": null, "recognitionStatus": "Success"}',
      userAudioUrl:
        'https://speaking-exercise.s3.ap-southeast-1.amazonaws.com/CourseRecording/1/1/5/474771b2-9a37-400d-8f8d-6af4baedc156.wav?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20241219T101753Z&X-Amz-SignedHeaders=host&X-Amz-Credential=AKIATBRPQDEOA7T7PA6O%2F20241219%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Expires=3600&X-Amz-Signature=fac6c91489c01beb135ca367a8c586e2bc4fe5c4efca8d6ff8030aa29fde4988',
      // result: null,
      // userAudioUrl: null,
    },
    // {
    //   id: 6,
    //   courseId: 1,
    //   contentId: 1,
    //   sequence: 4,
    //   lessonRole: 'Teacher',
    //   text: 'Good! Let\'s learn a new word: Joyful. It means feeling very happy. Example:"The child was joyful when playing in the park."',
    //   // audioUrl:
    //   //   'https://speaking-exercise.s3.ap-southeast-1.amazonaws.com/CourseRecording/1/1/4/d3896163-4ee0-41ef-a2e0-a1d8b7297815.wav?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20241219T101753Z&X-Amz-SignedHeaders=host&X-Amz-Credential=AKIATBRPQDEOA7T7PA6O%2F20241219%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Expires=3600&X-Amz-Signature=f27c4148c0ca5b2b2674408c0fd0fef28baa0daa7a256c6407483d5f3fe248d0',
    //   audioUrl: 'http://localhost:3000/Developer/outputaudio.mp3',
    //   videoStart: 40000,
    //   videoEnd: 50000,
    //   result: null,
    //   userAudioUrl: null,
    // },
    // {
    //   id: 7,
    //   courseId: 1,
    //   contentId: 1,
    //   sequence: 5,
    //   lessonRole: 'Student',
    //   text: 'The child was joyful when playing in the park.',
    //   // audioUrl:
    //   //   'https://speaking-exercise.s3.ap-southeast-1.amazonaws.com/CourseRecording/1/1/5/474771b2-9a37-400d-8f8d-6af4baedc156.wav?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20241219T101753Z&X-Amz-SignedHeaders=host&X-Amz-Credential=AKIATBRPQDEOA7T7PA6O%2F20241219%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Expires=3600&X-Amz-Signature=fac6c91489c01beb135ca367a8c586e2bc4fe5c4efca8d6ff8030aa29fde4988',
    //   audioUrl: 'http://localhost:3000/Developer/file2.wav',
    //   videoStart: 50000,
    //   videoEnd: 60000,
    //   // result:
    //   //   '{"id": "3f23c1a2ca024c02825faf61a0626b98", "snr": 8.041347, "nbest": [{"itn": "The lake was serence in the early morning light", "words": [{"word": "The", "offset": 18900000, "duration": 500000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": null, "unexpectedBreak": null}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 50.0}}, {"word": "lake", "offset": 19500000, "duration": 800000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}, {"word": "was", "offset": 20400000, "duration": 800000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}, {"word": "serence", "offset": 21300000, "duration": 1400000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}, {"word": "in", "offset": 22800000, "duration": 500000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 50.0}}, {"word": "the", "offset": 23400000, "duration": 500000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 50.0}}, {"word": "early", "offset": 24000000, "duration": 1100000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}, {"word": "morning", "offset": 25200000, "duration": 1700000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}, {"word": "light", "offset": 27000000, "duration": 800000, "pronunciationAssessment": {"feedback": {"prosody": {"break": {"errorTypes": ["None"], "breakLength": 0, "missingBreak": {"confidence": 0.99999994}, "unexpectedBreak": {"confidence": 0.00000012222222}}, "intonation": {"monotone": {"syllablePitchDeltaConfidence": 0.19480869}, "errorTypes": ["Monotone"]}}}, "errorType": "Mispronunciation", "accuracyScore": 0.0}}], "display": "The lake was serence in the early morning light.", "lexical": "The lake was serence in the early morning light", "maskedITN": "the lake was serence in the early morning light", "confidence": 0.43345475, "pronunciationAssessment": {"pronScore": 10.3, "fluencyScore": 30.0, "prosodyScore": 4.4, "accuracyScore": 17.0, "completenessScore": 0.0}}], "score": 12.3, "offset": 18900000, "channel": 0, "duration": 8900000, "displayText": "The lake was serence in the early morning light.", "userAudioUrl": null, "recognitionStatus": "Success"}',
    //   // userAudioUrl:
    //   //   'https://speaking-exercise.s3.ap-southeast-1.amazonaws.com/CourseRecording/1/1/5/474771b2-9a37-400d-8f8d-6af4baedc156.wav?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20241219T101753Z&X-Amz-SignedHeaders=host&X-Amz-Credential=AKIATBRPQDEOA7T7PA6O%2F20241219%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Expires=3600&X-Amz-Signature=fac6c91489c01beb135ca367a8c586e2bc4fe5c4efca8d6ff8030aa29fde4988',
    //   result: null,
    //   userAudioUrl: null,
    // },
    {
      id: 8,
      courseId: 1,
      contentId: 1,
      sequence: 6,
      lessonRole: 'System',
      text: 'Congratulations! You\'ve completed this lesson.Click the "View Result" button to see your assessment results and the game points you\'ve earned.',
      audioUrl: null,
      videoStart: 60000,
      videoEnd: 70000,
      result: null,
      userAudioUrl: null,
    },
  ],
}

export const sentenceAssessment = {
  id: 'e1bebc5d7c514aa490dfe2d6d2c0a7d9',
  offset: 36700000,
  channel: 0,
  duration: 9000000,
  nbest: [
    {
      pronunciationAssessment: {
        completenessScore: 0,
        accuracyScore: 17,
        fluencyScore: 30,
        prosodyScore: 4.9,
        pronScore: 10.4,
      },
      words: [
        {
          offset: 36700000,
          duration: 500000,
          pronunciationAssessment: {
            feedback: {
              prosody: {
                break: {
                  errorTypes: ['None'],
                  unexpectedBreak: null,
                  missingBreak: null,
                  breakLength: 0,
                },
                intonation: {
                  errorTypes: [],
                  monotone: {
                    syllablePitchDeltaConfidence: 0.44715303,
                  },
                },
              },
            },
            accuracyScore: 50,
            errorType: 'Mispronunciation',
          },
          word: 'The',
        },
        {
          offset: 37300000,
          duration: 800000,
          pronunciationAssessment: {
            feedback: {
              prosody: {
                break: {
                  errorTypes: ['None'],
                  unexpectedBreak: {
                    confidence: 1.2087912e-7,
                  },
                  missingBreak: {
                    confidence: 0.99999994,
                  },
                  breakLength: 0,
                },
                intonation: {
                  errorTypes: [],
                  monotone: {
                    syllablePitchDeltaConfidence: 0.44715303,
                  },
                },
              },
            },
            accuracyScore: 0,
            errorType: 'Mispronunciation',
          },
          word: 'lake',
        },
        {
          offset: 38200000,
          duration: 800000,
          pronunciationAssessment: {
            feedback: {
              prosody: {
                break: {
                  errorTypes: ['None'],
                  unexpectedBreak: {
                    confidence: 1.2087912e-7,
                  },
                  missingBreak: {
                    confidence: 0.99999994,
                  },
                  breakLength: 0,
                },
                intonation: {
                  errorTypes: [],
                  monotone: {
                    syllablePitchDeltaConfidence: 0.44715303,
                  },
                },
              },
            },
            accuracyScore: 0,
            errorType: 'Mispronunciation',
          },
          word: 'was',
        },
        {
          offset: 39100000,
          duration: 1400000,
          pronunciationAssessment: {
            feedback: {
              prosody: {
                break: {
                  errorTypes: ['None'],
                  unexpectedBreak: {
                    confidence: 1.2087912e-7,
                  },
                  missingBreak: {
                    confidence: 0.99999994,
                  },
                  breakLength: 0,
                },
                intonation: {
                  errorTypes: [],
                  monotone: {
                    syllablePitchDeltaConfidence: 0.44715303,
                  },
                },
              },
            },
            accuracyScore: 0,
            errorType: 'Mispronunciation',
          },
          word: 'serence',
        },
        {
          offset: 40600000,
          duration: 500000,
          pronunciationAssessment: {
            feedback: {
              prosody: {
                break: {
                  errorTypes: ['None'],
                  unexpectedBreak: {
                    confidence: 1.2087912e-7,
                  },
                  missingBreak: {
                    confidence: 0.99999994,
                  },
                  breakLength: 0,
                },
                intonation: {
                  errorTypes: [],
                  monotone: {
                    syllablePitchDeltaConfidence: 0.44715303,
                  },
                },
              },
            },
            accuracyScore: 50,
            errorType: 'Mispronunciation',
          },
          word: 'in',
        },
        {
          offset: 41200000,
          duration: 500000,
          pronunciationAssessment: {
            feedback: {
              prosody: {
                break: {
                  errorTypes: ['None'],
                  unexpectedBreak: {
                    confidence: 1.2087912e-7,
                  },
                  missingBreak: {
                    confidence: 0.99999994,
                  },
                  breakLength: 0,
                },
                intonation: {
                  errorTypes: [],
                  monotone: {
                    syllablePitchDeltaConfidence: 0.44715303,
                  },
                },
              },
            },
            accuracyScore: 50,
            errorType: 'Mispronunciation',
          },
          word: 'the',
        },
        {
          offset: 41800000,
          duration: 1100000,
          pronunciationAssessment: {
            feedback: {
              prosody: {
                break: {
                  errorTypes: ['None'],
                  unexpectedBreak: {
                    confidence: 1.2087912e-7,
                  },
                  missingBreak: {
                    confidence: 0.99999994,
                  },
                  breakLength: 0,
                },
                intonation: {
                  errorTypes: [],
                  monotone: {
                    syllablePitchDeltaConfidence: 0.44715303,
                  },
                },
              },
            },
            accuracyScore: 0,
            errorType: 'Mispronunciation',
          },
          word: 'early',
        },
        {
          offset: 43000000,
          duration: 1700000,
          pronunciationAssessment: {
            feedback: {
              prosody: {
                break: {
                  errorTypes: ['None'],
                  unexpectedBreak: {
                    confidence: 1.2087912e-7,
                  },
                  missingBreak: {
                    confidence: 0.99999994,
                  },
                  breakLength: 0,
                },
                intonation: {
                  errorTypes: [],
                  monotone: {
                    syllablePitchDeltaConfidence: 0.44715303,
                  },
                },
              },
            },
            accuracyScore: 0,
            errorType: 'Mispronunciation',
          },
          word: 'morning',
        },
        {
          offset: 44800000,
          duration: 900000,
          pronunciationAssessment: {
            feedback: {
              prosody: {
                break: {
                  errorTypes: ['None'],
                  unexpectedBreak: {
                    confidence: 1.2087912e-7,
                  },
                  missingBreak: {
                    confidence: 0.99999994,
                  },
                  breakLength: 0,
                },
                intonation: {
                  errorTypes: [],
                  monotone: {
                    syllablePitchDeltaConfidence: 0.44715303,
                  },
                },
              },
            },
            accuracyScore: 4,
            errorType: 'Mispronunciation',
          },
          word: 'light',
        },
      ],
      confidence: 0.5325699,
      maskedITN: 'the lake was serence in the early morning light',
      display: 'The lake was serence in the early morning light.',
      lexical: 'The lake was serence in the early morning light',
      itn: 'The lake was serence in the early morning light',
    },
  ],
  score: 12.5,
  // userAudioUrl:
  //   'https://speaking-exercise.s3.ap-southeast-1.amazonaws.com/UserRecording/1/1/3/1/816939a3-dc2c-47b2-adf4-843367e1ee11.wav?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20241219T093426Z&X-Amz-SignedHeaders=host&X-Amz-Credential=AKIATBRPQDEOA7T7PA6O%2F20241219%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Expires=3600&X-Amz-Signature=d969aadddaac01fa033c964cfb89600a418a26aba1970b346dc58b2aa136dbce',
  userAudioUrl: 'http://localhost:3000/Developer/file2.wav',
  snr: 6.3924656,
  displayText: 'The lake was serence in the early morning light.',
  recognitionStatus: 'Success',
}

export const lessonResult = {
  missingWord: 0,
  wordToImprove: 1,
  improveWords: ['child'],
  score: 91.8,
  prosodyScore: 81.8,
  accuracyScore: 92.5,
  fluencyScore: 100,
  pronScore: 90.1,
  completenessScore: 94.5,
}

export const localeEn = 'en'
export const localeZhHK = 'zh-HK'
export const localeZhCN = 'zh-CN'

export const sentenceTranslationOptions = [
  { value: localeEn, label: `English` },
  { value: localeZhHK, label: '繁體中文', i18n: true, dictLang: 'en-tw' },
  { value: localeZhCN, label: '简体中文', i18n: true, dictLang: 'en-cn' },
]

export const sentenceTranslationDefault = localeZhHK

export const VoiceSpeed = {
  [`Very Slow`]: 0.6,
  Slow: 0.75,
  [`Slightly Slow`]: 0.9,
  Normal: 1,
  [`Slightly Fast`]: 1.1,
  Fast: 1.25,
} as const

export type VoiceSpeed = (typeof VoiceSpeed)[keyof typeof VoiceSpeed]

export const voiceSpeedDefault = VoiceSpeed.Normal

export const voiceSpeedOptions = Object.entries(VoiceSpeed).map(([k, v]) => {
  const vNum = v
  const vStr = smartNumberToString(vNum)
  return {
    key: v,
    value: vStr,
    label: `${k} (${vStr}x)`,
  }
})

export const scoreLevels = [
  { min: 0, max: 50, color: '#F00' },
  { min: 51, max: 60, color: '#FF8200' },
  { min: 61, max: 70, color: '#E6C000' },
  { min: 71, max: 90, color: '#8EB42E' },
  { min: 91, max: 100, color: '#00C4A4' },
]

export const getScoreColor = (score: number | null | undefined): string => {
  if ('number' !== typeof score) {
    return ''
  }
  const scoreInt = Math.floor(score)
  if (scoreInt >= 91) {
    return colors.wordBlueFgc
  }
  if (scoreInt >= 71 && scoreInt <= 90) {
    return colors.wordGreenFgc
  }
  if (scoreInt >= 61 && scoreInt <= 70) {
    return colors.wordYellowFgc
  }
  if (scoreInt >= 51 && scoreInt <= 60) {
    return colors.wordOrangeFgc
  }
  if (scoreInt >= 0 && scoreInt <= 50) {
    return colors.wordRedFgc
  }
  return ''
}

export const getFeedbackByScore = (score: number | any) => {
  const scoreInt = Math.floor(score)
  const mascot = getMascotByScore(scoreInt)
  const feedbacks = [
    {
      carton: <Image src={mascot?.img || ''} alt="" />,
      text: 'Congratulations! You got a High Score!',
      min: 91,
      max: 100,
    },
    {
      carton: <Image src={mascot?.img || ''} alt="" />,
      text: 'Great Job!',
      min: 71,
      max: 90,
    },
    {
      carton: <Image src={mascot?.img || ''} alt="" />,
      text: 'Nice Try!',
      min: 61,
      max: 70,
    },
    {
      carton: <Image src={mascot?.img || ''} alt="" />,
      text: 'Satisfactory!',
      min: 51,
      max: 60,
    },
    {
      carton: <Image src={mascot?.img || ''} alt="" />,
      text: 'Good Try! You can do better!',
      min: 31,
      max: 50,
    },
    {
      carton: <Image src={mascot?.img || ''} alt="" />,
      text: 'Good effort! Try again!',
      min: 0,
      max: 30,
    },
  ]
  return feedbacks.find(({ min, max }) => scoreInt >= min && scoreInt <= max)
}

export const recordingDurationMaxMs = 1000 * 30

export const courseType = {
  Free: 'Free',
  Thinkific: 'Thinkific',
  Seechange: 'Self',
}
