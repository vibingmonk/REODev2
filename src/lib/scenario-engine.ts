import { companies } from "@/lib/mock-data/companies";
import { contacts } from "@/lib/mock-data/contacts";
import { plays } from "@/lib/mock-data/plays";
import { outreachTemplates } from "@/lib/mock-data/outreach-templates";
import { cannedObjectives, DEFAULT_SCENARIO_ID } from "@/lib/mock-data/objectives";
import type {
  Company,
  Plan,
  PlanOutreach,
  PrioritizedAccount,
  ScenarioId,
  WorkflowConfig,
} from "@/lib/types";

export interface ParsedObjective {
  scenarioId: ScenarioId;
  scenarioLabel: string;
  objective: string;
  target: number;
  region?: Company["region"];
  /** False when no canned objective's keywords matched — the scenario is a fallback guess, not a real read. */
  matched: boolean;
}

const REGION_KEYWORDS: Record<Company["region"], string[]> = {
  EU: ["eu", "europe", "european"],
  NA: ["na", "north america", "us", "u.s.", "usa", "united states"],
  APAC: ["apac", "asia", "asia-pacific", "asia pacific"],
};

function extractTarget(text: string, fallback: number): number {
  const match = text.match(/(\d{1,4})\s*(qualified\s+)?meetings?/i) ?? text.match(/(\d{1,4})\s*accounts?/i);
  if (match) {
    const n = parseInt(match[1], 10);
    if (!Number.isNaN(n) && n > 0) return n;
  }
  return fallback;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractRegion(text: string): Company["region"] | undefined {
  for (const [region, keywords] of Object.entries(REGION_KEYWORDS) as [Company["region"], string[]][]) {
    if (keywords.some((k) => new RegExp(`\\b${escapeRegExp(k)}\\b`, "i").test(text))) return region;
  }
  return undefined;
}

export const SCENARIO_LABELS: Record<ScenarioId, string> = {
  "oss-expansion": "OSS → Pipeline expansion",
  "renewal-risk": "renewal risk",
  "competitive-displacement": "competitive displacement",
  "champion-reactivation": "champion reactivation",
  "signup-handoff": "sign-up → sales handoff",
  "segment-abm-burst": "coordinated ads + outreach campaign",
};

export function parseObjective(rawText: string): ParsedObjective {
  const lower = rawText.toLowerCase();

  let bestMatch = cannedObjectives.find((o) => o.prompt.toLowerCase() === lower);

  if (!bestMatch) {
    let bestScore = 0;
    for (const objective of cannedObjectives) {
      const score = objective.keywords.reduce(
        (acc, kw) => acc + (lower.includes(kw) ? 1 : 0),
        0,
      );
      if (score > bestScore) {
        bestScore = score;
        bestMatch = objective;
      }
    }
  }

  const fallback = cannedObjectives.find((o) => o.scenarioId === DEFAULT_SCENARIO_ID)!;
  const chosen = bestMatch ?? fallback;

  return {
    scenarioId: chosen.scenarioId,
    scenarioLabel: SCENARIO_LABELS[chosen.scenarioId],
    objective: rawText.trim() || chosen.prompt,
    target: extractTarget(rawText, chosen.defaultTarget),
    region: extractRegion(rawText),
    matched: bestMatch !== undefined,
  };
}

export interface ChangeRequestResult {
  target?: number;
  region?: Company["region"] | null; // null = explicitly clear filter
}

export function parseChangeRequest(rawText: string, currentTarget: number): ChangeRequestResult {
  const lower = rawText.toLowerCase();
  const result: ChangeRequestResult = {};

  const target = extractTarget(rawText, currentTarget);
  if (target !== currentTarget) result.target = target;

  if (/(all region|any region|remove.*filter|clear.*filter|no filter)/.test(lower)) {
    result.region = null;
  } else {
    const region = extractRegion(rawText);
    if (region) result.region = region;
  }

  return result;
}

function scoreAccount(company: Company): number {
  return Math.round(company.intentScore * 0.6 + company.icpFit * 0.4);
}

export function buildPlan(params: {
  scenarioId: ScenarioId;
  objective: string;
  target: number;
  region?: Company["region"] | null;
  /** Pass the previous plan's workflowConfig through on rebuilds so canvas edits (channel, frequency, campaign tool) survive target/region changes. Omit for a fresh objective — defaults are taken from the play. */
  workflowConfig?: WorkflowConfig;
}): Plan {
  const { scenarioId, objective, target, region } = params;

  const pool = companies.filter(
    (c) => c.scenarios.includes(scenarioId) && (!region || c.region === region),
  );

  const prioritized: PrioritizedAccount[] = pool
    .map((company) => ({
      ...company,
      priorityScore: scoreAccount(company),
      contacts: contacts.filter((c) => c.companyId === company.id),
    }))
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .slice(0, 6);

  const play = plays.find((p) => p.fitScenarios.includes(scenarioId))!;
  const template = outreachTemplates.find((t) => t.playId === play.id)!;

  // The detailed cards only ever show the top few accounts, but a real segment
  // matches far more — report that larger, realistic total in the narrative
  // (chat message, reasoning trace) instead of the literal card count.
  const matchedCount =
    prioritized.length === 0 ? 0 : Math.max(prioritized.length, Math.round(play.estimatedSegmentSize * (region ? 0.4 : 1)));

  const outreach: PlanOutreach[] = prioritized.slice(0, 3).map((account) => {
    const recipient =
      account.contacts.find((c) => c.role === "champion") ??
      account.contacts.find((c) => c.role === "economic-buyer") ??
      account.contacts[0];
    const firstName = recipient?.name.split(" ")[0] ?? "there";
    const signal = account.signals[0]?.label ?? "recent activity";

    return {
      accountId: account.id,
      subject: template.subject.replaceAll("{{firstName}}", firstName).replaceAll("{{company}}", account.name),
      body: template.body
        .replaceAll("{{firstName}}", firstName)
        .replaceAll("{{company}}", account.name)
        .replaceAll("{{signal}}", signal),
    };
  });

  const workflowConfig: WorkflowConfig = params.workflowConfig ?? {
    campaignTool: play.campaignTool,
    alertChannel: play.alertChannel,
    alertFrequency: play.alertFrequency,
  };

  return {
    scenarioId,
    objective,
    target,
    accounts: prioritized,
    matchedCount,
    play,
    outreach,
    workflowConfig,
  };
}
