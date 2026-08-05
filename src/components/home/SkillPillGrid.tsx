import { GitFork, ShieldAlert, Target, Repeat2, Fingerprint, Megaphone, type LucideIcon } from "lucide-react";
import { cannedObjectives } from "@/lib/mock-data/objectives";
import type { CannedObjective, ScenarioId } from "@/lib/types";

const SCENARIO_ICONS: Record<ScenarioId, LucideIcon> = {
  "oss-expansion": GitFork,
  "renewal-risk": ShieldAlert,
  "competitive-displacement": Target,
  "champion-reactivation": Repeat2,
  "signup-handoff": Fingerprint,
  "segment-abm-burst": Megaphone,
};

function SkillPill({ objective, onSelect }: { objective: CannedObjective; onSelect: (prompt: string) => void }) {
  const Icon = SCENARIO_ICONS[objective.scenarioId];
  return (
    <button
      type="button"
      onClick={() => onSelect(objective.prompt)}
      className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground transition-colors hover:border-primary/40 hover:bg-accent/60"
    >
      <Icon className="size-3.5 text-primary" />
      {objective.label}
    </button>
  );
}

export function SkillPillGrid({ onSelect }: { onSelect: (prompt: string) => void }) {
  const skills = cannedObjectives.filter((o) => o.showOnHome);
  const firstRow = skills.slice(0, 3);
  const secondRow = skills.slice(3);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex flex-wrap justify-center gap-2">
        {firstRow.map((objective) => (
          <SkillPill key={objective.id} objective={objective} onSelect={onSelect} />
        ))}
      </div>
      {secondRow.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2">
          {secondRow.map((objective) => (
            <SkillPill key={objective.id} objective={objective} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  );
}
