"use client";

import { useState } from "react";
import { Check, ChevronDown, Loader2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type WorkflowNodeStatus = "done" | "active" | "pending";

export function WorkflowNode({
  icon: Icon,
  title,
  summary,
  status,
  defaultExpanded = false,
  isLast = false,
  children,
}: {
  icon: LucideIcon;
  title: string;
  summary: string;
  status: WorkflowNodeStatus;
  defaultExpanded?: boolean;
  isLast?: boolean;
  children?: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const canExpand = Boolean(children);

  return (
    <div className="relative">
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <button
          type="button"
          disabled={!canExpand}
          onClick={() => setExpanded((v) => !v)}
          className="flex w-full items-center gap-3 px-3.5 py-3 text-left disabled:cursor-default"
        >
          <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
            <Icon className="size-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">{title}</p>
            <p className="truncate text-xs text-muted-foreground">{summary}</p>
          </div>
          <span
            className={cn(
              "flex size-5 shrink-0 items-center justify-center rounded-full border",
              status === "done" && "border-primary bg-primary text-primary-foreground",
              status === "active" && "border-primary text-primary",
              status === "pending" && "border-border text-muted-foreground",
            )}
          >
            {status === "done" && <Check className="size-3" />}
            {status === "active" && <Loader2 className="size-3 animate-spin" />}
          </span>
          {canExpand && (
            <ChevronDown
              className={cn(
                "size-4 shrink-0 text-muted-foreground transition-transform",
                expanded && "rotate-180",
              )}
            />
          )}
        </button>
        {expanded && canExpand && <div className="border-t border-border px-3.5 py-3">{children}</div>}
      </div>
      {!isLast && (
        <div className="flex justify-start pl-[1.15rem]">
          <div className="h-5 w-px bg-border" />
        </div>
      )}
    </div>
  );
}
