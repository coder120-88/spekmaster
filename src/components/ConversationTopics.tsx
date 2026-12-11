import { ArrowRight, MessageSquare, Volume2 } from "lucide-react";
import { useState } from "react";
import { CONVERSATION_TOPICS } from "../data/curriculum";
import { LEVEL_LABELS, UI_COPY } from "../data/translations";
import { useSpeech } from "../hooks/useSpeech";
import { LearningLevel, UILanguage } from "../types";

interface ConversationTopicsProps {
  uiLanguage: UILanguage;
  currentLevel: LearningLevel;
  onStartTopic: (topicId: string) => void;
}

const LEVELS: ("All" | LearningLevel)[] = ["All", "Beginner", "Elementary", "Intermediate", "Advanced"];

export function ConversationTopics({ uiLanguage, currentLevel, onStartTopic }: ConversationTopicsProps) {
  const copy = UI_COPY[uiLanguage];
  const [filterLevel, setFilterLevel] = useState<"All" | LearningLevel>("All");
  const { speak } = useSpeech();

  const filtered =
    filterLevel === "All"
      ? CONVERSATION_TOPICS
      : CONVERSATION_TOPICS.filter((t) => t.recommendedLevel === filterLevel);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {uiLanguage === "hi" ? "वास्तविक जीवन बातचीत अभ्यास" : "Real-Life Conversation Practice"}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {uiLanguage === "hi"
              ? `अपनी पसंद का विषय चुनें और AI टीचर अनन्या के साथ बोलने का अभ्यास करें। आपका वर्तमान स्तर: ${LEVEL_LABELS[currentLevel].hi}`
              : `Choose a practical scenario to roleplay with Teacher Ananya. Your current level is ${currentLevel}.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setFilterLevel(lvl)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filterLevel === lvl
                  ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              {lvl === "All" ? (uiLanguage === "hi" ? "सभी विषय" : "All Topics") : lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {filtered.map((topic) => (
          <article
            key={topic.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{topic.recommendedLevel}</span>
                <span aria-hidden="true">·</span>
                <span>{topic.phrases.length} phrases</span>
              </div>

              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {uiLanguage === "hi" ? topic.titleHi : topic.titleEn}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {uiLanguage === "hi" ? topic.titleEn : topic.titleHi}
                </p>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {uiLanguage === "hi" ? topic.descriptionHi : topic.descriptionEn}
              </p>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {uiLanguage === "hi" ? "शुरुआती वाक्य:" : "Opening line:"}
                  </span>
                  <button
                    type="button"
                    onClick={() => speak(topic.starterEnglish)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{copy.listen}</span>
                  </button>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 italic">“{topic.starterEnglish}”</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onStartTopic(topic.id)}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 transition-all whitespace-nowrap"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{uiLanguage === "hi" ? "बातचीत शुरू करें" : "Practice Conversation"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
