import TopNav from "@/components/TopNav";
import TranscriptPanel from "@/components/TranscriptPanel";
import IdeaPanel from "@/components/IdeaPanel";
import ActionsPanel from "@/components/ActionsPanel";
import { useIdeas } from "@/lib/ideasContext";

const Index = () => {
  const { ideas, selectedNodeId } = useIdeas();
  const selectedNode = ideas.find(node => node.id === selectedNodeId) || null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TopNav />
      
      <main className="flex-1 w-full px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
          <TranscriptPanel />
          <IdeaPanel />
          <ActionsPanel selectedNode={selectedNode} />
        </div>
      </main>
    </div>
  );
};

export default Index;
