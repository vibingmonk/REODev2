import { ListFilter } from "lucide-react";
import { AccountList } from "@/components/canvas/AccountList";
import type { PrioritizedAccount } from "@/lib/types";

const FILTER_VALUE_OPTIONS: Record<string, string[]> = {
  "Activity Type": [
    "Code Interaction — PR merged or repo starred",
    "Code Interaction — 5+ contributors active",
    "Social — competitor mention or migration question",
    "Product sign-up (deanonymized)",
  ],
  "ICP Fit Score": ["Any", "Weak or higher", "Moderate or higher", "Strong"],
  "New company ICP Fit Score": ["Any", "Moderate or higher", "Strong"],
  "Dev Funnel Stage": ["Awareness", "Trial", "Evaluating or later", "Existing customer"],
  "Product usage change": [
    "Down more than 10% in last 30 days",
    "Down more than 20% in last 90 days",
    "Flat or declining in last 90 days",
  ],
  "Renewal date": ["Within 30 days", "Within 60 days", "Within 90 days"],
  Technographics: ["Currently on a competitor", "No competitor detected", "Multiple vendors detected"],
  "Contact status": ["Current champion", "Former champion or advocate", "Economic buyer (inactive)"],
  "Job change": ["New role in last 30 days", "New role in last 90 days", "New role in last 6 months"],
  "Buyer Prediction": ["Likely buyer", "Possible buyer", "Unlikely buyer"],
};

const ACTIVITY_COUNT_OPTIONS = [
  "Activity count greater than 1 in last 7 days",
  "Activity count greater than 2 in last 14 days",
  "Activity count greater than 3 in last 30 days",
  "Activity count greater than 5 in last 60 days",
];

const selectClass = "min-w-0 rounded border border-border bg-card px-1.5 py-0.5 text-xs text-foreground";

function withCurrent(options: string[], current: string) {
  return options.includes(current) ? options : [current, ...options];
}

function splitFilter(filter: string): { label: string; value: string } | null {
  const idx = filter.indexOf(": ");
  if (idx === -1) return null;
  return { label: filter.slice(0, idx), value: filter.slice(idx + 2) };
}

export function SegmentSummaryCard({
  segmentName,
  filters,
  accounts,
  matchedCount,
  editable = false,
  onFilterChange,
}: {
  segmentName: string;
  filters: string[];
  accounts: PrioritizedAccount[];
  matchedCount: number;
  editable?: boolean;
  onFilterChange?: (index: number, value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-xs font-semibold text-foreground">{segmentName}</p>
        <div className="mt-1.5 flex flex-col gap-1.5">
          {filters.map((filter, i) => {
            const parsed = splitFilter(filter);
            const valueOptions = parsed ? FILTER_VALUE_OPTIONS[parsed.label] : undefined;

            return (
              <div key={i} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <ListFilter className="size-3 shrink-0 text-primary/70" />
                {!editable ? (
                  <span>{filter}</span>
                ) : parsed && valueOptions ? (
                  <span className="flex flex-wrap items-center gap-1">
                    <span className="font-medium text-foreground">{parsed.label}:</span>
                    <select
                      value={parsed.value}
                      onChange={(e) => onFilterChange?.(i, `${parsed.label}: ${e.target.value}`)}
                      className={selectClass}
                    >
                      {withCurrent(valueOptions, parsed.value).map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </span>
                ) : (
                  <select
                    value={filter}
                    onChange={(e) => onFilterChange?.(i, e.target.value)}
                    className={selectClass}
                  >
                    {withCurrent(ACTIVITY_COUNT_OPTIONS, filter).map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            );
          })}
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
