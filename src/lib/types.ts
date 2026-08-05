export type SignalKind = "github" | "package" | "hiring" | "product" | "social" | "job-change" | "signup";

export interface Signal {
  id: string;
  kind: SignalKind;
  label: string;
}

export type ScenarioId =
  | "oss-expansion"
  | "renewal-risk"
  | "competitive-displacement"
  | "champion-reactivation"
  | "signup-handoff"
  | "segment-abm-burst";

export type BuyerRole = "champion" | "economic-buyer" | "user" | "blocker";

export interface Contact {
  id: string;
  companyId: string;
  name: string;
  title: string;
  role: BuyerRole;
}

export interface Company {
  id: string;
  name: string;
  domain: string;
  initials: string;
  industry: string;
  region: "NA" | "EU" | "APAC";
  headcount: string;
  scenarios: ScenarioId[];
  intentScore: number; // 0-100
  icpFit: number; // 0-100
  whyItMatters: string;
  signals: Signal[];
}

export interface GTMPlay {
  id: string;
  name: string;
  fitScenarios: ScenarioId[];
  description: string;
  /** Reo segment this play targets/builds — shown so the Operator's actions read as real Reo primitives, not abstract scoring. */
  segmentName: string;
  /** Reo Agent (pre-built or custom) that surfaces this scenario's signal. */
  agentName: string;
  /** Where the Operator enrolls contacts once the plan is approved (Outreach, Salesloft, Apollo.io, HubSpot, Salesforce...). */
  campaignTool: string;
  /** Slack channel (or other delivery route) alerts are posted to. */
  alertChannel: string;
  /** Default cadence for the alert action (e.g. "Real-time", "Daily digest at 9:00 AM"). */
  alertFrequency: string;
  /** Ordered, scenario-specific execution steps shown during the approval → workflow-creation animation. */
  executionSteps: string[];
  /** Segment filter criteria, shown read-only in the Source node (mirrors Reo's segment builder vocabulary). */
  segmentFilters: string[];
  /** Realistic total segment size for the "Found N accounts" narrative — the detailed cards only ever show the top few, but a real segment matches far more. */
  estimatedSegmentSize: number;
}

/** Editable action-node settings, copied from the play's defaults into each Plan so they can be tweaked per-run without mutating shared mock data. */
export interface WorkflowConfig {
  campaignTool: string;
  alertChannel: string;
  alertFrequency: string;
}

export interface OutreachTemplate {
  id: string;
  playId: string;
  subject: string;
  body: string; // supports {{firstName}}, {{company}}, {{signal}}
}

export interface CannedObjective {
  id: string;
  scenarioId: ScenarioId;
  label: string;
  prompt: string;
  keywords: string[];
  defaultTarget: number;
  /** Whether this shows as a suggested pill on the home screen. Still matchable by typed objectives either way. */
  showOnHome: boolean;
}

export type ReasoningStage =
  | "understand"
  | "signals"
  | "accounts"
  | "buyers";

export interface ReasoningStepTemplate {
  id: string;
  stage: ReasoningStage;
  title: string;
  toolName: string;
  detail: (ctx: {
    objective: string;
    scenarioLabel: string;
    count: number;
    segmentName: string;
    agentName: string;
  }) => string;
}

export interface PrioritizedAccount extends Company {
  priorityScore: number;
  contacts: Contact[];
}

export interface PlanOutreach {
  accountId: string;
  subject: string;
  body: string;
}

export interface Plan {
  scenarioId: ScenarioId;
  objective: string;
  target: number;
  accounts: PrioritizedAccount[];
  /** Total accounts the segment actually matches — always >= accounts.length. The account cards only show the top few by priority. */
  matchedCount: number;
  play: GTMPlay;
  outreach: PlanOutreach[];
  workflowConfig: WorkflowConfig;
}
