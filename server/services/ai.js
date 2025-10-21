import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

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
- Always include 2–3 natural conversation continuers  
- These can be follow-up questions, related pivots, or short personal connections  
- Keep them conversational, short, and natural  

Respond ONLY with valid JSON:  
{
  "idea": "...",
  "answer": "...",     // include only if the input was a question
  "extensions": ["...", "..."]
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
    extensions: parsed.extensions?.map(ext => ext.trim()).filter(ext => ext.length > 0) || []
  };
}