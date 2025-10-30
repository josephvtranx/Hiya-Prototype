import { createContext, useCallback, useContext, useMemo, useState } from "react";

export interface SentenceData {
  id: string;
  text: string;
  startMs: number;
  endMs: number;
}

export interface IdeaNodeData {
  id: string;
  idea: string;
  answer: string | null;
  extensions: string[];
  pivots: string[];
  startMs: number;
  endMs: number;
  sentenceIds: string[];
  enriched: boolean;
}

export interface PastSummary {
  id: string;
  summary: string;
  timestamp: number;
  sentenceCount: number;
}

interface IdeasContextValue {
  ideas: IdeaNodeData[];
  sentences: SentenceData[];
  selectedNodeId: string | null;
  pastSummaries: PastSummary[];
  addIdea: (node: IdeaNodeData) => void;
  addSentence: (sentence: SentenceData) => void;
  updateIdea: (nodeId: string, updates: Partial<IdeaNodeData>) => void;
  setSelectedNodeId: (id: string | null) => void;
  clearIdeas: () => void;
  addPastSummary: (summary: PastSummary) => void;
}

const IdeasContext = createContext<IdeasContextValue | undefined>(undefined);

export function IdeasProvider({ children }: { children: React.ReactNode }) {
  const [ideas, setIdeas] = useState<IdeaNodeData[]>([]);
  const [sentences, setSentences] = useState<SentenceData[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [pastSummaries, setPastSummaries] = useState<PastSummary[]>([]);

  const addIdea = useCallback((node: IdeaNodeData) => {
    setIdeas((prev) => [node, ...prev]);
  }, []);

  const addSentence = useCallback((sentence: SentenceData) => {
    setSentences((prev) => [...prev, sentence]);
  }, []);

  const updateIdea = useCallback((nodeId: string, updates: Partial<IdeaNodeData>) => {
    setIdeas((prev) => prev.map(node => 
      node.id === nodeId ? { ...node, ...updates } : node
    ));
  }, []);

  const addPastSummary = useCallback((summary: PastSummary) => {
    setPastSummaries((prev) => [summary, ...prev]);
  }, []);

  const clearIdeas = useCallback(() => {
    setIdeas([]);
    setSentences([]);
    setSelectedNodeId(null);
  }, []);

  const value = useMemo(() => ({ 
    ideas, 
    sentences, 
    selectedNodeId, 
    pastSummaries,
    addIdea, 
    addSentence, 
    updateIdea,
    setSelectedNodeId, 
    clearIdeas,
    addPastSummary
  }), [ideas, sentences, selectedNodeId, pastSummaries, addIdea, addSentence, updateIdea, setSelectedNodeId, clearIdeas, addPastSummary]);

  return <IdeasContext.Provider value={value}>{children}</IdeasContext.Provider>;
}

export function useIdeas() {
  const ctx = useContext(IdeasContext);
  if (!ctx) throw new Error("useIdeas must be used within IdeasProvider");
  return ctx;
}


