import { IdeaNodeData } from "@/lib/ideasContext";

interface ActionsPanelProps {
  selectedNode: IdeaNodeData | null;
}

const ActionsPanel = ({ selectedNode }: ActionsPanelProps) => {
  if (!selectedNode) {
    return (
      <div className="bg-card rounded-2xl shadow-md border border-border h-full flex flex-col">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-xl font-semibold text-foreground">Actions</h2>
        </div>
        <div className="flex-1 px-6 py-6 overflow-y-auto">
          <p className="text-muted-foreground text-sm text-center py-8">
            Click an idea node to see its actions here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl shadow-md border border-border h-full flex flex-col">
      <div className="px-6 py-4 border-b border-border">
        <h2 className="text-xl font-semibold text-foreground">Actions</h2>
        <p className="text-sm text-muted-foreground mt-1">For: {selectedNode.idea}</p>
      </div>
      
      <div className="flex-1 px-6 py-6 overflow-y-auto">
        <div className="space-y-4">
          {/* Show answer first if it's a question */}
          {selectedNode.answer && (
            <div className="bg-primary/10 rounded-xl p-4 border border-primary/20">
              <h3 className="text-sm font-medium text-primary mb-2">Answer</h3>
              <p className="text-sm text-foreground leading-relaxed">{selectedNode.answer}</p>
            </div>
          )}
          
          {/* Always show extensions */}
          {selectedNode.extensions && selectedNode.extensions.length > 0 && (
            <div className="bg-secondary rounded-xl p-4 border border-border">
              <h3 className="text-sm font-medium text-foreground mb-3">
                {selectedNode.answer ? "Follow-up Ideas" : "Conversation Ideas"}
              </h3>
              <div className="space-y-2">
                {selectedNode.extensions.map((extension, index) => (
                  <div key={index} className="text-sm text-foreground leading-relaxed p-2 bg-background rounded-lg border border-border/50">
                    {extension}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Show conversation pivots */}
          {selectedNode.pivots && selectedNode.pivots.length > 0 && (
            <div className="bg-accent/20 rounded-xl p-4 border border-accent/30">
              <h3 className="text-sm font-medium text-accent-foreground mb-3">Conversation Pivots</h3>
              <div className="space-y-2">
                {selectedNode.pivots.map((pivot, index) => (
                  <div key={index} className="text-sm text-accent-foreground leading-relaxed p-2 bg-background rounded-lg border border-accent/20">
                    {pivot}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Fallback if no extensions or pivots */}
          {(!selectedNode.extensions || selectedNode.extensions.length === 0) && 
           (!selectedNode.pivots || selectedNode.pivots.length === 0) && 
           !selectedNode.answer && (
            <div className="bg-secondary rounded-xl p-4 border border-border">
              <h3 className="text-sm font-medium text-foreground mb-2">No Extensions Available</h3>
              <p className="text-sm text-muted-foreground">No conversation ideas were generated for this topic.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActionsPanel;
