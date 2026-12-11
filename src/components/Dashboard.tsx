import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Clock,
  GraduationCap,
  MessageSquare,
  Mic,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { CONVERSATION_TOPICS } from "../data/curriculum";
import { LEVEL_LABELS, UI_COPY } from "../data/translations";
import { AppView, LearningLevel, ProgressState, UILanguage } from "../types";

interface DashboardProps {
  progress: ProgressState;
  todaySeconds: number;
  averageSpeakingScore: number;
  uiLanguage: UILanguage;
  onSelectLevel: (level: LearningLevel) => void;
  onNavigate: (view: AppView) => void;
  onStartTopic: (topicId: string) => void;
}

const HERO_IMAGE_URL = "/src/assets/images/study_desk_hero_1796730223152.jpg";
const LEVELS: LearningLevel[] = ["Beginner", "Elementary", "Intermediate", "Advanced"];

export function Dashboard({
  progress,
  todaySeconds,
  averageSpeakingScore,
  uiLanguage,
  onSelectLevel,
  onNavigate,
  onStartTopic,
}: DashboardProps) {
  const copy = UI_COPY[uiLanguage];
  const [heroImgError, setHeroImgError] = useState(false);

  const todayMinutesDisplay =
    todaySeconds >= 60
      ? `${Math.floor(todaySeconds / 60)}`
      : todaySeconds > 0
      ? `0.${Math.floor((todaySeconds / 60) * 10)}`
      : "0";

  const kpis = [
    {
      label: copy.statLearningDays,
      value: `${progress.activeDates.length}`,
      unit: copy.daysUnit,
      icon: Calendar,
    },
    {
      label: copy.statSpeakingTime,
      value: todayMinutesDisplay,
      unit: copy.minsUnit,
      icon: Clock,
    },
    {
      label: copy.statWordsLearned,
      value: `${progress.learnedWordIds.length}`,
      unit: copy.wordsUnit,
      icon: BookOpen,
    },
    {
      label: copy.statSpeakingScore,
      value: progress.speakingScores.length > 0 ? `${averageSpeakingScore}` : "—",
      unit: progress.speakingScores.length > 0 ? copy.outOf100 : "",
      icon: Award,
    },
    {
      label: copy.statCompletedLessons,
      value: `${progress.completedLessonIds.length}`,
      unit: copy.lessonsUnit,
      icon: GraduationCap,
    },
    {
      label: copy.statCurrentLevel,
      value: progress.currentLevel,
      unit: uiLanguage === "hi" ? "स्तर" : "Track",
      icon: TrendingUp,
    },
  ];

  const recentScores = progress.speakingScores.slice(-8);

  return (
    <div className="space-y-8">
      {/* Hero Split */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center space-y-5">
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              {uiLanguage === "hi"
                ? "हिंदी और हिंग्लिश सपोर्ट · 4 स्तर · लाइव स्पीकिंग स्कोर"
                : "Hindi & Hinglish Coaching · 4 Levels · Real-Time Voice Practice"}
            </p>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight [text-wrap:balance] leading-[1.15]">
              {copy.heroTitle}
            </h1>

            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {copy.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate("tutor")}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 transition-all shadow-sm whitespace-nowrap shrink-0"
              >
                <Mic className="w-4 h-4" />
                <span>{copy.startFirstConversation}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate("daily-classes")}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{copy.tabTenMinClass}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-[340px] bg-slate-100 dark:bg-slate-800">
            {!heroImgError ? (
              <img
                src={HERO_IMAGE_URL}
                alt="Modern study desk with microphone and notebook for English speaking practice"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full lg:h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-600 to-violet-700 flex flex-col items-center justify-center p-8 text-white text-center">
                <Mic className="w-10 h-10 mb-3 opacity-90" />
                <p className="font-display text-lg font-bold">SpeakMaster AI Studio</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6-Metric Progress Strip */}
      <section aria-label="Learning progress metrics" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                  {kpi.label}
                </span>
                <Icon className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums truncate">
                  {kpi.value}
                </span>
                {kpi.unit && (
                  <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {kpi.unit}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Level Selector + Speaking Score Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {copy.chooseLevel}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {LEVELS.map((lvl, idx) => {
              const isSelected = progress.currentLevel === lvl;
              const info = LEVEL_LABELS[lvl];
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onSelectLevel(lvl)}
                  className={`text-left p-4 rounded-xl border transition-all ${
                    isSelected
                      ? "border-indigo-500 dark:border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/50"
                      : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-indigo-600 dark:text-indigo-400 tabular-nums">
                      0{idx + 1}
                    </span>
                    {isSelected && (
                      <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                        {uiLanguage === "hi" ? "सक्रिय" : "Active"}
                      </span>
                    )}
                  </div>
                  <p className="font-display text-base font-bold text-slate-900 dark:text-white mt-1">
                    {uiLanguage === "hi" ? info.hi : info.en}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {uiLanguage === "hi" ? info.subtitleHi : info.subtitleEn}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {copy.recentScoresTitle}
            </h2>
            {recentScores.length > 0 && (
              <span className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                Avg {averageSpeakingScore}/100
              </span>
            )}
          </div>

          {recentScores.length > 0 ? (
            <div className="space-y-4">
              {/* Bar chart */}
              <div className="h-36 flex items-end gap-2 pt-4 border-b border-slate-200 dark:border-slate-800 pb-2">
                {recentScores.map((s, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                      {s.score}
                    </span>
                    <div
                      className="w-full max-w-[32px] rounded-t-md bg-gradient-to-t from-blue-600 to-violet-500"
                      style={{ height: `${Math.max(12, s.score)}%` }}
                      title={`${s.topic}: ${s.score}/100`}
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 text-xs">
                {recentScores
                  .slice(-3)
                  .reverse()
                  .map((s, idx) => (
                    <div key={idx} className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                      <span className="truncate pr-2">{s.topic}</span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-200 tabular-nums shrink-0">
                        {s.score}/100
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          ) : (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-400">{copy.noScoresYet}</p>
              <button
                type="button"
                onClick={() => onNavigate("tutor")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600"
              >
                <Mic className="w-3.5 h-3.5" />
                <span>{copy.startPractice}</span>
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Quick Conversation Topics */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {copy.quickTopicsTitle}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate("topics")}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
          >
            <span>{uiLanguage === "hi" ? "सभी विषय देखें" : "View all 8 topics"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CONVERSATION_TOPICS.map((topic) => (
            <button
              key={topic.id}
              type="button"
              onClick={() => onStartTopic(topic.id)}
              className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors space-y-2"
            >
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{topic.recommendedLevel}</span>
                <MessageSquare className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {uiLanguage === "hi" ? topic.titleHi : topic.titleEn}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                {uiLanguage === "hi" ? topic.descriptionHi : topic.descriptionEn}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
