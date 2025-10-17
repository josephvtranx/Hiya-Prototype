export interface SentencePayload {
  text: string;
  startMs: number;
  endMs: number;
  id: string; // Add unique ID for each sentence
}

export async function postFastIdeas(sentences: SentencePayload[]): Promise<{ id: string; idea: string; answer: null; extensions: []; startMs: number; endMs: number; sentenceIds: string[]; enriched: false; }> {
  const res = await fetch("/api/ideas/fast", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sentences }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`POST /ideas/fast failed: ${res.status} ${errText}`);
  }
  const data = await res.json();
  return data.node;
}

export async function enrichIdea(nodeId: string, text: string, existingIdea: string): Promise<{ nodeId: string; idea: string; answer: string | null; extensions: string[]; enriched: true; }> {
  const res = await fetch("/api/ideas/enrich", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nodeId, text, existingIdea }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`POST /ideas/enrich failed: ${res.status} ${errText}`);
  }
  const data = await res.json();
  return data.enrichment;
}


