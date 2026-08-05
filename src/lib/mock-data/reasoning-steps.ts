import type { ReasoningStepTemplate } from "@/lib/types";

export const reasoningSteps: ReasoningStepTemplate[] = [
  {
    id: "step-understand",
    stage: "understand",
    title: "Understand the goal",
    toolName: "parse_objective",
    detail: ({ objective, scenarioLabel }) =>
      `Parsing objective: "${objective}". This maps to a ${scenarioLabel} motion — I'll plan discovery, prioritization, buyer mapping, and outreach around that.`,
  },
  {
    id: "step-signals",
    stage: "signals",
    title: "Run the Reo Agent",
    toolName: "reo.agents.run",
    detail: ({ agentName }) =>
      `Running Reo Agent "${agentName}" across developer activity, product usage, hiring signals, and community mentions in the Developer Knowledge Graph.`,
  },
  {
    id: "step-accounts",
    stage: "accounts",
    title: "Build segment & prioritize",
    toolName: "reo.segments.build",
    detail: ({ count, segmentName }) =>
      `Building segment "${segmentName}" and scoring matched accounts on intent strength and ICP fit. ${count} accounts cleared the bar — ranking by priority.`,
  },
  {
    id: "step-buyers",
    stage: "buyers",
    title: "Map buying committee",
    toolName: "reo.graph.buying_committee",
    detail: () =>
      "Mapping the likely buying committee for each prioritized account from the Developer Knowledge Graph — champion, economic buyer, and any blockers to route around.",
  },
];
