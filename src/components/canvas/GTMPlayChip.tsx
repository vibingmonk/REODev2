import { Target } from "lucide-react";
import type { GTMPlay } from "@/lib/types";

export function GTMPlayChip({ play }: { play: GTMPlay }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-primary/25 bg-primary/[0.06] p-3">
      <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary">
        <Target className="size-4" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{play.name}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{play.description}</p>
      </div>
    </div>
  );
}
