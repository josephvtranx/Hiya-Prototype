import { IdeaNodeData } from "@/lib/ideasContext";

interface IdeaNodeProps {
  idea: string;
  node?: IdeaNodeData;
  isSelected?: boolean;
  onSelect?: () => void;
}

const IdeaNode = ({ idea, node, isSelected = false, onSelect }: IdeaNodeProps) => {
  return (
    <div 
      className={`bg-card rounded-2xl shadow-sm border cursor-pointer hover:shadow-md transition-all duration-300 ease-out p-4 ${
        isSelected ? 'border-primary shadow-lg' : 'border-border'
      }`}
      onClick={onSelect}
      data-idea-id={node?.id}
    >
      <p className="text-foreground leading-relaxed">{idea}</p>
      
      {/* Visual indicators */}
      <div className="flex items-center justify-between mt-2">
        {node?.sentenceIds && node.sentenceIds.length > 0 && (
          <div className="text-xs text-muted-foreground">
            Connected to {node.sentenceIds.length} sentence{node.sentenceIds.length !== 1 ? 's' : ''}
          </div>
        )}
        {node && !node.enriched && (
          <div className="text-xs text-primary flex items-center gap-1">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
            Enriching...
          </div>
        )}
        {node && node.enriched && (
          <div className="text-xs text-green-600 flex items-center gap-1">
            <div className="w-2 h-2 bg-green-600 rounded-full"></div>
            Ready
          </div>
        )}
      </div>
    </div>
  );
};

export default IdeaNode;
