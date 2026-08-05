import { useRunStore } from "@/store/run-store";
import { reasoningSteps } from "@/lib/mock-data/reasoning-steps";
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

function buildRunContext(): string | undefined {
  const store = useRunStore.getState();
  if (!store.plan) return undefined;

  const { plan } = store;
  const topAccounts = plan.accounts
    .slice(0, 5)
    .map((a) => `${a.name} (priority ${a.priorityScore}, ${a.industry}, ${a.region}) — ${a.whyItMatters}`)
    .join("\n  ");

  return [
    `Objective: "${plan.objective}"`,
    `Scenario: ${SCENARIO_LABELS[plan.scenarioId]}`,
    `Selected play: ${plan.play.name} — ${plan.play.description}`,
    `Segment: ${plan.play.segmentName} (filters: ${plan.play.segmentFilters.join("; ")})`,
    `Target: ${plan.target} qualified meetings${store.region ? `, region filter: ${store.region}` : " (no region filter)"}`,
    `Workflow status: ${store.stage}`,
    `Segment matches ${plan.matchedCount} accounts total; showing the top ${plan.accounts.length} by priority:\n  ${topAccounts}`,
  ].join("\n");
}

/** Routes a genuine question (not an objective, not a plan-change instruction) to the LLM assistant. */
export async function handleGenericQuestion(rawText: string) {
  const store = useRunStore.getState();
  if (store.isBusy) return;

  // The pure landing page only renders while stage is "idle" — move to the
  // plain chat view so the question and its answer are actually visible.
  if (store.stage === "idle") store.setStage("reasoning");

  store.addMessage("user", rawText);
  store.setBusy(true);
  store.setThinking(true);

  const fallback =
    "I couldn't reach the assistant just now — mind rephrasing, or give me an objective to work on?";

  try {
    const res = await fetch("/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: rawText, context: buildRunContext() }),
    });
    const data = await res.json().catch(() => null);
    store.addMessage("assistant", res.ok && data?.reply ? (data.reply as string) : fallback);
  } catch {
    store.addMessage("assistant", fallback);
  } finally {
    store.setThinking(false);
    store.setBusy(false);
  }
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
