import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  DAILY_SENTENCES,
  DAILY_TEN_MIN_CLASSES,
  GRAMMAR_LESSONS,
  READING_PASSAGES,
} from "../data/curriculum";
import { LEVEL_LABELS, UI_COPY } from "../data/translations";
import { useSpeech } from "../hooks/useSpeech";
import { LearningLevel, ReadingEvaluationResult, UILanguage } from "../types";

interface DailyClassesProps {
  level: LearningLevel;
  onChangeLevel: (level: LearningLevel) => void;
  uiLanguage: UILanguage;
  completedLessonIds: string[];
  onToggleComplete: (lessonId: string) => void;
  onAddSpeakingSeconds: (seconds: number) => void;
}

type ClassTab = "ten-min" | "sentences" | "grammar" | "reading";
const LEVELS: LearningLevel[] = ["Beginner", "Elementary", "Intermediate", "Advanced"];

export function DailyClasses({
  level,
  onChangeLevel,
  uiLanguage,
  completedLessonIds,
  onToggleComplete,
  onAddSpeakingSeconds,
}: DailyClassesProps) {
  const copy = UI_COPY[uiLanguage];
  const [activeTab, setActiveTab] = useState<ClassTab>("ten-min");

  // 10-minute countdown timer
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(600);

  // Pronunciation / reading check state
  const [checkingTarget, setCheckingTarget] = useState<string | null>(null);
  const [spokenInput, setSpokenInput] = useState("");
  const [evalLoading, setEvalLoading] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [evalResult, setEvalResult] = useState<ReadingEvaluationResult | null>(null);

  // Grammar quiz answers
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const {
    isListening,
    interimTranscript,
    recognitionError,
    isSpeechRecognitionSupported,
    speak,
    startListening,
    stopListening,
  } = useSpeech();

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
      onAddSpeakingSeconds(1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, onAddSpeakingSeconds]);

  const dailyClass = useMemo(
    () => DAILY_TEN_MIN_CLASSES.find((c) => c.level === level) || DAILY_TEN_MIN_CLASSES[0],
    [level]
  );

  const levelSentences = useMemo(
    () => DAILY_SENTENCES.filter((s) => s.level === level),
    [level]
  );

  const grammarLesson = useMemo(
    () => GRAMMAR_LESSONS.find((g) => g.level === level) || GRAMMAR_LESSONS[0],
    [level]
  );

  const readingPassage = useMemo(
    () => READING_PASSAGES.find((r) => r.level === level) || READING_PASSAGES[0],
    [level]
  );

  const formatClock = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  const evaluateSpeech = async (targetSentence: string, spoken: string) => {
    if (!spoken.trim()) return;
    setEvalLoading(true);
    setEvalError(null);
    setEvalResult(null);

    try {
      const res = await fetch("/api/tutor/evaluate-reading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetSentence, spokenText: spoken, level }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not evaluate speech.");
      }
      setEvalResult(data as ReadingEvaluationResult);
      onAddSpeakingSeconds(15);
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : "Failed to evaluate pronunciation.");
    } finally {
      setEvalLoading(false);
    }
  };

  const startMicCheck = (targetSentence: string) => {
    setCheckingTarget(targetSentence);
    setEvalResult(null);
    setEvalError(null);
    if (isListening) {
      stopListening();
      return;
    }
    startListening({
      lang: "en-IN",
      onFinal: (spoken) => {
        setSpokenInput(spoken);
        void evaluateSpeech(targetSentence, spoken);
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header + Level Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {copy.dailyClassesTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {copy.dailyClassesSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                onChangeLevel(lvl);
                setEvalResult(null);
                setSpokenInput("");
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                level === lvl
                  ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              {LEVEL_LABELS[lvl].en}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {(
          [
            { id: "ten-min", label: copy.tabTenMinClass },
            { id: "sentences", label: copy.tabDailySentences },
            { id: "grammar", label: copy.tabGrammar },
            { id: "reading", label: copy.tabReading },
          ] as { id: ClassTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setEvalResult(null);
              setEvalError(null);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white"
                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: 10-Min Daily Class */}
      {activeTab === "ten-min" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                    {LEVEL_LABELS[level][uiLanguage]} · {dailyClass.durationMinutes} min
                  </p>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                    {uiLanguage === "hi" ? dailyClass.titleHi : dailyClass.titleEn}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleComplete(dailyClass.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    completedLessonIds.includes(dailyClass.id)
                      ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                      : "bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90"
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {completedLessonIds.includes(dailyClass.id) ? copy.completedLabel : copy.markComplete}
                  </span>
                </button>
              </div>

              {/* Step 1: Warm-up */}
              <div className="space-y-3">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  01. {uiLanguage === "hi" ? "वॉर्म-अप वाक्य (सुनें और दोहराएं)" : "Warm-up Phrases (Listen & Repeat)"}
                </h3>
                <div className="grid grid-cols-1 gap-3">
                  {dailyClass.warmupPhrases.map((p, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between gap-4"
                    >
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{p.english}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-300">{p.hindi}</p>
                        <p className="text-xs text-indigo-600 dark:text-indigo-400">{p.hinglishPronunciation}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speak(p.english)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 shrink-0"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{copy.listen}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step 2: Pattern */}
              <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  02. {uiLanguage === "hi" ? "मुख्य बोलने का पैटर्न" : "Core Speaking Pattern"}
                </h3>
                <div className="p-3.5 rounded-lg bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 font-mono text-xs sm:text-sm text-indigo-900 dark:text-indigo-200">
                  {dailyClass.speakingPattern.formula}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {dailyClass.speakingPattern.explanationHinglish}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {dailyClass.speakingPattern.explanationHindi}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {dailyClass.speakingPattern.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-slate-900 dark:text-white">{ex.english}</p>
                        <button
                          type="button"
                          onClick={() => speak(ex.english)}
                          aria-label="Listen example"
                          className="text-indigo-600 dark:text-indigo-400 shrink-0"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{ex.hindi}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step 3: Speak Aloud Challenge */}
              <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  03. {uiLanguage === "hi" ? "बोलने का अभ्यास (Mic Check)" : "Speak-Aloud Challenge"}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">{dailyClass.practicePrompt}</p>
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 space-y-3">
                  <p className="text-base font-semibold text-slate-900 dark:text-white">
                    “{dailyClass.practiceTargetSentence}”
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {dailyClass.practiceTargetHindi}
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => speak(dailyClass.practiceTargetSentence)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200"
                    >
                      <Volume2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>{copy.listen}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => startMicCheck(dailyClass.practiceTargetSentence)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-all ${
                        isListening && checkingTarget === dailyClass.practiceTargetSentence
                          ? "bg-rose-600 hover:bg-rose-700"
                          : "bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700"
                      }`}
                    >
                      {isListening && checkingTarget === dailyClass.practiceTargetSentence ? (
                        <MicOff className="w-4 h-4" />
                      ) : (
                        <Mic className="w-4 h-4" />
                      )}
                      <span>
                        {isListening && checkingTarget === dailyClass.practiceTargetSentence
                          ? "Stop Listening"
                          : copy.practiceSpeaking}
                      </span>
                    </button>
                  </div>

                  {!isSpeechRecognitionSupported && (
                    <div className="flex items-center gap-2 pt-2">
                      <input
                        type="text"
                        value={spokenInput}
                        onChange={(e) => setSpokenInput(e.target.value)}
                        placeholder="Type the sentence above to test..."
                        className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => void evaluateSpeech(dailyClass.practiceTargetSentence, spokenInput)}
                        className="px-3 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white"
                      >
                        Check
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: 10-Min Timer + Live Pronunciation Evaluation */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>{uiLanguage === "hi" ? "10-मिनट क्लास टाइमर" : "10-Minute Focus Timer"}</span>
                </h3>
                <span className="font-mono text-2xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                  {formatClock(secondsRemaining)}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {uiLanguage === "hi"
                  ? "टाइमर चालू करने पर आपका बोलने का समय अपने आप डैशबोर्ड में जुड़ता है।"
                  : "Running this timer automatically logs your daily speaking minutes on your dashboard."}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTimerRunning((p) => !p)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600"
                >
                  {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{timerRunning ? "Pause" : "Start Class Timer"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsRemaining(600);
                  }}
                  aria-label="Reset timer"
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <EvaluationCard
              isListening={isListening}
              interimTranscript={interimTranscript}
              spokenInput={spokenInput}
              evalLoading={evalLoading}
              evalError={evalError || recognitionError}
              evalResult={evalResult}
              uiLanguage={uiLanguage}
            />
          </aside>
        </div>
      )}

      {/* TAB 2: Daily Sentences */}
      {activeTab === "sentences" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-3">
            {levelSentences.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{item.context}</span>
                  <span>{item.level}</span>
                </div>
                <p className="text-base font-bold text-slate-900 dark:text-white">{item.english}</p>
                <p className="text-sm text-slate-700 dark:text-slate-300">{item.hindi}</p>
                <p className="text-xs text-indigo-600 dark:text-indigo-400">{item.hinglishNote}</p>
                <div className="pt-2 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => speak(item.english)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>{copy.listen}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startMicCheck(item.english)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      isListening && checkingTarget === item.english
                        ? "bg-rose-600 text-white"
                        : "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60"
                    }`}
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>
                      {isListening && checkingTarget === item.english ? "Listening..." : copy.practiceSpeaking}
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
          <aside className="lg:col-span-4">
            <EvaluationCard
              isListening={isListening}
              interimTranscript={interimTranscript}
              spokenInput={spokenInput}
              evalLoading={evalLoading}
              evalError={evalError || recognitionError}
              evalResult={evalResult}
              uiLanguage={uiLanguage}
            />
          </aside>
        </div>
      )}

      {/* TAB 3: Grammar Lessons */}
      {activeTab === "grammar" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                  {grammarLesson.level} Grammar
                </span>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {uiLanguage === "hi" ? grammarLesson.titleHi : grammarLesson.titleEn}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onToggleComplete(grammarLesson.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                  completedLessonIds.includes(grammarLesson.id)
                    ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                    : "bg-slate-900 dark:bg-white text-white dark:text-slate-900"
                }`}
              >
                <Check className="w-4 h-4" />
                <span>
                  {completedLessonIds.includes(grammarLesson.id) ? copy.completedLabel : copy.markComplete}
                </span>
              </button>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {uiLanguage === "hi" ? "हिंग्लिश में आसान नियम" : "Simple Hinglish Rule"}
              </h3>
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 rounded-lg p-3.5">
                {grammarLesson.ruleHinglish}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {uiLanguage === "hi" ? "हिंदी व्याख्या" : "Hindi Explanation"}
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {grammarLesson.ruleHindi}
              </p>
            </div>

            <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {uiLanguage === "hi" ? "उदाहरण (Examples)" : "Examples"}
              </h3>
              {grammarLesson.examples.map((ex, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{ex.english}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{ex.hindi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speak(ex.english)}
                    className="p-2 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 shrink-0"
                    aria-label="Listen example"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Grammar Quiz */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {uiLanguage === "hi" ? "त्वरित अभ्यास (Quick Quiz)" : "Quick Grammar Check"}
            </h3>
            <div className="space-y-5">
              {grammarLesson.quiz.map((q, qIdx) => {
                const key = `${grammarLesson.id}-${qIdx}`;
                const selected = quizAnswers[key];
                const isCorrect = selected === q.correctIndex;

                return (
                  <div key={key} className="space-y-2.5 pb-4 border-b last:border-b-0 border-slate-100 dark:border-slate-800">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {q.options.map((opt, optIdx) => {
                        const isPicked = selected === optIdx;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [key]: optIdx }))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                              isPicked
                                ? optIdx === q.correctIndex
                                  ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 text-emerald-700 dark:text-emerald-300"
                                  : "bg-rose-50 dark:bg-rose-950/60 border-rose-400 text-rose-700 dark:text-rose-300"
                                : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {selected !== undefined && (
                      <p
                        className={`text-xs leading-relaxed ${
                          isCorrect ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"
                        }`}
                      >
                        {isCorrect ? "Correct! " : "Try again — "}
                        {q.explanationHinglish}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Reading & Speaking */}
      {activeTab === "reading" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                  {readingPassage.level} Reading Practice
                </span>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {uiLanguage === "hi" ? readingPassage.titleHi : readingPassage.titleEn}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onToggleComplete(readingPassage.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                  completedLessonIds.includes(readingPassage.id)
                    ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                    : "bg-slate-900 dark:bg-white text-white dark:text-slate-900"
                }`}
              >
                <Check className="w-4 h-4" />
                <span>
                  {completedLessonIds.includes(readingPassage.id) ? copy.completedLabel : copy.markComplete}
                </span>
              </button>
            </div>

            <p className="text-lg leading-relaxed text-slate-900 dark:text-slate-100 font-medium">
              {readingPassage.passage}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => speak(readingPassage.passage, { rate: 0.85 })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Volume2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>{uiLanguage === "hi" ? "धीमी गति में सुनें (0.85x)" : "Listen Slowly (0.85x)"}</span>
              </button>

              <button
                type="button"
                onClick={() => speak(readingPassage.passage, { rate: 1.0 })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Volume2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>{uiLanguage === "hi" ? "सामान्य गति (1.0x)" : "Normal Speed (1.0x)"}</span>
              </button>

              <button
                type="button"
                onClick={() => startMicCheck(readingPassage.passage)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-all ${
                  isListening && checkingTarget === readingPassage.passage
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700"
                }`}
              >
                {isListening && checkingTarget === readingPassage.passage ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
                <span>
                  {isListening && checkingTarget === readingPassage.passage
                    ? "Stop Reading"
                    : uiLanguage === "hi"
                    ? "ज़ोर से पढ़कर जांचें"
                    : "Read Aloud & Score"}
                </span>
              </button>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {uiLanguage === "hi" ? "हिंदी सारांश" : "Hindi Meaning"}
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {readingPassage.hindiSummary}
              </p>

              <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs">
                {readingPassage.keyWords.map((kw) => (
                  <div key={kw.word} className="text-slate-700 dark:text-slate-300">
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">{kw.word}</span>
                    <span> — {kw.hindi}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <EvaluationCard
              isListening={isListening}
              interimTranscript={interimTranscript}
              spokenInput={spokenInput}
              evalLoading={evalLoading}
              evalError={evalError || recognitionError}
              evalResult={evalResult}
              uiLanguage={uiLanguage}
            />
          </aside>
        </div>
      )}
    </div>
  );
}

function EvaluationCard({
  isListening,
  interimTranscript,
  spokenInput,
  evalLoading,
  evalError,
  evalResult,
  uiLanguage,
}: {
  isListening: boolean;
  interimTranscript: string;
  spokenInput: string;
  evalLoading: boolean;
  evalError: string | null;
  evalResult: ReadingEvaluationResult | null;
  uiLanguage: UILanguage;
}) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
        {uiLanguage === "hi" ? "उच्चारण और प्रवाह रिपोर्ट" : "Pronunciation Feedback"}
      </h3>

      {isListening && (
        <div className="p-3 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-700 dark:text-indigo-300">
          {interimTranscript || (uiLanguage === "hi" ? "माइक सुन रहा है... साफ बोलें" : "Listening... speak clearly")}
        </div>
      )}

      {evalError && (
        <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{evalError}</span>
        </div>
      )}

      {evalLoading && (
        <div className="py-6 flex items-center justify-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
          <span>Analyzing pronunciation...</span>
        </div>
      )}

      {!evalLoading && evalResult ? (
        <div className="space-y-4">
          <div className="flex items-baseline justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {evalResult.matchedWordsRatio}
            </span>
            <span className="font-mono text-2xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
              {evalResult.score}
              <span className="text-sm font-normal text-slate-400"> / 100</span>
            </span>
          </div>

          {spokenInput && (
            <div className="text-xs text-slate-600 dark:text-slate-400">
              <span className="font-semibold">You said: </span>“{spokenInput}”
            </div>
          )}

          <div className="space-y-1.5">
            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              {evalResult.feedbackHinglish}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {evalResult.feedbackHindi}
            </p>
          </div>

          {evalResult.focusWords?.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Focus Words</p>
              {evalResult.focusWords.map((fw, idx) => (
                <div key={idx} className="text-xs text-slate-700 dark:text-slate-300">
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">{fw.word}:</span> {fw.tip}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        !evalLoading && (
          <div className="py-4 text-xs text-slate-500 dark:text-slate-400 leading-relaxed flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
            <span>
              {uiLanguage === "hi"
                ? "किसी भी वाक्य या पैराग्राफ के नीचे 'माइक' बटन दबाकर बोलें। AI आपके उच्चारण की जांच करेगा।"
                : "Tap the microphone button on any sentence or passage above and read aloud to get your accuracy score and pronunciation tips."}
            </span>
          </div>
        )
      )}
    </div>
  );
}
