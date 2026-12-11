export type LearningLevel = "Beginner" | "Elementary" | "Intermediate" | "Advanced";

export type UILanguage = "en" | "hi";

export type ExplanationMode = "hinglish" | "hindi";

export type AppView =
  | "dashboard"
  | "tutor"
  | "topics"
  | "daily-classes"
  | "vocabulary"
  | "translator";

export interface ScoreBreakdown {
  grammar: number;
  vocabulary: number;
  fluency: number;
  pronunciation: number;
}

export interface TutorCoachingFeedback {
  replyEnglish: string;
  replyHindi: string;
  hasMistakes: boolean;
  correctedSentence: string;
  betterAlternatives: string[];
  mistakeExplanationHindi: string;
  mistakeExplanationHinglish: string;
  pronunciationTips: string;
  speakingScore: number;
  scoreBreakdown: ScoreBreakdown;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  hindiTranslation?: string;
  feedback?: TutorCoachingFeedback;
  timestamp: string;
}

export interface TopicPhrase {
  english: string;
  hindi: string;
  hinglishPronunciation: string;
}

export interface ConversationTopic {
  id: string;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  recommendedLevel: LearningLevel;
  starterEnglish: string;
  starterHindi: string;
  phrases: TopicPhrase[];
}

export interface VocabWord {
  id: string;
  word: string;
  partOfSpeech: string;
  phonetic: string;
  pronunciationHindi: string;
  hindiMeaning: string;
  hinglishTip: string;
  exampleEnglish: string;
  exampleHindi: string;
  level: LearningLevel;
}

export interface DailySentence {
  id: string;
  english: string;
  hindi: string;
  hinglishNote: string;
  context: string;
  level: LearningLevel;
}

export interface GrammarQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanationHinglish: string;
}

export interface GrammarLesson {
  id: string;
  titleEn: string;
  titleHi: string;
  level: LearningLevel;
  summaryEn: string;
  ruleHindi: string;
  ruleHinglish: string;
  examples: { english: string; hindi: string; highlight: string }[];
  quiz: GrammarQuizQuestion[];
}

export interface ReadingPassage {
  id: string;
  titleEn: string;
  titleHi: string;
  level: LearningLevel;
  passage: string;
  hindiSummary: string;
  keyWords: { word: string; hindi: string }[];
}

export interface DailyTenMinClass {
  id: string;
  level: LearningLevel;
  titleEn: string;
  titleHi: string;
  durationMinutes: number;
  warmupPhrases: TopicPhrase[];
  speakingPattern: {
    formula: string;
    explanationHindi: string;
    explanationHinglish: string;
    examples: { english: string; hindi: string }[];
  };
  practicePrompt: string;
  practiceTargetSentence: string;
  practiceTargetHindi: string;
}

export interface ScoreRecord {
  date: string;
  topic: string;
  score: number;
  grammar: number;
  vocabulary: number;
  fluency: number;
  pronunciation: number;
}

export interface ProgressState {
  currentLevel: LearningLevel;
  uiLanguage: UILanguage;
  explanationMode: ExplanationMode;
  theme: "light" | "dark";
  activeDates: string[];
  dailySpeakingSecondsByDate: Record<string, number>;
  learnedWordIds: string[];
  customWords: VocabWord[];
  completedLessonIds: string[];
  speakingScores: ScoreRecord[];
  chatByTopic: Record<string, ChatMessage[]>;
}

export interface TranslationResult {
  naturalEnglish: string;
  formalEnglish: string;
  casualEnglish: string;
  hindiMeaning: string;
  hinglishPronunciation: string;
  grammarBreakdownHinglish: string;
  keyWords: { word: string; hindi: string; pronunciation: string }[];
}

export interface ReadingEvaluationResult {
  score: number;
  matchedWordsRatio: string;
  feedbackHindi: string;
  feedbackHinglish: string;
  focusWords: { word: string; tip: string }[];
}
