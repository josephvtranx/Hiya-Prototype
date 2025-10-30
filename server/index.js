import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";
import { generateFastIdea, enrichIdea, summarizeTranscript } from "./services/ai.js";

dotenv.config();

export const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(cors());

function validateSentences(body) {
  const { sentences } = body || {};
  if (!Array.isArray(sentences) || sentences.length === 0) {
    return { ok: false, error: "'sentences' must be a non-empty array" };
  }
  for (const s of sentences) {
    if (!s?.text?.trim() || typeof s.startMs !== "number" || typeof s.endMs !== "number") {
      return { ok: false, error: "Each sentence must have text, startMs, and endMs" };
    }
  }
  return { ok: true };
}

app.post("/ideas/fast", async (req, res) => {
  try {
    const valid = validateSentences(req.body);
    if (!valid.ok) return res.status(400).json({ error: valid.error });

    const { sentences } = req.body;
    const text = sentences.map(s => s.text).join(" ").trim();
    const startMs = Math.min(...sentences.map(s => s.startMs));
    const endMs = Math.max(...sentences.map(s => s.endMs));

    const aiResult = await generateFastIdea(text);
    const node = {
      id: uuidv4(),
      idea: aiResult.idea,
      answer: null,
      extensions: [],
      pivots: [],
      startMs,
      endMs,
      sentenceIds: sentences.map(s => s.id || uuidv4()),
      enriched: false,
    };

    return res.json({ node });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/ideas/enrich", async (req, res) => {
  try {
    const { nodeId, text, existingIdea } = req.body;
    if (!nodeId || !text || !existingIdea) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const aiResult = await enrichIdea(text, existingIdea);
    const enrichment = {
      nodeId,
      idea: aiResult.idea,
      answer: aiResult.answer,
      extensions: aiResult.extensions,
      pivots: aiResult.pivots,
      enriched: true,
    };

    return res.json({ enrichment });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/transcript/summarize", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return res.status(400).json({ error: "Text is required and must be a non-empty string" });
    }

    const aiResult = await summarizeTranscript(text);
    return res.json({ summary: aiResult.summary });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

export default app;


