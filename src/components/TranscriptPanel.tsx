import { Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";

const TranscriptPanel = () => {
  // TODO: implement speech-to-text logic
  const isRecording = false;

  const handleStartRecording = () => {
    // TODO: start recording
    console.log("Start recording");
  };

  const handleStopRecording = () => {
    // TODO: stop recording
    console.log("Stop recording");
  };

  return (
    <div className="bg-card rounded-2xl shadow-md border border-border h-full flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">Transcript</h2>
        <div className="flex gap-2">
          <Button
            variant={isRecording ? "secondary" : "default"}
            size="sm"
            onClick={handleStartRecording}
            disabled={isRecording}
            className="rounded-full"
          >
            <Mic className="h-4 w-4 mr-2" />
            Start
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleStopRecording}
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
          <p className="text-muted-foreground text-sm">
            {isRecording 
              ? "Listening... Your transcript will appear here."
              : "Press Start to begin recording your conversation."}
          </p>
          {/* TODO: Stream transcript lines here */}
        </div>
      </div>
    </div>
  );
};

export default TranscriptPanel;
