import { Button } from "@/components/ui/button";

interface IdeaNodeProps {
  idea: string;
}

const IdeaNode = ({ idea }: IdeaNodeProps) => {
  // TODO: implement node actions
  const handleAction1 = () => {
    console.log("Action 1");
  };

  const handleAction2 = () => {
    console.log("Action 2");
  };

  const handleAction3 = () => {
    console.log("Action 3");
  };

  return (
    <div className="bg-card rounded-2xl shadow-sm border border-border p-5">
      <p className="text-foreground mb-4 leading-relaxed">{idea}</p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={handleAction1}
          className="rounded-full flex-1"
        >
          Action 1
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleAction2}
          className="rounded-full flex-1"
        >
          Action 2
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleAction3}
          className="rounded-full flex-1"
        >
          Action 3
        </Button>
      </div>
    </div>
  );
};

export default IdeaNode;
