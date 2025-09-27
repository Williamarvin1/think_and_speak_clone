export interface EntityBase {
  id: string;
  createdBy: string;
  createdDate: string;
  isActive: boolean;
  lastModifiedBy: string;
  lastModifiedDate: string;
}

export type TextToSpeech = string;

export type AllTextToSpeech = {
  urls: TextToSpeech[];
};

export type WordPronunciationAssessment = {
  AccuracyScore: number;
  ErrorType: string;
};

export type Syllable = {
  Syllable: string;
  PronunciationAssessment: {
    AccuracyScore: number;
  };
  Offset: number;
  Duration: number;
};

export type Phoneme = {
  Phoneme: string;
  PronunciationAssessment: {
    AccuracyScore: number;
  };
};

export type Word = {
  Word: string;
  Offset: number;
  Duration: number;
  PronunciationAssessment: WordPronunciationAssessment;
  Syllables: Syllable[];
  Phonemes: Phoneme[];
};

export type PronunciationAssessment = {
  AccuracyScore: number;
  FluencyScore: number;
  CompletenessScore: number;
  PronScore: number;
};

export type AllPronunciationAssessmentDetail = {
  Confidence: number;
  Lexical: string;
  ITN: string;
  MaskedITN: string;
  Display: string;
  PronunciationAssessment: PronunciationAssessment;
  Words: Word[];
};

export type AllPronunciationAssessment = {
  Id: string;
  RecognitionStatus: string;
  Offset: number;
  Duration: number;
  Channel: number;
  DisplayText: string;
  SNR: number;
  NBest: AllPronunciationAssessmentDetail[];
};

export interface Course {
  id: number;
  name: string;
  slug: string;
  subtitle?: string | null;
  product_id: number;
  description?: string | null;
  intro_video_youtube?: string | null;
  contact_information?: string | null;
  keywords?: string | null;
  duration?: string | null;
  banner_image_url: string;
  course_card_image_url: string;
  intro_video_wistia_identifier?: string | null;
  administrator_user_ids: number[];
  user_id: number | null;
  reviews_enabled: boolean;
  instructor_id: number;
  chapter_ids: number[];
  course_card_text?: string | null;
}
export interface Chapter {
  id: number;
  name: string;
  position: number;
  content_ids: number[];
  description: string | null;
  duration_in_seconds: number;
}
