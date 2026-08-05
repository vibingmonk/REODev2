import { GitFork, Package, Users, Activity, MessageCircle, ArrowRightLeft, Fingerprint } from "lucide-react";
import type { Signal, SignalKind } from "@/lib/types";

const ICONS: Record<SignalKind, React.ComponentType<{ className?: string }>> = {
  github: GitFork,
  package: Package,
  hiring: Users,
  product: Activity,
  social: MessageCircle,
  "job-change": ArrowRightLeft,
  signup: Fingerprint,
};

export function SignalBadgeRow({ signals }: { signals: Signal[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      {signals.map((signal) => {
        const Icon = ICONS[signal.kind];
        return (
          <div
            key={signal.id}
            className="flex items-start gap-1.5 text-xs text-muted-foreground"
          >
            <Icon className="mt-0.5 size-3.5 shrink-0 text-primary/80" />
            <span>{signal.label}</span>
          </div>
        );
      })}
    </div>
  );
}
