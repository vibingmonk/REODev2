import { cn } from "@/lib/utils";

export function PriorityScoreBadge({ score }: { score: number }) {
  const tier = score >= 85 ? "high" : score >= 70 ? "mid" : "low";

  return (
    <div
      className={cn(
        "flex shrink-0 flex-col items-center justify-center rounded-lg border px-2.5 py-1 text-center leading-none",
        tier === "high" && "border-primary/30 bg-primary/10 text-primary",
        tier === "mid" && "border-accent-foreground/20 bg-accent/60 text-accent-foreground",
        tier === "low" && "border-border bg-muted text-muted-foreground",
      )}
      title="Priority score (intent × ICP fit)"
    >
      <span className="text-sm font-semibold tabular-nums">{score}</span>
      <span className="text-[9px] uppercase tracking-wide opacity-80">score</span>
    </div>
  );
}
