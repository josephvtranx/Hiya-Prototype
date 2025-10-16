import IdeaNode from "./IdeaNode";

const IdeaPanel = () => {
  // TODO: fetch idea nodes from backend or state
  const placeholderIdeas = [
    "Schedule a follow-up meeting to discuss the project timeline and deliverables.",
    "Research competitive pricing strategies for the new product launch.",
    "Draft an email to the team summarizing today's key decisions and action items.",
  ];

  return (
    <div className="bg-card rounded-2xl shadow-md border border-border h-full flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border">
        <h2 className="text-xl font-semibold text-foreground">Idea Nodes</h2>
      </div>

      {/* Nodes Content */}
      <div className="flex-1 px-6 py-6 overflow-y-auto">
        <div className="space-y-4">
          {placeholderIdeas.length > 0 ? (
            placeholderIdeas.map((idea, index) => (
              <IdeaNode key={index} idea={idea} />
            ))
          ) : (
            <p className="text-muted-foreground text-sm text-center py-8">
              No ideas captured yet. Start a conversation to generate ideas.
            </p>
          )}
          {/* TODO: Dynamically render idea nodes from state */}
        </div>
      </div>
    </div>
  );
};

export default IdeaPanel;
