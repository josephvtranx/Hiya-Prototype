import IdeaNode from "./IdeaNode";
import { useIdeas } from "@/lib/ideasContext";

const IdeaPanel = () => {
  const { ideas, selectedNodeId, setSelectedNodeId } = useIdeas();

  return (
    <div className="bg-card rounded-2xl shadow-md border border-border h-full flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border">
        <h2 className="text-xl font-semibold text-foreground">Idea Nodes</h2>
      </div>

      {/* Nodes Content */}
      <div className="flex-1 px-6 py-6 overflow-y-auto">
        <div className="space-y-4">
          {ideas.length > 0 ? (
            ideas.map((node) => (
              <IdeaNode 
                key={node.id} 
                idea={node.idea} 
                node={node} 
                isSelected={selectedNodeId === node.id}
                onSelect={() => setSelectedNodeId(selectedNodeId === node.id ? null : node.id)}
              />
            ))
          ) : (
            <p className="text-muted-foreground text-sm text-center py-8">
              No ideas captured yet. Start a conversation to generate ideas.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default IdeaPanel;
