import { Languages, Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ConversationTopics } from "./components/ConversationTopics";
import { DailyClasses } from "./components/DailyClasses";
import { Dashboard } from "./components/Dashboard";
import { SpeakingTutor } from "./components/SpeakingTutor";
import { TopBar } from "./components/TopBar";
import { TranslatorStudio } from "./components/TranslatorStudio";
import { VocabularyBuilder } from "./components/VocabularyBuilder";
import { CONVERSATION_TOPICS } from "./data/curriculum";
import { UI_COPY } from "./data/translations";
import { useProgress } from "./hooks/useProgress";
import { AppView } from "./types";

export default function App() {
  const {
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
  } = useProgress();

  const [activeView, setActiveView] = useState<AppView>("dashboard");
  const [selectedTopicId, setSelectedTopicId] = useState<string>(CONVERSATION_TOPICS[0].id);

  const copy = UI_COPY[progress.uiLanguage];

  const handleStartTopic = (topicId: string) => {
    setSelectedTopicId(topicId);
    setActiveView("tutor");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <TopBar
        activeView={activeView}
        onNavigate={setActiveView}
        uiLanguage={progress.uiLanguage}
      />

      {/* Workspace Preferences Bar (below TopBar) */}
      <div className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/60">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-4 text-slate-600 dark:text-slate-400">
            <span>
              {copy.statCurrentLevel}:{" "}
              <strong className="font-semibold text-slate-900 dark:text-white">{progress.currentLevel}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <div className="flex items-center gap-1.5">
              <span>{copy.explanationLanguage}:</span>
              <button
                type="button"
                onClick={() =>
                  setExplanationMode(progress.explanationMode === "hinglish" ? "hindi" : "hinglish")
                }
                className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
              >
                {progress.explanationMode === "hinglish" ? "Hinglish + हिंदी" : "Simple हिंदी"}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <div
              role="group"
              aria-label="Interface language"
              className="inline-flex items-center p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
            >
              <button
                type="button"
                onClick={() => setUiLanguage("en")}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  progress.uiLanguage === "en"
                    ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                <Languages className="w-3.5 h-3.5" />
                <span>English</span>
              </button>
              <button
                type="button"
                onClick={() => setUiLanguage("hi")}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  progress.uiLanguage === "hi"
                    ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                हिंदी
              </button>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle dark or light theme"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {progress.theme === "dark" ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span>{copy.themeLight}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{copy.themeDark}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeView === "dashboard" && (
              <Dashboard
                progress={progress}
                todaySeconds={todaySeconds}
                averageSpeakingScore={averageSpeakingScore}
                uiLanguage={progress.uiLanguage}
                onSelectLevel={setLevel}
                onNavigate={setActiveView}
                onStartTopic={handleStartTopic}
              />
            )}

            {activeView === "tutor" && (
              <SpeakingTutor
                selectedTopicId={selectedTopicId}
                onSelectTopic={setSelectedTopicId}
                level={progress.currentLevel}
                onChangeLevel={setLevel}
                uiLanguage={progress.uiLanguage}
                explanationMode={progress.explanationMode}
                savedMessages={progress.chatByTopic[selectedTopicId] || []}
                onSaveMessages={setTopicChat}
                onRecordScore={recordSpeakingScore}
                onAddSpeakingSeconds={addSpeakingSeconds}
              />
            )}

            {activeView === "topics" && (
              <ConversationTopics
                uiLanguage={progress.uiLanguage}
                currentLevel={progress.currentLevel}
                onStartTopic={handleStartTopic}
              />
            )}

            {activeView === "daily-classes" && (
              <DailyClasses
                level={progress.currentLevel}
                onChangeLevel={setLevel}
                uiLanguage={progress.uiLanguage}
                completedLessonIds={progress.completedLessonIds}
                onToggleComplete={toggleLessonComplete}
                onAddSpeakingSeconds={addSpeakingSeconds}
              />
            )}

            {activeView === "vocabulary" && (
              <VocabularyBuilder
                level={progress.currentLevel}
                onChangeLevel={setLevel}
                uiLanguage={progress.uiLanguage}
                learnedWordIds={progress.learnedWordIds}
                customWords={progress.customWords}
                onToggleLearned={toggleLearnedWord}
                onAddCustomWord={addCustomWord}
              />
            )}

            {activeView === "translator" && (
              <TranslatorStudio
                level={progress.currentLevel}
                uiLanguage={progress.uiLanguage}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-5">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p>
            SpeakMaster AI — {progress.uiLanguage === "hi" ? "दैनिक इंग्लिश बोलने का अभ्यास" : "Daily English Speaking Practice"}
          </p>
          <p>
            {progress.uiLanguage === "hi"
              ? "आपकी प्रगति आपके ब्राउज़र में सुरक्षित सहेजी जाती है।"
              : "Your learning progress is saved locally in your browser."}
          </p>
        </div>
      </footer>
    </div>
  );
}
