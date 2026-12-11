import { useCallback, useEffect, useState } from "react";
import { ChatMessage, ExplanationMode, LearningLevel, ProgressState, ScoreRecord, UILanguage, VocabWord } from "../types";

const STORAGE_KEY = "speakmaster_ai_progress_v1";

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getDefaultState(): ProgressState {
  const today = getTodayKey();
  return {
    currentLevel: "Beginner",
    uiLanguage: "en",
    explanationMode: "hinglish",
    theme: "light",
    activeDates: [today],
    dailySpeakingSecondsByDate: { [today]: 0 },
    learnedWordIds: [],
    customWords: [],
    completedLessonIds: [],
    speakingScores: [],
    chatByTopic: {},
  };
}

function loadState(): ProgressState {
  if (typeof window === "undefined") return getDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    const today = getTodayKey();
    const activeDates = Array.isArray(parsed.activeDates) ? parsed.activeDates : [today];
    if (!activeDates.includes(today)) {
      activeDates.push(today);
    }
    return {
      ...getDefaultState(),
      ...parsed,
      activeDates,
    };
  } catch {
    return getDefaultState();
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(loadState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    const root = document.documentElement;
    if (progress.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [progress.theme]);

  const setLevel = useCallback((currentLevel: LearningLevel) => {
    setProgress((prev) => ({ ...prev, currentLevel }));
  }, []);

  const setUiLanguage = useCallback((uiLanguage: UILanguage) => {
    setProgress((prev) => ({ ...prev, uiLanguage }));
  }, []);

  const setExplanationMode = useCallback((explanationMode: ExplanationMode) => {
    setProgress((prev) => ({ ...prev, explanationMode }));
  }, []);

  const toggleTheme = useCallback(() => {
    setProgress((prev) => ({ ...prev, theme: prev.theme === "dark" ? "light" : "dark" }));
  }, []);

  const addSpeakingSeconds = useCallback((seconds: number) => {
    if (seconds <= 0) return;
    const today = getTodayKey();
    setProgress((prev) => ({
      ...prev,
      activeDates: prev.activeDates.includes(today) ? prev.activeDates : [...prev.activeDates, today],
      dailySpeakingSecondsByDate: {
        ...prev.dailySpeakingSecondsByDate,
        [today]: (prev.dailySpeakingSecondsByDate[today] || 0) + seconds,
      },
    }));
  }, []);

  const toggleLearnedWord = useCallback((wordId: string) => {
    setProgress((prev) => {
      const exists = prev.learnedWordIds.includes(wordId);
      return {
        ...prev,
        learnedWordIds: exists
          ? prev.learnedWordIds.filter((id) => id !== wordId)
          : [...prev.learnedWordIds, wordId],
      };
    });
  }, []);

  const addCustomWord = useCallback((word: VocabWord) => {
    setProgress((prev) => {
      const exists = prev.customWords.some((w) => w.word.toLowerCase() === word.word.toLowerCase());
      const nextCustom = exists ? prev.customWords : [word, ...prev.customWords];
      const nextLearned = prev.learnedWordIds.includes(word.id)
        ? prev.learnedWordIds
        : [...prev.learnedWordIds, word.id];
      return {
        ...prev,
        customWords: nextCustom,
        learnedWordIds: nextLearned,
      };
    });
  }, []);

  const toggleLessonComplete = useCallback((lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.completedLessonIds.includes(lessonId);
      return {
        ...prev,
        completedLessonIds: exists
          ? prev.completedLessonIds.filter((id) => id !== lessonId)
          : [...prev.completedLessonIds, lessonId],
      };
    });
  }, []);

  const recordSpeakingScore = useCallback((record: Omit<ScoreRecord, "date">) => {
    const today = getTodayKey();
    setProgress((prev) => ({
      ...prev,
      speakingScores: [...prev.speakingScores, { ...record, date: today }].slice(-40),
    }));
  }, []);

  const setTopicChat = useCallback((topicId: string, messages: ChatMessage[]) => {
    setProgress((prev) => ({
      ...prev,
      chatByTopic: {
        ...prev.chatByTopic,
        [topicId]: messages.slice(-30),
      },
    }));
  }, []);

  const todayKey = getTodayKey();
  const todaySeconds = progress.dailySpeakingSecondsByDate[todayKey] || 0;
  const averageSpeakingScore =
    progress.speakingScores.length > 0
      ? Math.round(
          progress.speakingScores.reduce((acc, item) => acc + item.score, 0) /
            progress.speakingScores.length
        )
      : 0;

  return {
    progress,
    todaySeconds,
    averageSpeakingScore,
    setLevel,
    setUiLanguage,
    setExplanationMode,
    toggleTheme,
    addSpeakingSeconds,
    toggleLearnedWord,
    addCustomWord,
    toggleLessonComplete,
    recordSpeakingScore,
    setTopicChat,
  };
}
