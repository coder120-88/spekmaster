import { useCallback, useEffect, useRef, useState } from "react";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function useSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [recognitionError, setRecognitionError] = useState<string | null>(null);
  const [voiceSpeed, setVoiceSpeed] = useState<number>(0.95);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const isSpeechRecognitionSupported = Boolean(getSpeechRecognitionConstructor());
  const isSpeechSynthesisSupported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!isSpeechSynthesisSupported) return;
    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length > 0) {
        setVoices(available);
      }
    };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      window.speechSynthesis.cancel();
    };
  }, [isSpeechSynthesisSupported]);

  const stopSpeaking = useCallback(() => {
    if (!isSpeechSynthesisSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [isSpeechSynthesisSupported]);

  const speak = useCallback(
    (text: string, options?: { lang?: string; rate?: number }) => {
      if (!isSpeechSynthesisSupported || !text.trim()) return;
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      const targetLang = options?.lang || "en";
      utterance.lang = targetLang === "hi" ? "hi-IN" : "en-US";
      utterance.rate = options?.rate ?? voiceSpeed;
      utterance.pitch = 1.0;

      if (voices.length > 0) {
        const preferred =
          targetLang === "hi"
            ? voices.find((v) => v.lang.startsWith("hi"))
            : voices.find(
                (v) =>
                  (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Samantha")) &&
                  v.lang.startsWith("en")
              ) ||
              voices.find((v) => v.lang === "en-IN" || v.lang === "en-US" || v.lang === "en-GB") ||
              voices.find((v) => v.lang.startsWith("en"));

        if (preferred) {
          utterance.voice = preferred;
        }
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    },
    [isSpeechSynthesisSupported, voiceSpeed, voices]
  );

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if already ended
      }
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(
    (options?: { lang?: string; onFinal?: (text: string) => void }) => {
      const Recognition = getSpeechRecognitionConstructor();
      if (!Recognition) {
        setRecognitionError("Voice recognition is not supported in this browser. Please type your message.");
        return;
      }

      stopSpeaking();
      setRecognitionError(null);
      setTranscript("");
      setInterimTranscript("");

      try {
        const recognition = new Recognition();
        recognition.lang = options?.lang || "en-IN";
        recognition.continuous = false;
        recognition.interimResults = true;

        let finalCollected = "";

        recognition.onresult = (event) => {
          let interim = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            const piece = result[0]?.transcript || "";
            if (result.isFinal) {
              finalCollected += (finalCollected ? " " : "") + piece.trim();
            } else {
              interim += piece;
            }
          }
          if (finalCollected) {
            setTranscript(finalCollected);
          }
          setInterimTranscript(interim);
        };

        recognition.onerror = (event) => {
          if (event.error === "not-allowed") {
            setRecognitionError("Microphone access was blocked. Please allow microphone permission or type below.");
          } else if (event.error === "no-speech") {
            setRecognitionError("No speech detected. Tap the microphone and speak clearly.");
          } else if (event.error !== "aborted") {
            setRecognitionError(`Speech recognition error: ${event.error}`);
          }
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
          setInterimTranscript("");
          if (finalCollected.trim() && options?.onFinal) {
            options.onFinal(finalCollected.trim());
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
        setIsListening(true);
      } catch (err) {
        setRecognitionError(err instanceof Error ? err.message : "Could not start microphone.");
        setIsListening(false);
      }
    },
    [stopSpeaking]
  );

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  return {
    isSpeaking,
    isListening,
    transcript,
    interimTranscript,
    recognitionError,
    setRecognitionError,
    voiceSpeed,
    setVoiceSpeed,
    isSpeechRecognitionSupported,
    isSpeechSynthesisSupported,
    speak,
    stopSpeaking,
    startListening,
    stopListening,
  };
}
