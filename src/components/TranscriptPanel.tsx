import { Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSpeechToText } from "@/hooks/useSpeechToText";
import { useEffect, useRef, useState } from "react";
import { postFastIdeas, enrichIdea } from "@/lib/ideasApi";
import { useIdeas } from "@/lib/ideasContext";
import { v4 as uuidv4 } from "uuid";

const TranscriptPanel = () => {
  const [allSentences, setAllSentences] = useState<{ text: string; startMs: number; endMs: number; id: string }[]>([]);
  const [pending, setPending] = useState<{ text: string; startMs: number; endMs: number; id: string }[]>([]);
  const timerRef = useRef<number | null>(null);
  const { addIdea, addSentence, updateIdea } = useIdeas();

  const { isSupported, isRecording, interimText, error, start, stop } = useSpeechToText({
    language: "en-US",
    continuous: true,
    interimResults: true,
    autoRestartOnNetworkError: false,
    onFinalResult: (text, meta) => {
      const newSentence = { text, startMs: meta.startMs, endMs: meta.endMs, id: uuidv4() };
      // Add to ALL sentences for display
      setAllSentences((prev) => [...prev, newSentence]);
      // Add to pending for AI processing
      setPending((prev) => [...prev, newSentence]);
    },
  });

  // Flush when: 2 sentences are pending, or after 5s since last pending add
  useEffect(() => {
    if (pending.length >= 2) {
      void flushPending();
      return;
    }
    if (pending.length > 0) {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        void flushPending();
      }, 5000) as unknown as number;
    }
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending]);

  async function flushPending() {
    if (pending.length === 0) return;
    const toSend = pending;
    setPending([]);
    
    // Add sentences to context for tracking
    toSend.forEach(sentence => {
      addSentence({
        id: sentence.id,
        text: sentence.text,
        startMs: sentence.startMs,
        endMs: sentence.endMs,
      });
    });
    
    try {
      // Phase 1: Fast idea generation
      const fastNode = await postFastIdeas(toSend);
      addIdea({ ...fastNode, sentenceIds: toSend.map(s => s.id) });
      
      // Phase 2: Background enrichment
      const text = toSend.map(s => s.text).join(" ");
      enrichIdea(fastNode.id, text, fastNode.idea)
        .then(enrichment => {
          updateIdea(fastNode.id, {
            idea: enrichment.idea,
            answer: enrichment.answer,
            extensions: enrichment.extensions,
            enriched: true,
          });
        })
        .catch(e => {
          console.error("Failed to enrich idea", e);
          // Mark as enriched even if failed to avoid infinite retry
          updateIdea(fastNode.id, { enriched: true });
        });
        
    } catch (e) {
      console.error("Failed to generate fast idea", e);
    }
  }

  return (
    <div className="bg-card rounded-2xl shadow-md border border-border h-full flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">Transcript</h2>
        <div className="flex gap-2">
          <Button
            variant={isRecording ? "secondary" : "default"}
            size="sm"
            onClick={start}
            disabled={isRecording || !isSupported}
            className="rounded-full"
          >
            <Mic className="h-4 w-4 mr-2" />
            Start
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={stop}
            disabled={!isRecording}
            className="rounded-full"
          >
            <MicOff className="h-4 w-4 mr-2" />
            Stop
          </Button>
        </div>
      </div>

      {/* Transcript Content */}
      <div className="flex-1 px-6 py-6 overflow-y-auto">
        <div className="space-y-3 text-foreground">
          {!isSupported && (
            <p className="text-muted-foreground text-sm">
              Speech recognition is not supported in this browser.
            </p>
          )}
          {error && (
            <p className="text-destructive text-sm">{error}</p>
          )}
          {allSentences.length === 0 && !interimText && (
            <p className="text-muted-foreground text-sm">
              {isRecording ? "Listening..." : "Press Start to begin recording your conversation."}
            </p>
          )}

          <div className="space-y-1">
            {allSentences.map((sentence) => (
              <p key={sentence.id} className="text-sm leading-relaxed" data-sentence-id={sentence.id}>
                {sentence.text}
              </p>
            ))}
            {interimText && (
              <p className="text-sm leading-relaxed text-muted-foreground">{interimText}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TranscriptPanel;