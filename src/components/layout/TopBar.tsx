"use client";

import { ArrowRight, Pencil } from "lucide-react";
import { openPlanWorkspace } from "@/lib/orchestrator";
import { useRunStore } from "@/store/run-store";

export function TopBar() {
  const objective = useRunStore((s) => s.objective);
  const plan = useRunStore((s) => s.plan);
  const stage = useRunStore((s) => s.stage);

  const title = objective
    ? objective.length > 60
      ? `${objective.slice(0, 60)}…`
      : objective
    : "New Session";

  return (
    <div className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-4">
      <p className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{title}</p>
      <Pencil className="size-3 shrink-0 text-muted-foreground/60" />

      {plan && (
        <button
          type="button"
          onClick={() => openPlanWorkspace()}
          className="ml-2 flex shrink-0 items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent/40"
        >
          {stage === "confirmed" ? "View workflow" : "View plan"}
          <ArrowRight className="size-3.5" />
        </button>
      )}
    </div>
  );
}
