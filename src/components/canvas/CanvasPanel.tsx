"use client";

import { WorkflowCanvas } from "@/components/canvas/WorkflowCanvas";
import { useRunStore } from "@/store/run-store";

export function CanvasPanel() {
  const stage = useRunStore((s) => s.stage);

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-border px-4">
        <div>
          <p className="text-sm font-medium text-foreground">Plan preview</p>
        </div>
        <p className="text-xs text-muted-foreground">
          {stage === "plan" && "Ready for review"}
          {stage === "executing" && "Creating the workflow…"}
          {stage === "confirmed" && "Workflow live"}
        </p>
      </div>

      <div className="min-h-0 flex-1">
        <WorkflowCanvas />
      </div>
    </div>
  );
}
