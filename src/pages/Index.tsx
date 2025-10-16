import TopNav from "@/components/TopNav";
import TranscriptPanel from "@/components/TranscriptPanel";
import IdeaPanel from "@/components/IdeaPanel";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TopNav />
      
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-8rem)]">
          <TranscriptPanel />
          <IdeaPanel />
        </div>
      </main>
    </div>
  );
};

export default Index;
