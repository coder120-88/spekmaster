import { LearningLevel, UILanguage } from "../types";

export const LEVEL_LABELS: Record<LearningLevel, { en: string; hi: string; subtitleEn: string; subtitleHi: string }> = {
  Beginner: {
    en: "Beginner",
    hi: "शुरुआती (Beginner)",
    subtitleEn: "Simple daily words & short sentences",
    subtitleHi: "आसान शब्द और छोटे वाक्य",
  },
  Elementary: {
    en: "Elementary",
    hi: "प्रारंभिक (Elementary)",
    subtitleEn: "Everyday situations & basic tenses",
    subtitleHi: "रोज़मर्रा की बातचीत और बुनियादी व्याकरण",
  },
  Intermediate: {
    en: "Intermediate",
    hi: "मध्यम (Intermediate)",
    subtitleEn: "Office, travel & confident fluency",
    subtitleHi: "ऑफिस, यात्रा और आत्मविश्वास से बोलना",
  },
  Advanced: {
    en: "Advanced",
    hi: "उन्नत (Advanced)",
    subtitleEn: "Nuanced expression, interviews & leadership",
    subtitleHi: "प्रोफेशनल इंग्लिश, इंटरव्यू और बिज़नेस",
  },
};

export const UI_COPY: Record<
  UILanguage,
  {
    brand: string;
    navDashboard: string;
    navTutor: string;
    navTopics: string;
    navClasses: string;
    navVocabulary: string;
    navTranslator: string;
    startPractice: string;
    heroTitle: string;
    heroSubtitle: string;
    statLearningDays: string;
    statSpeakingTime: string;
    statWordsLearned: string;
    statSpeakingScore: string;
    statCompletedLessons: string;
    statCurrentLevel: string;
    daysUnit: string;
    minsUnit: string;
    wordsUnit: string;
    lessonsUnit: string;
    outOf100: string;
    chooseLevel: string;
    quickTopicsTitle: string;
    recentScoresTitle: string;
    noScoresYet: string;
    startFirstConversation: string;
    tutorTitle: string;
    tutorSubtitle: string;
    micStart: string;
    micListening: string;
    micNotSupported: string;
    typePlaceholder: string;
    sendButton: string;
    clearChat: string;
    autoVoice: string;
    voiceSpeed: string;
    coachingPanelTitle: string;
    correctedSentence: string;
    betterWays: string;
    hindiExplanation: string;
    hinglishExplanation: string;
    pronunciationTip: string;
    speakingScoreLabel: string;
    grammarLabel: string;
    vocabLabel: string;
    fluencyLabel: string;
    pronunciationLabel: string;
    helpfulPhrases: string;
    dailyClassesTitle: string;
    dailyClassesSubtitle: string;
    tabTenMinClass: string;
    tabDailySentences: string;
    tabGrammar: string;
    tabReading: string;
    markComplete: string;
    completedLabel: string;
    vocabularyTitle: string;
    vocabularySubtitle: string;
    wordLookupPlaceholder: string;
    lookupButton: string;
    markLearned: string;
    learnedLabel: string;
    translatorTitle: string;
    translatorSubtitle: string;
    hiToEn: string;
    enToHi: string;
    translatePlaceholderHi: string;
    translatePlaceholderEn: string;
    translateButton: string;
    listen: string;
    practiceSpeaking: string;
    explanationLanguage: string;
    themeLight: string;
    themeDark: string;
  }
> = {
  en: {
    brand: "SpeakMaster AI",
    navDashboard: "Dashboard",
    navTutor: "AI Tutor",
    navTopics: "Conversations",
    navClasses: "Daily Classes",
    navVocabulary: "Vocabulary",
    navTranslator: "Translator",
    startPractice: "Start Speaking",
    heroTitle: "Speak English with clarity and confidence",
    heroSubtitle:
      "Practice real-life English conversations with Teacher Ananya. Get instant grammar fixes, pronunciation coaching, and simple Hindi & Hinglish explanations.",
    statLearningDays: "Total Learning Days",
    statSpeakingTime: "Daily Speaking Time",
    statWordsLearned: "New Words Learned",
    statSpeakingScore: "Speaking Score",
    statCompletedLessons: "Completed Lessons",
    statCurrentLevel: "Current Level",
    daysUnit: "days",
    minsUnit: "min today",
    wordsUnit: "words",
    lessonsUnit: "lessons",
    outOf100: "/ 100",
    chooseLevel: "Select Your English Level",
    quickTopicsTitle: "Jump Into a Conversation",
    recentScoresTitle: "Speaking Score Progress",
    noScoresYet: "Complete your first spoken turn with Teacher Ananya to record your speaking score.",
    startFirstConversation: "Open AI Speaking Tutor",
    tutorTitle: "AI Speaking Studio",
    tutorSubtitle: "Speak into your mic or type in English, Hindi, or Hinglish. Teacher Ananya responds with natural English voice and coaching.",
    micStart: "Speak Now",
    micListening: "Listening... Tap to stop",
    micNotSupported: "Mic speech recognition is unavailable in this browser — type below anytime",
    typePlaceholder: "Speak with the mic or type here (English, Hindi, or Hinglish)...",
    sendButton: "Send",
    clearChat: "Reset Topic",
    autoVoice: "Auto Voice Reply",
    voiceSpeed: "Speed",
    coachingPanelTitle: "Live Coaching & Score",
    correctedSentence: "Corrected English",
    betterWays: "Natural Alternatives",
    hindiExplanation: "Hindi Explanation",
    hinglishExplanation: "Hinglish Explanation",
    pronunciationTip: "Pronunciation Coach",
    speakingScoreLabel: "Speaking Score",
    grammarLabel: "Grammar",
    vocabLabel: "Vocabulary",
    fluencyLabel: "Fluency",
    pronunciationLabel: "Pronunciation",
    helpfulPhrases: "Useful Phrases for This Topic",
    dailyClassesTitle: "Daily English Classes",
    dailyClassesSubtitle: "10-minute guided speaking class, daily sentences, clear Hindi grammar rules, and read-aloud practice.",
    tabTenMinClass: "10-Min Daily Class",
    tabDailySentences: "Daily Sentences",
    tabGrammar: "Grammar Lessons",
    tabReading: "Reading & Speaking",
    markComplete: "Mark Lesson Complete",
    completedLabel: "Completed",
    vocabularyTitle: "Daily Vocabulary Builder",
    vocabularySubtitle: "Learn 10 practical words daily with Hindi meanings, phonetic guides, and AI word lookup.",
    wordLookupPlaceholder: "Ask AI about any English word (e.g. 'confident', 'schedule')...",
    lookupButton: "Explain Word",
    markLearned: "Mark as Learned",
    learnedLabel: "Learned",
    translatorTitle: "Hindi & Hinglish to English Studio",
    translatorSubtitle: "Think in Hindi or Hinglish and learn how to say it naturally, formally, and casually in English.",
    hiToEn: "Hindi / Hinglish → English",
    enToHi: "English → Simple Hindi",
    translatePlaceholderHi: "Type in Hindi or Hinglish (e.g. 'Mujhe kal chhutti chahiye' or 'मैं अंग्रेजी सीखना चाहता हूँ')...",
    translatePlaceholderEn: "Type an English sentence to understand in simple Hindi...",
    translateButton: "Translate & Explain",
    listen: "Listen",
    practiceSpeaking: "Check My Pronunciation",
    explanationLanguage: "Feedback Style",
    themeLight: "Light",
    themeDark: "Dark",
  },
  hi: {
    brand: "SpeakMaster AI",
    navDashboard: "डैशबोर्ड",
    navTutor: "AI टीचर",
    navTopics: "बातचीत अभ्यास",
    navClasses: "दैनिक क्लास",
    navVocabulary: "शब्दावली",
    navTranslator: "अनुवादक",
    startPractice: "बोलना शुरू करें",
    heroTitle: "आत्मविश्वास के साथ इंग्लिश बोलना सीखें",
    heroSubtitle:
      "टीचर अनन्या के साथ रोज़मर्रा की इंग्लिश बातचीत का अभ्यास करें। तुरंत ग्रामर सुधार, उच्चारण टिप्स और आसान हिंदी व हिंग्लिश में समझें।",
    statLearningDays: "कुल सीखने के दिन",
    statSpeakingTime: "आज का बोलने का समय",
    statWordsLearned: "सीखे गए नए शब्द",
    statSpeakingScore: "स्पीकिंग स्कोर",
    statCompletedLessons: "पूर्ण किए गए पाठ",
    statCurrentLevel: "वर्तमान स्तर",
    daysUnit: "दिन",
    minsUnit: "मिनट आज",
    wordsUnit: "शब्द",
    lessonsUnit: "पाठ",
    outOf100: "/ 100",
    chooseLevel: "अपना इंग्लिश स्तर चुनें",
    quickTopicsTitle: "बातचीत का विषय चुनें",
    recentScoresTitle: "स्पीकिंग स्कोर प्रगति",
    noScoresYet: "अपना पहला स्कोर रिकॉर्ड करने के लिए AI टीचर से बातचीत शुरू करें।",
    startFirstConversation: "AI टीचर के साथ शुरू करें",
    tutorTitle: "AI स्पीकिंग स्टूडियो",
    tutorSubtitle: "माइक से बोलें या इंग्लिश, हिंदी या हिंग्लिश में लिखें। टीचर अनन्या इंग्लिश आवाज़ और हिंदी टिप्स के साथ जवाब देंगी।",
    micStart: "बोलने के लिए दबाएं",
    micListening: "सुन रहे हैं... रोकने के लिए दबाएं",
    micNotSupported: "इस ब्राउज़र में माइक स्पीच उपलब्ध नहीं है — नीचे टाइप करें",
    typePlaceholder: "माइक से बोलें या यहाँ लिखें (English, हिंदी या Hinglish)...",
    sendButton: "भेजें",
    clearChat: "नया अभ्यास",
    autoVoice: "ऑटो वॉइस जवाब",
    voiceSpeed: "गति",
    coachingPanelTitle: "लाइव कोचिंग और स्कोर",
    correctedSentence: "सही इंग्लिश वाक्य",
    betterWays: "बेहतर तरीके",
    hindiExplanation: "हिंदी में समझें",
    hinglishExplanation: "हिंग्लिश में समझें",
    pronunciationTip: "उच्चारण टिप्स",
    speakingScoreLabel: "स्पीकिंग स्कोर",
    grammarLabel: "ग्रामर",
    vocabLabel: "शब्दावली",
    fluencyLabel: "प्रवाह",
    pronunciationLabel: "उच्चारण",
    helpfulPhrases: "इस विषय के उपयोगी वाक्य",
    dailyClassesTitle: "दैनिक इंग्लिश क्लासेस",
    dailyClassesSubtitle: "10 मिनट की गाइडेड स्पीकिंग क्लास, दैनिक वाक्य, आसान ग्रामर और पढ़ने का अभ्यास।",
    tabTenMinClass: "10-मिनट क्लास",
    tabDailySentences: "दैनिक वाक्य",
    tabGrammar: "ग्रामर पाठ",
    tabReading: "पढ़ना और बोलना",
    markComplete: "पाठ पूर्ण करें",
    completedLabel: "पूर्ण हुआ",
    vocabularyTitle: "दैनिक शब्दावली (Vocabulary)",
    vocabularySubtitle: "हिंदी अर्थ, उच्चारण गाइड और AI शब्द खोज के साथ रोज़ 10 उपयोगी शब्द सीखें।",
    wordLookupPlaceholder: "कोई भी इंग्लिश शब्द पूछें (जैसे 'confident', 'schedule')...",
    lookupButton: "शब्द समझें",
    markLearned: "सीखा हुआ चिह्नित करें",
    learnedLabel: "सीख लिया",
    translatorTitle: "हिंदी / हिंग्लिश से इंग्लिश स्टूडियो",
    translatorSubtitle: "हिंदी या हिंग्लिश में सोचें और जानें कि उसे इंग्लिश में स्वाभाविक, फॉर्मल और कैज़ुअल तरीके से कैसे बोलें।",
    hiToEn: "हिंदी / हिंग्लिश → इंग्लिश",
    enToHi: "इंग्लिश → आसान हिंदी",
    translatePlaceholderHi: "हिंदी या हिंग्लिश में लिखें (जैसे 'मुझे कल छुट्टी चाहिए' या 'Kal meeting kitne baje hai')...",
    translatePlaceholderEn: "आसान हिंदी में समझने के लिए कोई इंग्लिश वाक्य लिखें...",
    translateButton: "अनुवाद और व्याख्या करें",
    listen: "सुनें",
    practiceSpeaking: "मेरा उच्चारण जांचें",
    explanationLanguage: "समझाने की भाषा",
    themeLight: "लाइट",
    themeDark: "डार्क",
  },
};
