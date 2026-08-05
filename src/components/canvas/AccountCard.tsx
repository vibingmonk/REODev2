"use client";

import { motion } from "motion/react";
import { PriorityScoreBadge } from "@/components/canvas/PriorityScoreBadge";
import { SignalBadgeRow } from "@/components/canvas/SignalBadgeRow";
import { BuyingCommitteeList } from "@/components/canvas/BuyingCommitteeList";
import type { PrioritizedAccount } from "@/lib/types";

export function AccountCard({
  account,
  index,
}: {
  account: PrioritizedAccount;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
      className="rounded-lg border border-border bg-card p-3.5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-secondary text-xs font-semibold text-secondary-foreground">
            {account.initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{account.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {account.industry} · {account.region} · {account.headcount} employees
            </p>
          </div>
        </div>
        <PriorityScoreBadge score={account.priorityScore} />
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{account.whyItMatters}</p>

      <div className="mt-3">
        <SignalBadgeRow signals={account.signals} />
      </div>

      <div className="mt-3">
        <BuyingCommitteeList contacts={account.contacts} />
      </div>
    </motion.div>
  );
}
