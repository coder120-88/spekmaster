import { AlertCircle, Check, Loader2, Search, Volume2 } from "lucide-react";
import { useMemo, useState } from "react";
import { DAILY_VOCABULARY } from "../data/curriculum";
import { LEVEL_LABELS, UI_COPY } from "../data/translations";
import { useSpeech } from "../hooks/useSpeech";
import { LearningLevel, UILanguage, VocabWord } from "../types";

interface VocabularyBuilderProps {
  level: LearningLevel;
  onChangeLevel: (level: LearningLevel) => void;
  uiLanguage: UILanguage;
  learnedWordIds: string[];
  customWords: VocabWord[];
  onToggleLearned: (wordId: string) => void;
  onAddCustomWord: (word: VocabWord) => void;
}

const LEVELS: LearningLevel[] = ["Beginner", "Elementary", "Intermediate", "Advanced"];

interface LookupResult {
  word: string;
  partOfSpeech: string;
  pronunciationHindi: string;
  hindiMeaning: string;
  hinglishTip: string;
  examples: { english: string; hindi: string }[];
}

export function VocabularyBuilder({
  level,
  onChangeLevel,
  uiLanguage,
  learnedWordIds,
  customWords,
  onToggleLearned,
  onAddCustomWord,
}: VocabularyBuilderProps) {
  const copy = UI_COPY[uiLanguage];
  const { speak } = useSpeech();

  const [lookupTerm, setLookupTerm] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<LookupResult | null>(null);
  const [filterText, setFilterText] = useState("");

  const levelWords = useMemo(() => {
    const base = DAILY_VOCABULARY.filter((w) => w.level === level);
    const merged = [...customWords.filter((w) => w.level === level), ...base];
    if (!filterText.trim()) return merged;
    const q = filterText.toLowerCase();
    return merged.filter(
      (w) =>
        w.word.toLowerCase().includes(q) ||
        w.hindiMeaning.toLowerCase().includes(q) ||
        w.hinglishTip.toLowerCase().includes(q)
    );
  }, [level, customWords, filterText]);

  const learnedInLevel = levelWords.filter((w) => learnedWordIds.includes(w.id)).length;

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const word = lookupTerm.trim();
    if (!word || lookupLoading) return;

    setLookupLoading(true);
    setLookupError(null);
    setLookupResult(null);

    try {
      const res = await fetch("/api/tutor/word-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word, level }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to look up word.");
      }
      setLookupResult(data as LookupResult);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : "Could not explain word.");
    } finally {
      setLookupLoading(false);
    }
  };

  const handleSaveLookup = () => {
    if (!lookupResult) return;
    const firstEx = lookupResult.examples[0] || { english: "", hindi: "" };
    const newWord: VocabWord = {
      id: `custom-${lookupResult.word.toLowerCase().replace(/[^a-z0-9]/g, "")}-${Date.now()}`,
      word: lookupResult.word,
      partOfSpeech: lookupResult.partOfSpeech,
      phonetic: "",
      pronunciationHindi: lookupResult.pronunciationHindi,
      hindiMeaning: lookupResult.hindiMeaning,
      hinglishTip: lookupResult.hinglishTip,
      exampleEnglish: firstEx.english,
      exampleHindi: firstEx.hindi,
      level,
    };
    onAddCustomWord(newWord);
    setLookupResult(null);
    setLookupTerm("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {copy.vocabularyTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {copy.vocabularySubtitle} ·{" "}
            <span className="font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
              {learnedInLevel}/{levelWords.length} {copy.learnedLabel}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => onChangeLevel(lvl)}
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

      {/* AI Word Lookup & Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <form onSubmit={handleLookup} className="lg:col-span-8 flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={lookupTerm}
              onChange={(e) => setLookupTerm(e.target.value)}
              placeholder={copy.wordLookupPlaceholder}
              className="flex-1 h-11 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={lookupLoading || !lookupTerm.trim()}
              className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {lookupLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>{copy.lookupButton}</span>
            </button>
          </form>

          <div className="lg:col-span-4">
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder={uiLanguage === "hi" ? "सूची में शब्द खोजें..." : "Filter today's 10 words..."}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {lookupError && (
          <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{lookupError}</span>
          </div>
        )}

        {lookupResult && (
          <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-baseline gap-2.5">
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {lookupResult.word}
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {lookupResult.partOfSpeech} · {lookupResult.pronunciationHindi}
                  </span>
                </div>
                <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300 mt-0.5">
                  {lookupResult.hindiMeaning}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speak(lookupResult.word)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-indigo-600 dark:text-indigo-400"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{copy.listen}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveLookup}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{uiLanguage === "hi" ? "मेरी लिस्ट में जोड़ें" : "Save to Wordbank"}</span>
                </button>
              </div>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300">{lookupResult.hinglishTip}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {lookupResult.examples.map((ex, i) => (
                <div key={i} className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-0.5">
                  <p className="font-semibold text-slate-900 dark:text-white">{ex.english}</p>
                  <p className="text-slate-600 dark:text-slate-400">{ex.hindi}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Daily 10 Words Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {levelWords.map((word) => {
          const isLearned = learnedWordIds.includes(word.id);
          return (
            <article
              key={word.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                        {word.word}
                      </h2>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {word.partOfSpeech}
                        {word.phonetic ? ` · ${word.phonetic}` : ""}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mt-0.5">
                      {word.pronunciationHindi}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => speak(word.word)}
                    aria-label={`Pronounce ${word.word}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{copy.listen}</span>
                  </button>
                </div>

                <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
                  {word.hindiMeaning}
                </p>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {word.hinglishTip}
                </p>

                {word.exampleEnglish && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm text-slate-900 dark:text-slate-100">“{word.exampleEnglish}”</p>
                      <button
                        type="button"
                        onClick={() => speak(word.exampleEnglish)}
                        aria-label="Listen to example sentence"
                        className="text-indigo-600 dark:text-indigo-400 shrink-0"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{word.exampleHindi}</p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => onToggleLearned(word.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isLearned
                      ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                      : "border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isLearned ? copy.learnedLabel : copy.markLearned}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
