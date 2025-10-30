export interface SentencePayload {
  text: string;
  startMs: number;
  endMs: number;
  id: string;
}

export async function postFastIdeas(sentences: SentencePayload[]) {
  const res = await fetch("/api/ideas/fast", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sentences }),
  });
  if (!res.ok) throw new Error(`POST /ideas/fast failed: ${res.status}`);
  return (await res.json()).node;
}

export async function enrichIdea(nodeId: string, text: string, existingIdea: string) {
  const res = await fetch("/api/ideas/enrich", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nodeId, text, existingIdea }),
  });
  if (!res.ok) throw new Error(`POST /ideas/enrich failed: ${res.status}`);
  return (await res.json()).enrichment;
}

export async function summarizeTranscript(text: string) {
  const res = await fetch("/api/transcript/summarize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error(`POST /transcript/summarize failed: ${res.status}`);
  return (await res.json()).summary;
}


