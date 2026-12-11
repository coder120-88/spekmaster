import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-3.5-flash-lite";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY is not configured. Please set it in Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const message = err instanceof Error ? err.message : String(err);
  if (message.includes("GEMINI_API_KEY is not configured")) {
    return { status: 500, message };
  }
  if (message.includes("PERMISSION_DENIED") || message.includes("API_KEY_INVALID") || message.includes("403") || message.includes("400")) {
    return { status: 400, message: "Invalid or missing Gemini API key. Please check Settings > Secrets." };
  }
  if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
    return { status: 429, message: "Rate limit reached. Please wait a moment and try again." };
  }
  return { status: 500, message: message || "Failed to connect to AI tutor service." };
}

interface ChatHistoryTurn {
  role: "user" | "assistant";
  text: string;
}

const app = express();
app.use(express.json({ limit: "1mb" }));

app.post("/api/tutor/chat", async (req, res) => {
  try {
    const { message, history = [], level = "Beginner", topic = "Daily Life Conversation", explanationMode = "hinglish" } = req.body as {
      message?: string;
      history?: ChatHistoryTurn[];
      level?: string;
      topic?: string;
      explanationMode?: string;
    };

    if (!message || typeof message !== "string" || !message.trim()) {
      res.status(400).json({ error: "Please provide a message to practice." });
      return;
    }

    const ai = getGeminiClient();

    const conversationContext = history
      .slice(-8)
      .map((turn) => `${turn.role === "user" ? "Student" : "Teacher Ananya"}: ${turn.text}`)
      .join("\n");

    const systemInstruction = `You are Teacher Ananya, a warm, encouraging, expert English speaking coach helping Indian learners (who speak Hindi or Hinglish) speak English fluently and confidently.
Current student level: ${level}
Current conversation topic: ${topic}
Preferred explanation style: ${explanationMode}

Guidelines:
- Adapt your English reply complexity strictly to the "${level}" level (very simple short sentences for Beginner; polite everyday English for Elementary; natural idiomatic English for Intermediate; nuanced professional/fluent English for Advanced).
- Keep your conversational reply natural, warm, and concise (2 to 4 sentences), and always end with a clear, easy-to-answer follow-up question in English to keep the dialogue flowing.
- If the student writes or speaks in Hindi, Hinglish, or broken English, gently accept their meaning, correct the English sentence, explain the grammar/word mistake simply in Hindi (Devanagari script) and Hinglish (Hindi words in Latin script + English terms), and give 2 better English alternatives.
- Provide practical pronunciation tips for any tricky words in the student's sentence or your reply (mentioning stress syllables or common Hindi-speaker pronunciation pitfalls like v/w, s/sh, silent letters).
- Evaluate the student's English turn fairly with an integer speakingScore (0-100) and breakdown scores (grammar, vocabulary, fluency, pronunciation). If the input was pure Hindi, give an encouraging score around 45-55 and show how to say it in English.`;

    const prompt = `${conversationContext ? `Recent conversation:\n${conversationContext}\n\n` : ""}Student just said: "${message.trim()}"

Analyze the student's message, give your next conversational reply as Teacher Ananya for the "${topic}" roleplay, and return the structured coaching feedback.`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            replyEnglish: {
              type: Type.STRING,
              description: "Teacher Ananya's natural English response to continue the roleplay conversation, ending with a question.",
            },
            replyHindi: {
              type: Type.STRING,
              description: "Simple, clear Hindi (Devanagari) translation of replyEnglish.",
            },
            hasMistakes: {
              type: Type.BOOLEAN,
              description: "True if the student's sentence had grammar, vocabulary, or phrasing errors, or was in Hindi/Hinglish.",
            },
            correctedSentence: {
              type: Type.STRING,
              description: "The grammatically correct and natural English version of what the student tried to say.",
            },
            betterAlternatives: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Two improved or more natural ways to say the student's sentence in English.",
            },
            mistakeExplanationHindi: {
              type: Type.STRING,
              description: "Simple explanation in Hindi (Devanagari) of any mistake and why the correction works, or encouraging praise if already correct.",
            },
            mistakeExplanationHinglish: {
              type: Type.STRING,
              description: "Friendly Hinglish explanation mixing Hindi in Latin script and English grammar words.",
            },
            pronunciationTips: {
              type: Type.STRING,
              description: "Practical pronunciation tip in Hinglish for key words used, with syllable stress guide.",
            },
            speakingScore: {
              type: Type.INTEGER,
              description: "Overall speaking score out of 100.",
            },
            scoreBreakdown: {
              type: Type.OBJECT,
              properties: {
                grammar: { type: Type.INTEGER },
                vocabulary: { type: Type.INTEGER },
                fluency: { type: Type.INTEGER },
                pronunciation: { type: Type.INTEGER },
              },
              required: ["grammar", "vocabulary", "fluency", "pronunciation"],
            },
          },
          required: [
            "replyEnglish",
            "replyHindi",
            "hasMistakes",
            "correctedSentence",
            "betterAlternatives",
            "mistakeExplanationHindi",
            "mistakeExplanationHinglish",
            "pronunciationTips",
            "speakingScore",
            "scoreBreakdown",
          ],
        },
      },
    });

    const jsonText = (response.text ?? "{}").trim();
    const parsed = JSON.parse(jsonText);
    res.json(parsed);
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post("/api/tutor/translate", async (req, res) => {
  try {
    const { text, direction = "hi-to-en", level = "Beginner" } = req.body as {
      text?: string;
      direction?: "hi-to-en" | "en-to-hi";
      level?: string;
    };

    if (!text || typeof text !== "string" || !text.trim()) {
      res.status(400).json({ error: "Please enter text to translate." });
      return;
    }

    const ai = getGeminiClient();

    const prompt =
      direction === "hi-to-en"
        ? `Translate this Hindi or Hinglish sentence into natural spoken English for a "${level}" learner: "${text.trim()}"`
        : `Explain and translate this English sentence into simple Hindi and Hinglish for a "${level}" learner: "${text.trim()}"`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          "You are SpeakMaster AI Translator. Help Hindi speakers turn everyday Hindi/Hinglish thoughts into confident, natural spoken English with clear phonetic pronunciation guides and simple grammar notes.",
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            naturalEnglish: { type: Type.STRING, description: "The most natural everyday English sentence." },
            formalEnglish: { type: Type.STRING, description: "Polite/professional version suitable for office or interviews." },
            casualEnglish: { type: Type.STRING, description: "Friendly conversational version used with friends." },
            hindiMeaning: { type: Type.STRING, description: "Clear meaning in simple Hindi (Devanagari)." },
            hinglishPronunciation: {
              type: Type.STRING,
              description: "Easy-to-read Hindi/phonetic pronunciation guide for naturalEnglish (e.g. 'कुड यू प्लीज़ हेल्प मी?').",
            },
            grammarBreakdownHinglish: {
              type: Type.STRING,
              description: "Short, easy-to-follow Hinglish explanation of why this sentence structure is used.",
            },
            keyWords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  hindi: { type: Type.STRING },
                  pronunciation: { type: Type.STRING },
                },
                required: ["word", "hindi", "pronunciation"],
              },
            },
          },
          required: [
            "naturalEnglish",
            "formalEnglish",
            "casualEnglish",
            "hindiMeaning",
            "hinglishPronunciation",
            "grammarBreakdownHinglish",
            "keyWords",
          ],
        },
      },
    });

    const jsonText = (response.text ?? "{}").trim();
    res.json(JSON.parse(jsonText));
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post("/api/tutor/evaluate-reading", async (req, res) => {
  try {
    const { targetSentence, spokenText, level = "Beginner" } = req.body as {
      targetSentence?: string;
      spokenText?: string;
      level?: string;
    };

    if (!targetSentence || !spokenText) {
      res.status(400).json({ error: "Target sentence and spoken text are required." });
      return;
    }

    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Target English sentence: "${targetSentence}"\nWhat the student spoke (captured via speech recognition): "${spokenText}"\nStudent level: ${level}\n\nCompare the spoken words with the target sentence and provide constructive pronunciation and fluency feedback.`,
      config: {
        systemInstruction:
          "You are an encouraging English pronunciation coach for Hindi speakers. Compare what the student said against the target sentence, account for minor speech-to-text transcription quirks, and give helpful Hindi + Hinglish feedback.",
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Accuracy and clarity score from 0 to 100." },
            matchedWordsRatio: { type: Type.STRING, description: "Short summary like '8 of 9 words clear'." },
            feedbackHindi: { type: Type.STRING, description: "Encouraging feedback in simple Hindi." },
            feedbackHinglish: { type: Type.STRING, description: "Actionable pronunciation tip in Hinglish." },
            focusWords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  tip: { type: Type.STRING },
                },
                required: ["word", "tip"],
              },
            },
          },
          required: ["score", "matchedWordsRatio", "feedbackHindi", "feedbackHinglish", "focusWords"],
        },
      },
    });

    const jsonText = (response.text ?? "{}").trim();
    res.json(JSON.parse(jsonText));
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post("/api/tutor/word-lookup", async (req, res) => {
  try {
    const { word, level = "Beginner" } = req.body as { word?: string; level?: string };
    if (!word || !word.trim()) {
      res.status(400).json({ error: "Please enter an English word to explore." });
      return;
    }

    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Teach the English word "${word.trim()}" to a "${level}" level Hindi-speaking learner.`,
      config: {
        systemInstruction:
          "You are SpeakMaster AI Vocabulary Coach. Explain English words clearly with Hindi meaning, phonetic pronunciation in Hindi, Hinglish memory tip, and real-life example sentences.",
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING },
            partOfSpeech: { type: Type.STRING },
            pronunciationHindi: { type: Type.STRING },
            hindiMeaning: { type: Type.STRING },
            hinglishTip: { type: Type.STRING },
            examples: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  english: { type: Type.STRING },
                  hindi: { type: Type.STRING },
                },
                required: ["english", "hindi"],
              },
            },
          },
          required: ["word", "partOfSpeech", "pronunciationHindi", "hindiMeaning", "hinglishTip", "examples"],
        },
      },
    });

    const jsonText = (response.text ?? "{}").trim();
    res.json(JSON.parse(jsonText));
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SpeakMaster AI server running on http://localhost:${PORT}`);
  });
}

startServer();
