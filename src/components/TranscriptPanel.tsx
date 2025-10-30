import { Mic, MicOff, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useSpeechToText } from "@/hooks/useSpeechToText";
import { useEffect, useRef, useState } from "react";
import { postFastIdeas, enrichIdea, summarizeTranscript } from "@/lib/ideasApi";
import { useIdeas } from "@/lib/ideasContext";
import { v4 as uuidv4 } from "uuid";

const TranscriptPanel = () => {
  const [allSentences, setAllSentences] = useState<{ text: string; startMs: number; endMs: number; id: string }[]>([]);
  const [pending, setPending] = useState<{ text: string; startMs: number; endMs: number; id: string }[]>([]);
  const [summary, setSummary] = useState<string>("");
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isSummaryDialogOpen, setIsSummaryDialogOpen] = useState(false);
  const timerRef = useRef<number | null>(null);
  const { addIdea, addSentence, updateIdea, pastSummaries, addPastSummary, clearIdeas } = useIdeas();

  const { isSupported, isRecording, interimText, error, start, stop } = useSpeechToText({
    language: "en-US",
    continuous: true,
    interimResults: true,
    autoRestartOnNetworkError: false,
    onFinalResult: (text, meta) => {
      console.log("Final result:", text);
      const newSentence = { text, startMs: meta.startMs, endMs: meta.endMs, id: uuidv4() };
      // Add to ALL sentences for display
      setAllSentences((prev) => [...prev, newSentence]);
      // Add to pending for AI processing
      setPending((prev) => [...prev, newSentence]);
    },
  });

  console.log("Speech status:", { isSupported, isRecording, error });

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
      }, 3000) as unknown as number;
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
    
    toSend.forEach(sentence => {
      addSentence({
        id: sentence.id,
        text: sentence.text,
        startMs: sentence.startMs,
        endMs: sentence.endMs,
      });
    });
    
    try {
      const fastNode = await postFastIdeas(toSend);
      addIdea({ ...fastNode, sentenceIds: toSend.map(s => s.id) });
      
      const text = toSend.map(s => s.text).join(" ");
      enrichIdea(fastNode.id, text, fastNode.idea)
        .then(enrichment => {
          updateIdea(fastNode.id, {
            idea: enrichment.idea,
            answer: enrichment.answer,
            extensions: enrichment.extensions,
            pivots: enrichment.pivots,
            enriched: true,
          });
        })
        .catch(() => updateIdea(fastNode.id, { enriched: true }));
        
    } catch (e) {
      console.error("Failed to generate fast idea", e);
    }
  }

  async function handleSummarize() {
    if (allSentences.length === 0) return;
    
    setIsSummarizing(true);
    try {
      const transcriptText = allSentences.map(s => s.text).join(" ");
      const summaryResult = await summarizeTranscript(transcriptText);
      setSummary(summaryResult);
      
      // Save to past summaries
      const pastSummary = {
        id: uuidv4(),
        summary: summaryResult,
        timestamp: Date.now(),
        sentenceCount: allSentences.length
      };
      addPastSummary(pastSummary);
      
      setIsSummaryDialogOpen(true);
    } catch (error) {
      console.error("Failed to summarize transcript", error);
    } finally {
      setIsSummarizing(false);
    }
  }

  function handleStartWithClear() {
    // Clear current conversation
    setAllSentences([]);
    setPending([]);
    clearIdeas();
    
    // Start recording
    start();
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
            onClick={handleStartWithClear}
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
          <Button
            variant="outline"
            size="sm"
            onClick={handleSummarize}
            disabled={allSentences.length === 0 || isSummarizing}
            className="rounded-full"
          >
            <FileText className="h-4 w-4 mr-2" />
            {isSummarizing ? "Summarizing..." : "Summarize"}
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

      {/* Summary Dialog */}
      <Dialog open={isSummaryDialogOpen} onOpenChange={setIsSummaryDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Transcript Summary</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-hidden flex gap-6">
            {/* Current Summary */}
            <div className="flex-1 overflow-y-auto">
              <h3 className="text-lg font-semibold text-foreground mb-3">Current Summary</h3>
              <div className="bg-secondary rounded-lg p-4 border border-border">
                <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                  {summary}
                </p>
              </div>
            </div>
            
            {/* Past Summaries */}
            <div className="flex-1 overflow-y-auto">
              <h3 className="text-lg font-semibold text-foreground mb-3">Past Conversations</h3>
              {pastSummaries.length > 0 ? (
                <div className="space-y-3">
                  {pastSummaries.map((pastSummary) => (
                    <div key={pastSummary.id} className="bg-card rounded-lg p-4 border border-border">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-sm text-muted-foreground">
                          {pastSummary.sentenceCount} sentences
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(pastSummary.timestamp).toLocaleDateString()} {new Date(pastSummary.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm text-foreground leading-relaxed">
                        {pastSummary.summary}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-secondary rounded-lg p-4 border border-border text-center">
                  <p className="text-muted-foreground">No past conversations yet</p>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TranscriptPanel;