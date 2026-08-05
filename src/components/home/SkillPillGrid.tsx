import { GitFork, ShieldAlert, Target, Repeat2, Fingerprint, Megaphone, type LucideIcon } from "lucide-react";
import { cannedObjectives } from "@/lib/mock-data/objectives";
import { handleObjectiveSubmit } from "@/lib/orchestrator";
import type { ScenarioId } from "@/lib/types";

const SCENARIO_ICONS: Record<ScenarioId, LucideIcon> = {
  "oss-expansion": GitFork,
  "renewal-risk": ShieldAlert,
  "competitive-displacement": Target,
  "champion-reactivation": Repeat2,
  "signup-handoff": Fingerprint,
  "segment-abm-burst": Megaphone,
};

export function SkillPillGrid() {
  const skills = cannedObjectives.filter((o) => o.showOnHome);

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-xs font-medium tracking-wide text-muted-foreground"></p>
      <div className="flex flex-wrap justify-center gap-2">
        {skills.map((objective) => {
          const Icon = SCENARIO_ICONS[objective.scenarioId];
          return (
            <button
              key={objective.id}
              type="button"
              onClick={() => void handleObjectiveSubmit(objective.prompt)}
              className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground transition-colors hover:border-primary/40 hover:bg-accent/60"
            >
              <Icon className="size-3.5 text-primary" />
              {objective.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
