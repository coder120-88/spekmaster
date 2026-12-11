import { AlertCircle, ArrowLeftRight, Loader2, Mic, MicOff, Volume2 } from "lucide-react";
import { useState } from "react";
import { UI_COPY } from "../data/translations";
import { useSpeech } from "../hooks/useSpeech";
import { LearningLevel, TranslationResult, UILanguage } from "../types";

interface TranslatorStudioProps {
  level: LearningLevel;
  uiLanguage: UILanguage;
}

const QUICK_PROMPTS_HI = [
  "मुझे कल बैंक में नया खाता खुलवाना है।",
  "Kya aap mujhe station ka rasta bata sakte hain?",
  "मैं अपनी इंग्लिश सुधारने के लिए रोज़ अभ्यास करता हूँ।",
  "Sir, mujhe kal thoda kaam hai isliye half day chahiye.",
];

export function TranslatorStudio({ level, uiLanguage }: TranslatorStudioProps) {
  const copy = UI_COPY[uiLanguage];
  const [direction, setDirection] = useState<"hi-to-en" | "en-to-hi">("hi-to-en");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TranslationResult | null>(null);

  const { isListening, speak, startListening, stopListening, recognitionError } = useSpeech();

  const handleTranslate = async (inputOverride?: string) => {
    const query = (inputOverride ?? text).trim();
    if (!query || loading) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/tutor/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: query, direction, level }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Translation failed.");
      }
      setResult(data as TranslationResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not translate sentence.");
    } finally {
      setLoading(false);
    }
  };

  const handleMicInput = () => {
    if (isListening) {
      stopListening();
      return;
    }
    startListening({
      lang: direction === "hi-to-en" ? "hi-IN" : "en-IN",
      onFinal: (spoken) => {
        setText(spoken);
        void handleTranslate(spoken);
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {copy.translatorTitle}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {copy.translatorSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Card */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => {
                setDirection("hi-to-en");
                setResult(null);
              }}
              className={`flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                direction === "hi-to-en"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              {copy.hiToEn}
            </button>
            <button
              type="button"
              onClick={() => {
                setDirection("en-to-hi");
                setResult(null);
              }}
              className={`flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                direction === "en-to-hi"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              {copy.enToHi}
            </button>
          </div>

          <textarea
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              direction === "hi-to-en" ? copy.translatePlaceholderHi : copy.translatePlaceholderEn
            }
            className="w-full p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleMicInput}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 h-11 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                isListening
                  ? "bg-rose-600 text-white border-rose-600"
                  : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{isListening ? "Stop" : "Speak"}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleTranslate()}
              disabled={loading || !text.trim()}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 h-11 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowLeftRight className="w-4 h-4" />}
              <span>{copy.translateButton}</span>
            </button>
          </div>

          {(error || recognitionError) && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error || recognitionError}</span>
            </div>
          )}

          {direction === "hi-to-en" && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {uiLanguage === "hi" ? "उदाहरण आज़माएं:" : "Try a sample thought:"}
              </p>
              <div className="space-y-1.5">
                {QUICK_PROMPTS_HI.map((sample, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setText(sample);
                      void handleTranslate(sample);
                    }}
                    className="w-full text-left text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Output Card */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 min-h-[380px]">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-3 text-sm text-slate-600 dark:text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-600 dark:text-indigo-400" />
              <span>Translating and preparing pronunciation guide...</span>
            </div>
          ) : result ? (
            <div className="space-y-5">
              <div className="space-y-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    Natural Everyday English
                  </span>
                  <button
                    type="button"
                    onClick={() => speak(result.naturalEnglish)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-xs font-semibold text-indigo-700 dark:text-indigo-300"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{copy.listen}</span>
                  </button>
                </div>
                <p className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {result.naturalEnglish}
                </p>
                <p className="text-sm text-indigo-600 dark:text-indigo-400">
                  {result.hinglishPronunciation}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{result.hindiMeaning}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Formal / Office
                    </span>
                    <button
                      type="button"
                      onClick={() => speak(result.formalEnglish)}
                      className="text-indigo-600 dark:text-indigo-400"
                      aria-label="Listen formal English"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{result.formalEnglish}</p>
                </div>

                <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Casual / Friends
                    </span>
                    <button
                      type="button"
                      onClick={() => speak(result.casualEnglish)}
                      className="text-indigo-600 dark:text-indigo-400"
                      aria-label="Listen casual English"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{result.casualEnglish}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {uiLanguage === "hi" ? "वाक्य संरचना (Hinglish में)" : "Sentence Structure Note"}
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {result.grammarBreakdownHinglish}
                </p>
              </div>

              {result.keyWords?.length > 0 && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">Key Words</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {result.keyWords.map((kw, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-slate-900 dark:text-white">{kw.word}</span>
                          <span className="text-slate-500 dark:text-slate-400"> · {kw.hindi}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => speak(kw.word)}
                          aria-label={`Listen ${kw.word}`}
                          className="text-indigo-600 dark:text-indigo-400"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center space-y-2 px-4">
              <ArrowLeftRight className="w-7 h-7 text-indigo-500 dark:text-indigo-400" />
              <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {uiLanguage === "hi"
                  ? "अपना वाक्य लिखें या बोलकर अनुवाद देखें"
                  : "Enter or speak a sentence to translate"}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                {uiLanguage === "hi"
                  ? "आपको रोज़मर्रा, ऑफिस और दोस्तों के लिए अलग-अलग इंग्लिश वाक्य और हिंदी उच्चारण गाइड मिलेगा।"
                  : "You will get Natural, Formal, and Casual English variations along with a Hindi pronunciation guide."}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
