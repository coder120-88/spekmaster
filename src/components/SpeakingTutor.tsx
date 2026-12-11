import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CONVERSATION_TOPICS } from "../data/curriculum";
import { LEVEL_LABELS, UI_COPY } from "../data/translations";
import { useSpeech } from "../hooks/useSpeech";
import {
  ChatMessage,
  ExplanationMode,
  LearningLevel,
  ScoreRecord,
  TutorCoachingFeedback,
  UILanguage,
} from "../types";

interface SpeakingTutorProps {
  selectedTopicId: string;
  onSelectTopic: (topicId: string) => void;
  level: LearningLevel;
  onChangeLevel: (level: LearningLevel) => void;
  uiLanguage: UILanguage;
  explanationMode: ExplanationMode;
  savedMessages: ChatMessage[];
  onSaveMessages: (topicId: string, messages: ChatMessage[]) => void;
  onRecordScore: (record: Omit<ScoreRecord, "date">) => void;
  onAddSpeakingSeconds: (seconds: number) => void;
}

const TUTOR_AVATAR_URL = "/src/assets/images/tutor_avatar_1796730221413.jpg";
const LEVELS: LearningLevel[] = ["Beginner", "Elementary", "Intermediate", "Advanced"];

export function SpeakingTutor({
  selectedTopicId,
  onSelectTopic,
  level,
  onChangeLevel,
  uiLanguage,
  explanationMode,
  savedMessages,
  onSaveMessages,
  onRecordScore,
  onAddSpeakingSeconds,
}: SpeakingTutorProps) {
  const copy = UI_COPY[uiLanguage];
  const topic = useMemo(
    () => CONVERSATION_TOPICS.find((t) => t.id === selectedTopicId) || CONVERSATION_TOPICS[0],
    [selectedTopicId]
  );

  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [showHindiMap, setShowHindiMap] = useState<Record<string, boolean>>({});
  const [rightTab, setRightTab] = useState<"coaching" | "phrases">("coaching");
  const [avatarError, setAvatarError] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const {
    isSpeaking,
    isListening,
    interimTranscript,
    recognitionError,
    setRecognitionError,
    voiceSpeed,
    setVoiceSpeed,
    isSpeechRecognitionSupported,
    speak,
    stopSpeaking,
    startListening,
    stopListening,
  } = useSpeech();

  const messages: ChatMessage[] = useMemo(() => {
    if (savedMessages && savedMessages.length > 0) {
      return savedMessages;
    }
    return [
      {
        id: `starter-${topic.id}`,
        role: "assistant",
        text: topic.starterEnglish,
        hindiTranslation: topic.starterHindi,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ];
  }, [savedMessages, topic]);

  const latestFeedback: TutorCoachingFeedback | null = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].feedback) {
        return messages[i].feedback || null;
      }
    }
    return null;
  }, [messages]);

  // Track active study time while inside the Speaking Studio
  useEffect(() => {
    const interval = window.setInterval(() => {
      onAddSpeakingSeconds(5);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [onAddSpeakingSeconds]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isSending]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    setApiError(null);
    setRecognitionError(null);
    setInputText("");

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const nextMessages = [...messages, userMsg];
    onSaveMessages(topic.id, nextMessages);
    setIsSending(true);

    try {
      const response = await fetch("/api/tutor/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: nextMessages.map((m) => ({ role: m.role, text: m.text })),
          level,
          topic: topic.titleEn,
          explanationMode,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to reach AI teacher right now.");
      }

      const feedback = data as TutorCoachingFeedback;

      // Update user message with score + append assistant message
      const updatedWithScore = nextMessages.map((m) =>
        m.id === userMsg.id ? { ...m, feedback } : m
      );

      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        text: feedback.replyEnglish,
        hindiTranslation: feedback.replyHindi,
        feedback,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      const finalMessages = [...updatedWithScore, assistantMsg];
      onSaveMessages(topic.id, finalMessages);

      onRecordScore({
        topic: topic.titleEn,
        score: feedback.speakingScore,
        grammar: feedback.scoreBreakdown.grammar,
        vocabulary: feedback.scoreBreakdown.vocabulary,
        fluency: feedback.scoreBreakdown.fluency,
        pronunciation: feedback.scoreBreakdown.pronunciation,
      });

      setRightTab("coaching");

      if (autoSpeak) {
        speak(feedback.replyEnglish);
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Failed to get response from AI tutor.");
    } finally {
      setIsSending(false);
    }
  };

  const handleToggleMic = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening({
        lang: "en-IN",
        onFinal: (spoken) => {
          setInputText(spoken);
          void sendMessage(spoken);
        },
      });
    }
  };

  const handleResetTopic = () => {
    stopSpeaking();
    stopListening();
    setApiError(null);
    onSaveMessages(topic.id, []);
  };

  const toggleHindiForMessage = (id: string) => {
    setShowHindiMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Studio Controls Strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          {!avatarError ? (
            <img
              src={TUTOR_AVATAR_URL}
              alt="Teacher Ananya"
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white font-display font-bold flex items-center justify-center shrink-0">
              TA
            </div>
          )}
          <div className="min-w-0">
            <h1 className="font-display text-lg font-bold text-slate-900 dark:text-white truncate">
              {copy.tutorTitle} · Teacher Ananya
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 truncate">
              {uiLanguage === "hi" ? topic.titleHi : topic.titleEn} · {LEVEL_LABELS[level][uiLanguage]}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="sr-only" htmlFor="topic-select">
            Topic
          </label>
          <select
            id="topic-select"
            value={topic.id}
            onChange={(e) => {
              stopSpeaking();
              onSelectTopic(e.target.value);
            }}
            className="px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {CONVERSATION_TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                {uiLanguage === "hi" ? t.titleHi : t.titleEn}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="tutor-level-select">
            Level
          </label>
          <select
            id="tutor-level-select"
            value={level}
            onChange={(e) => onChangeLevel(e.target.value as LearningLevel)}
            className="px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {LEVEL_LABELS[lvl][uiLanguage]}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{copy.voiceSpeed}</span>
            <select
              aria-label="Voice speed"
              value={voiceSpeed}
              onChange={(e) => setVoiceSpeed(Number(e.target.value))}
              className="text-xs font-semibold bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none tabular-nums"
            >
              <option value={0.8}>0.8x</option>
              <option value={0.95}>1.0x</option>
              <option value={1.15}>1.15x</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              if (autoSpeak && isSpeaking) stopSpeaking();
              setAutoSpeak((prev) => !prev);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              autoSpeak
                ? "border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400"
            }`}
          >
            {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{copy.autoVoice}</span>
          </button>

          <button
            type="button"
            onClick={handleResetTopic}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{copy.clearChat}</span>
          </button>
        </div>
      </div>

      {/* Main Split Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Conversation Area (Left 7 cols) */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col min-h-[540px] max-h-[680px]">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {copy.tutorSubtitle}
            </p>
            {isSpeaking && (
              <button
                type="button"
                onClick={stopSpeaking}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 rounded-md whitespace-nowrap shrink-0"
              >
                <VolumeX className="w-3.5 h-3.5" />
                <span>Stop Audio</span>
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              const showHindi = showHindiMap[msg.id] ?? (level === "Beginner" || uiLanguage === "hi");

              return (
                <div key={msg.id} className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
                  <div
                    className={`max-w-[88%] rounded-xl px-4 py-3 border ${
                      isUser
                        ? "bg-gradient-to-br from-blue-600 to-violet-600 text-white border-transparent"
                        : "bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <p className="text-[15px] leading-relaxed">{msg.text}</p>

                    {!isUser && msg.hindiTranslation && showHindi && (
                      <p className="mt-2 pt-2 border-t border-slate-200/80 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {msg.hindiTranslation}
                      </p>
                    )}

                    <div className="mt-2.5 flex items-center justify-between gap-4 text-xs">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => speak(msg.text)}
                          className={`inline-flex items-center gap-1 font-medium transition-opacity hover:opacity-80 ${
                            isUser ? "text-blue-100" : "text-indigo-600 dark:text-indigo-400"
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>{copy.listen}</span>
                        </button>

                        {!isUser && msg.hindiTranslation && (
                          <button
                            type="button"
                            onClick={() => toggleHindiForMessage(msg.id)}
                            className="font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                          >
                            {showHindi ? "Hide हिंदी" : "हिंदी अर्थ"}
                          </button>
                        )}
                      </div>

                      <span className={`tabular-nums ${isUser ? "text-blue-100" : "text-slate-400 dark:text-slate-500"}`}>
                        {msg.feedback && isUser ? `${msg.feedback.speakingScore}/100 · ` : ""}
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300">
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-600 dark:text-indigo-400" />
                  <span>Teacher Ananya is preparing feedback...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Errors */}
          {(apiError || recognitionError) && (
            <div className="mx-5 mb-3 px-3.5 py-2.5 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{apiError || recognitionError}</span>
            </div>
          )}

          {/* Live interim voice preview */}
          {isListening && (
            <div className="mx-5 mb-2 px-3.5 py-2 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 text-xs text-indigo-700 dark:text-indigo-300">
              {interimTranscript ? `"${interimTranscript}"` : copy.micListening}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(inputText);
            }}
            className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5"
          >
            {!isSpeechRecognitionSupported && (
              <p className="text-xs text-amber-700 dark:text-amber-400">{copy.micNotSupported}</p>
            )}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleMic}
                disabled={isSending}
                aria-label={isListening ? copy.micListening : copy.micStart}
                className={`inline-flex items-center justify-center gap-2 px-4 h-11 rounded-lg font-semibold text-sm transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  isListening
                    ? "bg-rose-600 hover:bg-rose-700 text-white"
                    : "bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/70"
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span className="hidden sm:inline">{isListening ? "Stop" : copy.micStart}</span>
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={copy.typePlaceholder}
                disabled={isSending}
                className="flex-1 h-11 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <button
                type="submit"
                disabled={isSending || !inputText.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-4 h-11 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">{copy.sendButton}</span>
              </button>
            </div>
          </form>
        </section>

        {/* Coaching & Phrases Panel (Right 5 cols) */}
        <aside className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col min-h-[540px] max-h-[680px]">
          <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 bg-slate-50/70 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setRightTab("coaching")}
              className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                rightTab === "coaching"
                  ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200 dark:border-slate-700"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              {copy.coachingPanelTitle}
            </button>
            <button
              type="button"
              onClick={() => setRightTab("phrases")}
              className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                rightTab === "phrases"
                  ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200 dark:border-slate-700"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              {copy.helpfulPhrases}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {rightTab === "coaching" ? (
              latestFeedback ? (
                <>
                  {/* Score Card */}
                  <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-baseline justify-between mb-3">
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        {copy.speakingScoreLabel}
                      </span>
                      <span className="font-mono text-2xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                        {latestFeedback.speakingScore}
                        <span className="text-sm font-normal text-slate-400"> / 100</span>
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      {[
                        { label: copy.grammarLabel, val: latestFeedback.scoreBreakdown.grammar },
                        { label: copy.vocabLabel, val: latestFeedback.scoreBreakdown.vocabulary },
                        { label: copy.fluencyLabel, val: latestFeedback.scoreBreakdown.fluency },
                        { label: copy.pronunciationLabel, val: latestFeedback.scoreBreakdown.pronunciation },
                      ].map((item) => (
                        <div key={item.label} className="space-y-1">
                          <div className="flex justify-between text-slate-600 dark:text-slate-400">
                            <span>{item.label}</span>
                            <span className="font-mono font-semibold text-slate-900 dark:text-slate-200 tabular-nums">
                              {item.val}%
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600"
                              style={{ width: `${Math.min(100, Math.max(0, item.val))}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Corrected Sentence */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>{copy.correctedSentence}</span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => speak(latestFeedback.correctedSentence)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{copy.listen}</span>
                      </button>
                    </div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
                      {latestFeedback.correctedSentence}
                    </p>
                  </div>

                  {/* Explanations in Hindi / Hinglish */}
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {explanationMode === "hindi" ? copy.hindiExplanation : copy.hinglishExplanation}
                      </h3>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {explanationMode === "hindi"
                          ? latestFeedback.mistakeExplanationHindi
                          : latestFeedback.mistakeExplanationHinglish}
                      </p>
                    </div>

                    {explanationMode === "hinglish" && (
                      <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {copy.hindiExplanation}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {latestFeedback.mistakeExplanationHindi}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Better Alternatives */}
                  {latestFeedback.betterAlternatives?.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                      <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {copy.betterWays}
                      </h3>
                      <ul className="space-y-2">
                        {latestFeedback.betterAlternatives.map((alt, idx) => (
                          <li
                            key={idx}
                            className="flex items-start justify-between gap-2 text-sm text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5"
                          >
                            <span>{alt}</span>
                            <button
                              type="button"
                              onClick={() => speak(alt)}
                              aria-label={`Listen to alternative ${idx + 1}`}
                              className="p-1 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 rounded shrink-0"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Pronunciation Tips */}
                  <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {copy.pronunciationTip}
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {latestFeedback.pronunciationTips}
                    </p>
                  </div>
                </>
              ) : (
                <div className="py-10 text-center space-y-3">
                  <BookOpen className="w-8 h-8 mx-auto text-indigo-500 dark:text-indigo-400" />
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {uiLanguage === "hi"
                      ? "पहला वाक्य बोलकर या लिखकर शुरू करें"
                      : "Say or type your first reply"}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xs mx-auto leading-relaxed">
                    {uiLanguage === "hi"
                      ? "आप हिंदी, हिंग्लिश या इंग्लिश में जवाब दे सकते हैं। टीचर अनन्या आपको सही वाक्य, उच्चारण और स्कोर देंगी।"
                      : "You can reply in English, Hindi, or Hinglish. Teacher Ananya will give your speaking score, grammar fix, and pronunciation tips here."}
                  </p>
                  <button
                    type="button"
                    onClick={() => setRightTab("phrases")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors"
                  >
                    <span>{copy.helpfulPhrases}</span>
                  </button>
                </div>
              )
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {uiLanguage === "hi"
                    ? "सुनने के लिए स्पीकर दबाएं या चैट में उपयोग करने के लिए वाक्य पर क्लिक करें:"
                    : "Tap Listen to hear pronunciation, or click Use to reply with a phrase:"}
                </p>
                {topic.phrases.map((phrase, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 space-y-1.5"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{phrase.english}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{phrase.hindi}</p>
                    <p className="text-xs text-indigo-600 dark:text-indigo-400">{phrase.hinglishPronunciation}</p>
                    <div className="pt-1.5 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => speak(phrase.english)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{copy.listen}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setInputText(phrase.english)}
                        className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:underline"
                      >
                        {uiLanguage === "hi" ? "टाइप बॉक्स में डालें" : "Use in reply"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
