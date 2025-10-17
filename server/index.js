import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";
import { generateFastIdea, enrichIdea } from "./services/ai.js";

dotenv.config();

export const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(cors());

function validateSentences(body) {
  if (!body || typeof body !== "object") return { ok: false, error: "Body must be a JSON object" };
  const { sentences } = body;
  if (!Array.isArray(sentences) || sentences.length === 0) {
    return { ok: false, error: "'sentences' must be a non-empty array" };
  }
  for (const s of sentences) {
    if (!s || typeof s !== "object") return { ok: false, error: "Each sentence must be an object" };
    if (typeof s.text !== "string" || s.text.trim().length === 0) return { ok: false, error: "Each sentence.text must be a non-empty string" };
    if (typeof s.startMs !== "number" || typeof s.endMs !== "number") return { ok: false, error: "Each sentence must include numeric startMs and endMs" };
  }
  return { ok: true };
}

// Phase 1: Fast idea generation
app.post("/ideas/fast", async (req, res) => {
  try {
    const valid = validateSentences(req.body);
    if (!valid.ok) return res.status(400).json({ error: valid.error });

    const { sentences } = req.body;
    const text = sentences.map((s) => s.text).join(" ").trim();
    const startMs = Math.min(...sentences.map((s) => s.startMs));
    const endMs = Math.max(...sentences.map((s) => s.endMs));

    if (!text) return res.status(400).json({ error: "Concatenated text is empty" });

    let aiResult;
    try {
      aiResult = await generateFastIdea(text);
    } catch (e) {
      return res.status(502).json({ error: "Upstream AI error", details: e?.message || String(e) });
    }

    const node = {
      id: uuidv4(),
      idea: aiResult.idea,
      answer: null,
      extensions: [],
      startMs,
      endMs,
      sentenceIds: sentences.map(s => s.id || `sentence-${Date.now()}-${Math.random()}`),
      enriched: false,
    };

    return res.status(200).json({ node });
  } catch (err) {
    return res.status(500).json({ error: "Internal server error", details: err?.message || String(err) });
  }
});

// Phase 2: Enrichment
app.post("/ideas/enrich", async (req, res) => {
  try {
    const { nodeId, text, existingIdea } = req.body;
    
    if (!nodeId || !text || !existingIdea) {
      return res.status(400).json({ error: "Missing required fields: nodeId, text, existingIdea" });
    }

    let aiResult;
    try {
      aiResult = await enrichIdea(text, existingIdea);
    } catch (e) {
      return res.status(502).json({ error: "Upstream AI error", details: e?.message || String(e) });
    }

    const enrichment = {
      nodeId,
      idea: aiResult.idea,
      answer: aiResult.answer,
      extensions: aiResult.extensions,
      enriched: true,
    };

    return res.status(200).json({ enrichment });
  } catch (err) {
    return res.status(500).json({ error: "Internal server error", details: err?.message || String(err) });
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


