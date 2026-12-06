import { useRunStore } from "@/store/run-store";
import { reasoningSteps } from "@/lib/mock-data/reasoning-steps";
import { cannedObjectives } from "@/lib/mock-data/objectives";
import { buildPlan, parseChangeRequest, parseObjective, SCENARIO_LABELS } from "@/lib/scenario-engine";
import type { Company, Plan } from "@/lib/types";

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function planSummaryMessage(plan: Plan): string {
  const accountWord = plan.matchedCount === 1 ? "account" : "accounts";
  return (
    `Found ${plan.matchedCount} ${accountWord} that match, prioritized by intent and ICP fit. ` +
    `Selected play: "${plan.play.name}". I've drafted outreach for the top ${plan.outreach.length}. ` +
    `Take a look on the right — approve to create the workflow, or tell me what to change.`
  );
}

async function runReasoning() {
  const store = useRunStore.getState();
  store.resetReasoning();
  store.setStage("reasoning");
  await delay(250);

  for (const step of reasoningSteps) {
    store.setThinking(true);
    await delay(650 + Math.random() * 350);
    store.setThinking(false);
    store.revealStep(step.stage);
    await delay(200);
  }
}

export async function handleObjectiveSubmit(rawText: string) {
  const store = useRunStore.getState();
  if (store.isBusy) return;

  // Reasoning-trace and plan-ready messages render live off shared store
  // state, so any stale one from a prior run must be pruned before it can
  // be corrupted by this run's state changes.
  store.pruneMessagesByKind(["reasoning-trace", "plan-ready"]);
  store.addMessage("user", rawText);
  store.setBusy(true);

  const parsed = parseObjective(rawText);
  store.setParsed({
    scenarioId: parsed.scenarioId,
    objective: parsed.objective,
    target: parsed.target,
    region: parsed.region ?? null,
  });

  store.setThinking(true);
  await delay(450);
  store.setThinking(false);
  store.addMessage(
    "assistant",
    `Got it — treating this as a ${parsed.scenarioLabel} objective. Let me build a plan.`,
  );

  const draftPlan = buildPlan({
    scenarioId: parsed.scenarioId,
    objective: parsed.objective,
    target: parsed.target,
    region: parsed.region,
  });
  store.setPendingAccountCount(draftPlan.matchedCount);
  store.addMessage("assistant", "", "reasoning-trace");

  await runReasoning();

  store.setPlan(draftPlan);
  store.addMessage("assistant", planSummaryMessage(draftPlan));
  store.addMessage("assistant", "", "plan-ready");
  store.setBusy(false);
}

export function openPlanWorkspace() {
  const store = useRunStore.getState();
  if (!store.plan) return;
  if (store.stage === "reasoning") {
    store.setStage("plan");
  }
  store.setWorkspaceCollapsed(false);
}

export async function handleChangeRequest(rawText: string) {
  const store = useRunStore.getState();
  if (store.isBusy || !store.scenarioId) return;

  store.addMessage("user", rawText);
  store.setBusy(true);
  openPlanWorkspace();
  store.setThinking(true);
  await delay(500);

  const changes = parseChangeRequest(rawText, store.target);
  const newTarget = changes.target ?? store.target;
  const newRegion = changes.region === undefined ? store.region : changes.region;

  store.setParsed({
    scenarioId: store.scenarioId,
    objective: store.objective,
    target: newTarget,
    region: newRegion,
  });

  const updatedPlan = buildPlan({
    scenarioId: store.scenarioId,
    objective: store.objective,
    target: newTarget,
    region: newRegion,
    workflowConfig: store.plan?.workflowConfig,
  });

  store.setPlan(updatedPlan);
  store.setThinking(false);

  const accountWord = updatedPlan.matchedCount === 1 ? "account" : "accounts";
  const bits: string[] = [`now matching ${updatedPlan.matchedCount} ${accountWord}`];
  if (newRegion) bits.push(`filtered to ${newRegion}`);
  if (changes.region === null) bits.push("region filter cleared");
  if (changes.target) bits.push(`target set to ${newTarget} qualified meetings`);

  store.addMessage("assistant", `Updated the plan — ${bits.join(", ")}.`);
  store.setBusy(false);
}

/**
 * Applies a Condition-node edit made directly on the workflow canvas (region/target
 * dropdowns), rebuilding the plan the same way a typed change request would but
 * without a chat round-trip — the canvas control itself is the confirmation.
 */
export async function applyConditionChange(changes: { target?: number; region?: Company["region"] | null }) {
  const store = useRunStore.getState();
  if (store.isBusy || !store.scenarioId || !store.plan || store.stage !== "plan") return;

  const newTarget = changes.target ?? store.target;
  const newRegion = changes.region === undefined ? store.region : changes.region;

  store.setParsed({
    scenarioId: store.scenarioId,
    objective: store.objective,
    target: newTarget,
    region: newRegion,
  });

  const updatedPlan = buildPlan({
    scenarioId: store.scenarioId,
    objective: store.objective,
    target: newTarget,
    region: newRegion,
    workflowConfig: store.plan.workflowConfig,
  });

  store.setPlan(updatedPlan);
}

export async function approvePlan() {
  const store = useRunStore.getState();
  if (store.isBusy || !store.plan) return;

  store.setBusy(true);
  openPlanWorkspace();
  store.setStage("executing");
  store.setExecutionSteps(store.plan.play.executionSteps);
  store.setExecutionStepIndex(0);

  for (let i = 0; i < store.plan.play.executionSteps.length; i++) {
    store.setExecutionStepIndex(i);
    await delay(700);
  }

  store.confirmWorkflow();
  store.setStage("confirmed");
  store.addMessage(
    "assistant",
    `Workflow created. I'll route the drafted outreach to the accounts on approval and keep tracking signals — let me know if you'd like to delegate another objective.`,
  );
  store.setBusy(false);
}

export function rejectPlan() {
  const store = useRunStore.getState();
  if (store.isBusy) return;

  store.pruneMessagesByKind(["reasoning-trace", "plan-ready"]);
  store.addMessage(
    "assistant",
    "No problem — tell me what you'd like to focus on instead, or give me a new objective.",
  );
  store.setStage("reasoning");
  store.setPlan(null);
  store.resetReasoning();
}

const APPROVE_PATTERN = /\b(approve|approved|looks good|go ahead|ship it|do it|sounds good)\b/i;
const REJECT_PATTERN = /\b(reject|cancel|stop|no thanks|not this)\b/i;

const QUESTION_STARTERS =
  /^(what|why|how|who|when|where|which)('s|s)?\b|^(is|are|does|do|did|can|could|should|would|will|explain|tell me|show me)\b/i;

/** Heuristic: does this read as a genuine question rather than an objective or a plan-change instruction? */
function looksLikeQuestion(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.endsWith("?")) return true;
  return QUESTION_STARTERS.test(trimmed);
}

const EXAMPLE_OBJECTIVES = cannedObjectives
  .slice(0, 3)
  .map((o) => `"${o.label}"`)
  .join(", ");

let fallbackTurn = 0;

/** Replies for questions asked before any plan exists (home screen or after a rejected plan). */
function answerWithoutPlan(q: string): string {
  if (/^(hi|hey|hello|yo|good (morning|afternoon|evening))\b/.test(q)) {
    return `Hi! Give me a GTM objective and I'll turn it into a plan you can review. Try ${EXAMPLE_OBJECTIVES}.`;
  }

  if (/\b(what can you|what do you|capabilit|help me|what is this|who are you)/.test(q)) {
    return (
      "I'm Reo Operator, an AI GTM agent. You delegate an objective, and I find matching accounts, " +
      "rank them by intent and ICP fit, map each buying committee, pick a GTM play and draft the outreach. " +
      "Nothing goes out until you approve the plan."
    );
  }

  if (/\b(how does|how do you|work|process|steps)\b/.test(q)) {
    return (
      "Each run goes through five steps: account discovery, prioritization, buyer mapping, play selection and outreach drafting. " +
      "You'll see my reasoning as I go, then a plan on the right that you can edit, approve or reject."
    );
  }

  if (/\b(signal|intent|data|source)/.test(q)) {
    return (
      "I rank accounts on developer intent signals, such as GitHub and package activity, product usage, sign-ups, hiring, social mentions and job changes," +
      "combined with ICP fit. This prototype runs on sample data, so every company and person you'll see is made up."
    );
  }

  if (/\b(approv|safe|send|automatic|without)/.test(q)) {
    return (
      "Nothing is sent automatically. I build the plan and the drafts, and the workflow is only created after you approve it. " +
      "You can also change the target or region, or reject the plan and start over."
    );
  }

  if (/\b(integrat|crm|salesforce|hubspot|slack|outreach|salesloft|apollo)/.test(q)) {
    return (
      "Approved plans enroll contacts in your sequencing tool (Outreach, Salesloft, Apollo.io, HubSpot or Salesforce) " +
      "and post alerts to Slack. In this prototype those steps are simulated."
    );
  }

  const fallbacks = [
    `I work best from a GTM objective. Try ${EXAMPLE_OBJECTIVES}.`,
    "I don't have a plan to talk about yet. Pick one of the objectives on the home screen, or describe the pipeline you want and I'll build one.",
    'You can ask what I can do, how a run works, which signals I use, or whether anything sends automatically. Or just give me an objective, like "Reconnect with champions who\'ve changed jobs".',
  ];
  return fallbacks[fallbackTurn++ % fallbacks.length];
}

/**
 * Answers a free-form question locally from the current run state. This is a
 * prototype with mock data, so there is no LLM call: replies are composed from
 * the plan that is already on screen.
 */
function answerQuestion(text: string): string {
  const store = useRunStore.getState();
  const { plan } = store;
  const q = text.toLowerCase();

  if (!plan) return answerWithoutPlan(q);

  const top = plan.accounts[0];

  if (/\b(why|top|first|priorit|score|rank)/.test(q) && top) {
    return (
      `${top.name} leads with a priority score of ${top.priorityScore}. ${top.whyItMatters} ` +
      `Accounts are ranked on intent signals and ICP fit; the cards on the right show the signals behind each score.`
    );
  }

  if (/\b(play|strategy|approach)\b/.test(q)) {
    return `The selected play is "${plan.play.name}": ${plan.play.description}`;
  }

  if (/\b(segment|filter|criteria|icp)\b/.test(q)) {
    return `This plan builds the "${plan.play.segmentName}" segment using these filters: ${plan.play.segmentFilters.join("; ")}.`;
  }

  if (/\b(how many|accounts?|companies)\b/.test(q)) {
    const names = plan.accounts.slice(0, 3).map((a) => a.name).join(", ");
    return `The segment matches ${plan.matchedCount} accounts. The highest-priority ones are ${names}.`;
  }

  if (/\b(who|contact|buyer|champion|committee|persona)/.test(q) && top) {
    const people = top.contacts.map((c) => `${c.name} (${c.title}, ${c.role})`).join(", ");
    return `At ${top.name}, the buying committee is ${people || "still being mapped"}. Each account card lists its own committee.`;
  }

  if (/\b(email|outreach|message|draft|sequence)/.test(q)) {
    return `I've drafted outreach for the top ${plan.outreach.length} accounts. It's enrolled through ${plan.play.campaignTool} only after you approve the plan.`;
  }

  const regionNote = store.region ? `, filtered to ${store.region}` : "";
  return (
    `Current plan: ${SCENARIO_LABELS[plan.scenarioId]}, targeting ${plan.target} qualified meetings${regionNote}, ` +
    `using the "${plan.play.name}" play across ${plan.matchedCount} accounts. ` +
    `You can ask about the play, the segment, the top accounts or the outreach, or say "approve" to create the workflow.`
  );
}

/** Answers a genuine question (not an objective, not a plan-change instruction) from local run state. */
export async function handleGenericQuestion(rawText: string) {
  const store = useRunStore.getState();
  if (store.isBusy) return;

  // The pure landing page only renders while stage is "idle" — move to the
  // plain chat view so the question and its answer are actually visible.
  if (store.stage === "idle") store.setStage("reasoning");

  store.addMessage("user", rawText);
  store.setBusy(true);
  store.setThinking(true);
  await delay(600);
  store.setThinking(false);
  store.addMessage("assistant", answerQuestion(rawText));
  store.setBusy(false);
}

export function startNewRun() {
  const store = useRunStore.getState();
  store.pruneMessagesByKind(["reasoning-trace", "plan-ready"]);
  store.startNewRun();
  store.addMessage("assistant", "Ready for the next objective — what should I focus on?");
}

export function handleUserMessage(rawText: string) {
  const trimmed = rawText.trim();
  if (!trimmed) return;

  const store = useRunStore.getState();

  if (store.stage === "idle" || store.stage === "confirmed") {
    if (looksLikeQuestion(trimmed) || !parseObjective(trimmed).matched) {
      void handleGenericQuestion(trimmed);
      return;
    }
    void handleObjectiveSubmit(trimmed);
    return;
  }

  if (store.stage === "reasoning" && !store.plan && !store.isBusy) {
    if (looksLikeQuestion(trimmed) || !parseObjective(trimmed).matched) {
      void handleGenericQuestion(trimmed);
      return;
    }
    void handleObjectiveSubmit(trimmed);
    return;
  }

  if (store.plan && store.stage !== "executing") {
    if (APPROVE_PATTERN.test(trimmed)) {
      void approvePlan();
      return;
    }
    if (REJECT_PATTERN.test(trimmed)) {
      rejectPlan();
      return;
    }
    if (looksLikeQuestion(trimmed)) {
      void handleGenericQuestion(trimmed);
      return;
    }
    void handleChangeRequest(trimmed);
    return;
  }

  store.addMessage("user", trimmed);
  store.addMessage("assistant", "One moment — still working on this.");
}
