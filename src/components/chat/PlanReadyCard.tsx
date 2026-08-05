"use client";

import { ClipboardCheck, ChevronRight } from "lucide-react";
import { openPlanWorkspace } from "@/lib/orchestrator";
import { useRunStore } from "@/store/run-store";

export function PlanReadyCard() {
  const plan = useRunStore((s) => s.plan);
  const stage = useRunStore((s) => s.stage);
  if (!plan) return null;

  const statusLabel =
    stage === "confirmed" ? "Workflow live" : stage === "executing" ? "Creating workflow…" : "Ready for review";

  return (
    <button
      type="button"
      onClick={() => openPlanWorkspace()}
      className="flex w-full max-w-[85%] items-center gap-3 rounded-lg border border-border bg-card px-3.5 py-3 text-left transition-colors hover:border-primary/40 hover:bg-accent/40"
    >
      <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground">
        <ClipboardCheck className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{plan.play.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {plan.matchedCount} accounts · {statusLabel}
        </p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </button>
  );
}
