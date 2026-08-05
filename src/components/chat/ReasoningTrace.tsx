"use client";

import { ToolCallRow, type ToolCallStatus } from "@/components/chat/ToolCallRow";
import { reasoningSteps } from "@/lib/mock-data/reasoning-steps";
import { plays } from "@/lib/mock-data/plays";
import { SCENARIO_LABELS } from "@/lib/scenario-engine";
import { useRunStore } from "@/store/run-store";

export function ReasoningTrace() {
  const revealedSteps = useRunStore((s) => s.revealedSteps);
  const isThinking = useRunStore((s) => s.isThinking);
  const objective = useRunStore((s) => s.objective);
  const scenarioId = useRunStore((s) => s.scenarioId);
  const pendingAccountCount = useRunStore((s) => s.pendingAccountCount);

  const scenarioLabel = scenarioId ? SCENARIO_LABELS[scenarioId] : "";
  const play = scenarioId ? plays.find((p) => p.fitScenarios.includes(scenarioId)) : undefined;
  const nextStageIndex = reasoningSteps.findIndex((s) => !revealedSteps.includes(s.stage));
  const doneCount = revealedSteps.length;
  const total = reasoningSteps.length;

  return (
    <div className="rounded-lg border border-border bg-card px-3">
      <p className="border-b border-border py-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {doneCount} done · {total} tools
      </p>
      {reasoningSteps.map((step, i) => {
        const isDone = revealedSteps.includes(step.stage);
        const isActive = !isDone && i === nextStageIndex && isThinking;
        const status: ToolCallStatus = isDone ? "done" : isActive ? "active" : "pending";

        return (
          <ToolCallRow
            key={step.id}
            toolName={step.toolName}
            detail={step.detail({
              objective,
              scenarioLabel,
              count: pendingAccountCount,
              segmentName: play?.segmentName ?? "",
              agentName: play?.agentName ?? "",
            })}
            status={status}
          />
        );
      })}
    </div>
  );
}
