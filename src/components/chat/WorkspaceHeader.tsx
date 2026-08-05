"use client";

import { ArrowLeft, Check, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { approvePlan, rejectPlan } from "@/lib/orchestrator";
import { useRunStore } from "@/store/run-store";

export function WorkspaceHeader() {
  const plan = useRunStore((s) => s.plan);
  const stage = useRunStore((s) => s.stage);
  const isBusy = useRunStore((s) => s.isBusy);
  const setWorkspaceCollapsed = useRunStore((s) => s.setWorkspaceCollapsed);

  if (!plan) return null;

  return (
    <div className="flex min-h-12 shrink-0 flex-wrap items-center gap-2 border-b border-border px-2 py-2 sm:px-3">
      <button
        type="button"
        onClick={() => setWorkspaceCollapsed(true)}
        title="Back to chat"
        className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
      </button>

      <p className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{plan.play.name}</p>

      {stage === "plan" && (
        <div className="flex shrink-0 items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            disabled={isBusy}
            className="border-destructive/30 text-destructive hover:bg-destructive/10"
            onClick={() => rejectPlan()}
          >
            <X className="size-3.5" />
            Reject
          </Button>
          <Button size="sm" disabled={isBusy} onClick={() => approvePlan()}>
            <Check className="size-3.5" />
            <span className="hidden sm:inline">Approve & create workflow</span>
            <span className="sm:hidden">Approve</span>
          </Button>
        </div>
      )}

      {stage === "executing" && (
        <div className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
          <Loader2 className="size-3.5 animate-spin" />
          Creating workflow…
        </div>
      )}

      {stage === "confirmed" && (
        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
          Workflow live
        </span>
      )}
    </div>
  );
}
