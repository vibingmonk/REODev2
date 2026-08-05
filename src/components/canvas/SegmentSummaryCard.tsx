import { ListFilter } from "lucide-react";
import { AccountList } from "@/components/canvas/AccountList";
import type { PrioritizedAccount } from "@/lib/types";

export function SegmentSummaryCard({
  segmentName,
  filters,
  accounts,
  matchedCount,
}: {
  segmentName: string;
  filters: string[];
  accounts: PrioritizedAccount[];
  matchedCount: number;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-xs font-semibold text-foreground">{segmentName}</p>
        <div className="mt-1.5 flex flex-col gap-1">
          {filters.map((filter) => (
            <div key={filter} className="flex items-start gap-1.5 text-xs text-muted-foreground">
              <ListFilter className="mt-0.5 size-3 shrink-0 text-primary/70" />
              <span>{filter}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground/80">
          Showing top {accounts.length} of {matchedCount} matched accounts
        </p>
        <AccountList accounts={accounts} />
      </div>
    </div>
  );
}
