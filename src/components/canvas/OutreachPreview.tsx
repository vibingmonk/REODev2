"use client";

import { useState } from "react";
import { ChevronDown, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Plan } from "@/lib/types";

export function OutreachPreview({ plan }: { plan: Plan }) {
  const [openId, setOpenId] = useState<string | null>(plan.outreach[0]?.accountId ?? null);

  return (
    <div className="flex flex-col gap-2">
      {plan.outreach.map((draft) => {
        const account = plan.accounts.find((a) => a.id === draft.accountId);
        const isOpen = openId === draft.accountId;

        return (
          <div key={draft.accountId} className="overflow-hidden rounded-lg border border-border bg-card">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : draft.accountId)}
              className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left"
            >
              <div className="flex min-w-0 items-center gap-2">
                <Mail className="size-3.5 shrink-0 text-primary" />
                <span className="truncate text-xs font-medium text-foreground">
                  {account?.name ?? "Account"} — {draft.subject}
                </span>
              </div>
              <ChevronDown
                className={cn(
                  "size-3.5 shrink-0 text-muted-foreground transition-transform",
                  isOpen && "rotate-180",
                )}
              />
            </button>
            {isOpen && (
              <div className="border-t border-border px-3.5 py-3">
                <p className="whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                  {draft.body}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
