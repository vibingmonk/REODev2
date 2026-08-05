"use client";

import { Database, FileText, LayoutGrid, Plus, Share2, Sparkles, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRunStore } from "@/store/run-store";

const DECORATIVE_ICONS = [LayoutGrid, FileText, Share2, Target, Database];

export function Sidebar() {
  const resetAll = useRunStore((s) => s.resetAll);

  return (
    <div className="flex h-full w-14 shrink-0 flex-col items-center gap-2 border-r border-border bg-sidebar py-3">
      <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Sparkles className="size-4" />
      </div>

      <button
        type="button"
        onClick={() => resetAll()}
        title="New session"
        className="mt-2 flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
      >
        <Plus className="size-4" />
      </button>

      <div className="my-1 h-px w-6 bg-border" />

      {DECORATIVE_ICONS.map((Icon, i) => (
        <div
          key={i}
          className={cn(
            "flex size-8 items-center justify-center rounded-lg text-muted-foreground/50",
          )}
        >
          <Icon className="size-4" />
        </div>
      ))}

      <div className="mt-auto flex size-8 items-center justify-center rounded-full bg-secondary text-xs font-medium text-secondary-foreground">
        R
      </div>
    </div>
  );
}
