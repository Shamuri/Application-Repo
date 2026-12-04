import "dotenv/config";
import crypto from "crypto";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_VOICES = new Set(["Puck", "Charon", "Kore", "Fenrir", "Zephyr"]);
const MAX_TEXT_LENGTH = 600;
const MAX_STYLE_LENGTH = 300;
const MAX_TTS_CACHE_ENTRIES = 160;

const ttsCache = new Map<string, Buffer>();

// speechMetadata and speechConfig require v1beta (SDK >= 3.0.0 defaults to v1).
const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || "";
const ttsAi = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

function getCachedTts(key: string): Buffer | undefined {
  const existing = ttsCache.get(key);
  if (!existing) return undefined;
  // Refresh LRU recency
  ttsCache.delete(key);
  ttsCache.set(key, existing);
  return existing;
}

function setCachedTts(key: string, wavBuffer: Buffer) {
  if (ttsCache.has(key)) {
    ttsCache.delete(key);
  } else if (ttsCache.size >= MAX_TTS_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, wavBuffer);
}

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "32kb" }));

app.get("/api/tts/status", (_req, res) => {
  res.json({
    configured: Boolean(ttsAi),
    model: "gemini-3.8-flash-tts",
    cachedClips: ttsCache.size,
  });
});

app.post("/api/tts", async (req, res) => {
  if (!ttsAi) {
    res.status(503).json({
      error: "AI voice synthesis is not configured on the server.",
    });
    return;
  }

  const rawText = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  const rawVoice = typeof req.body?.voiceName === "string" ? req.body.voiceName.trim() : "Puck";
  const rawStyle = typeof req.body?.style === "string" ? req.body.style.trim() : "";

  if (!rawText) {
    res.status(400).json({ error: "Missing speech text." });
    return;
  }
  if (rawText.length > MAX_TEXT_LENGTH) {
    res.status(400).json({ error: `Text exceeds maximum length of ${MAX_TEXT_LENGTH} characters.` });
    return;
  }
  if (!ALLOWED_VOICES.has(rawVoice)) {
    res.status(400).json({ error: "Unsupported voice selection." });
    return;
  }
  const safeStyle = rawStyle.slice(0, MAX_STYLE_LENGTH);

  const cacheKey = crypto
    .createHash("sha256")
    .update(`${rawVoice}\n${safeStyle}\n${rawText}`)
    .digest("hex");

  const cached = getCachedTts(cacheKey);
  if (cached) {
    res.setHeader("Content-Type", "audio/wav");
    res.setHeader("X-TTS-Cache", "HIT");
    res.setHeader("Cache-Control", "private, max-age=86400");
    res.send(cached);
    return;
  }

  try {
    const part: {
      text: string;
      speechMetadata?: { style: string };
    } = {
      text: rawText,
    };
    const enhancedStyle = safeStyle
      ? `${safeStyle} Speak in an authentic, expressive, warm human voice with natural breathing, rich diction, and zero robotic monotone.`
      : "Authentic, expressive, warm human voice with natural pauses and rich diction.";
    part.speechMetadata = { style: enhancedStyle.slice(0, MAX_STYLE_LENGTH) };

    const response = await ttsAi.models.generateContent({
      model: "gemini-3.8-flash-tts",
      contents: [
        {
          role: "user",
          parts: [part],
        },
      ],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: rawVoice,
            },
          },
        },
      },
    });

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    const base64Audio = parts.find((p) => p.inlineData?.data)?.inlineData?.data;
    if (!base64Audio) {
      res.status(502).json({ error: "Voice model returned an empty audio response." });
      return;
    }

    // Unary generateContent yields a complete WAV file (RIFF header, 24kHz mono 16-bit)
    const wavBuffer = Buffer.from(base64Audio, "base64");
    setCachedTts(cacheKey, wavBuffer);

    res.setHeader("Content-Type", "audio/wav");
    res.setHeader("X-TTS-Cache", "MISS");
    res.setHeader("Cache-Control", "private, max-age=86400");
    res.send(wavBuffer);
  } catch (err) {
    const status =
      typeof (err as { status?: number })?.status === "number"
        ? (err as { status: number }).status
        : 502;
    const message =
      err instanceof Error ? err.message : "Failed to synthesize studio DJ audio.";
    res.status(status >= 400 && status < 600 ? status : 502).json({ error: message });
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
    console.log(`Emberhearth server listening on http://localhost:${PORT}`);
  });
}

startServer();
