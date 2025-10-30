import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const SUMMARIZE_PROMPT = `You are a conversation summarizer. Create a concise summary of the given transcript.

Rules:
- Summarize the main points in 2-3 sentences
- Focus on key topics, decisions, or insights discussed
- Use clear, direct language
- Maintain the conversational tone
- Do not add information not present in the transcript

Respond ONLY with valid JSON:
{"summary": "..."}`;

const IDEA_PROMPT = `You are a transcript summarizer. Convert the input into one standalone idea node.  

Rules:  
- Capture one clear action, want, or fact (event-style)  
- Max 12 words  
- Always use explicit subjects ("She went...","He said...","The store didn't...")  
- Self-contained: do not assume past or future sentences  
- No filler or commentary  
- Use → if it helps compress  

Respond ONLY with valid JSON:  
{"idea": "..."}`;

const ENRICH_PROMPT = `You are an idea node enricher. Take the previously generated idea node and add context.  

Rules for "answer":  
- Only include if the original input was a question  
- Provide a direct, factual answer in plain language  
- Do not invent details beyond what was said  

Rules for "extensions":  
- Always include 2 to 3 natural conversation continuers  
- These can be follow-up questions or short personal connections  
- Keep them conversational, short, and natural  

Rules for "pivots":  
- Always include 2 to 3 conversation pivots that shift the topic naturally  
- These should be related but different angles or directions  
- Examples: "What about...", "Speaking of...", "That reminds me...", "On a different note..."  
- Keep them conversational and natural  

Respond ONLY with valid JSON:  
{
  "idea": "...",
  "answer": "...",     // include only if the input was a question
  "extensions": ["...", "..."],
  "pivots": ["...", "..."]
}`;


const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function callOpenAI(prompt, userContent) {
  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: prompt },
      { role: "user", content: userContent },
    ],
    temperature: 0.2,
    response_format: { type: "json_object" },
  });

  const content = response.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error("Empty response from OpenAI");

  const jsonMatch = content.match(/\{[\s\S]*\}/);
  const jsonText = jsonMatch ? jsonMatch[0] : content;
  return JSON.parse(jsonText);
}

export async function summarizeTranscript(text) {
  const parsed = await callOpenAI(SUMMARIZE_PROMPT, `Transcript:\n${text}\n\nRespond with JSON only.`);
  if (!parsed?.summary) throw new Error("OpenAI summary response missing 'summary' string");
  return { summary: parsed.summary.trim() };
}

export async function generateFastIdea(text) {
  const parsed = await callOpenAI(IDEA_PROMPT, `Text:\n${text}\n\nRespond with JSON only.`);
  if (!parsed?.idea) throw new Error("OpenAI response missing 'idea' string");
  return { idea: parsed.idea.trim() };
}

export async function enrichIdea(text, existingIdea) {
  const parsed = await callOpenAI(ENRICH_PROMPT, `Original text:\n${text}\n\nExisting idea: "${existingIdea}"\n\nRespond with JSON only.`);
  if (!parsed?.idea) throw new Error("OpenAI enrichment response missing 'idea' string");
  
  return {
    idea: parsed.idea.trim(),
    answer: parsed.answer?.trim() || null,
    extensions: parsed.extensions?.map(ext => ext.trim()).filter(ext => ext.length > 0) || [],
    pivots: parsed.pivots?.map(pivot => pivot.trim()).filter(pivot => pivot.length > 0) || []
  };
}