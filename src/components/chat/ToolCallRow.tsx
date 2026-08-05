"use client";

import { useState } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToolCallStatus = "pending" | "active" | "done";

export function ToolCallRow({
  toolName,
  detail,
  status,
}: {
  toolName: string;
  detail: string;
  status: ToolCallStatus;
}) {
  const [expanded, setExpanded] = useState(false);
  const canExpand = status !== "pending";

  return (
    <div className="border-b border-border last:border-b-0">
      <button
        type="button"
        disabled={!canExpand}
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center gap-2.5 py-2 text-left disabled:cursor-default"
      >
        <span
          className={cn(
            "flex size-3.5 shrink-0 items-center justify-center rounded-full",
            status === "done" && "bg-primary",
            status === "active" && "bg-primary/20",
            status === "pending" && "bg-muted",
          )}
        >
          {status === "active" && <Loader2 className="size-3 animate-spin text-primary" />}
        </span>
        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "block truncate font-mono text-xs",
              status === "pending" ? "text-muted-foreground/60" : "text-foreground",
            )}
          >
            {toolName}
          </span>
          {status !== "pending" && (
            <span className="block text-[11px] text-muted-foreground">{detail.length} chars</span>
          )}
        </span>
        {canExpand && (
          <ChevronDown
            className={cn(
              "size-3.5 shrink-0 text-muted-foreground transition-transform",
              expanded && "rotate-180",
            )}
          />
        )}
      </button>
      {expanded && canExpand && (
        <div className="pb-2.5 pl-6 text-xs leading-relaxed text-muted-foreground">{detail}</div>
      )}
    </div>
  );
}
