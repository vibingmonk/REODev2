import type { CannedObjective } from "@/lib/types";

export const cannedObjectives: CannedObjective[] = [
  {
    id: "obj-oss",
    scenarioId: "oss-expansion",
    label: "Turn OSS activity into a pipeline playbook",
    prompt:
      "Find expansion opportunities from our OSS community, build a playbook, and generate 20 qualified meetings this month.",
    keywords: ["oss", "open source", "open-source", "community", "expansion", "github", "contributor", "playbook"],
    defaultTarget: 20,
    showOnHome: true,
  },
  {
    id: "obj-renewal",
    scenarioId: "renewal-risk",
    label: "Flag accounts at risk ahead of renewal",
    prompt: "Find accounts at risk of churn ahead of renewal and get ahead of it with outreach.",
    keywords: ["renewal", "churn", "risk", "at-risk", "retention", "renew"],
    defaultTarget: 10,
    showOnHome: false,
  },
  {
    id: "obj-competitive",
    scenarioId: "competitive-displacement",
    label: "Surface competitive displacement targets",
    prompt:
      "Find companies showing signals they're unhappy with a competitor and pitch a migration.",
    keywords: ["competitor", "competitive", "displacement", "migrate", "migration", "switch"],
    defaultTarget: 15,
    showOnHome: false,
  },
  {
    id: "obj-champion",
    scenarioId: "champion-reactivation",
    label: "Reconnect with champions who've changed jobs",
    prompt:
      "Find past champions who've switched to a new company and turn them into pipeline this month.",
    keywords: [
      "champion",
      "job change",
      "job switch",
      "changed jobs",
      "new company",
      "moved to",
      "former customer",
    ],
    defaultTarget: 12,
    showOnHome: true,
  },
  {
    id: "obj-signup",
    scenarioId: "signup-handoff",
    label: "Route high-intent sign-ups to sales",
    prompt:
      "Identify anonymous product sign-ups that look like buyers and hand qualified ones to sales this week.",
    keywords: ["sign-up", "signup", "deanonymize", "anonymous", "product sign-up", "trial", "plg"],
    defaultTarget: 15,
    showOnHome: true,
  },
  {
    id: "obj-abm",
    scenarioId: "segment-abm-burst",
    label: "Launch a coordinated ads + outreach campaign",
    prompt:
      "Build a high-intent OSS segment and launch a coordinated ads and outreach campaign this month.",
    keywords: ["abm", "ads", "linkedin ads", "segment", "campaign", "outbound push", "outreach", "coordinated"],
    defaultTarget: 25,
    showOnHome: true,
  },
];

export const DEFAULT_SCENARIO_ID = "oss-expansion";
