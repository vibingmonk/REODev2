import { create } from "zustand";
import type { Company, Plan, ReasoningStage, ScenarioId, WorkflowConfig } from "@/lib/types";

export type RunStage = "idle" | "reasoning" | "plan" | "executing" | "confirmed";

export type ChatMessageKind = "text" | "reasoning-trace" | "plan-ready";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  kind: ChatMessageKind;
}

export interface WorkflowRecord {
  id: string;
  objective: string;
  scenarioId: ScenarioId;
  accountCount: number;
  target: number;
  createdAt: number;
}

interface RunState {
  messages: ChatMessage[];
  stage: RunStage;

  scenarioId: ScenarioId | null;
  objective: string;
  target: number;
  region: Company["region"] | null;

  revealedSteps: ReasoningStage[];
  pendingAccountCount: number;
  plan: Plan | null;

  executionStepIndex: number;
  executionSteps: string[];
  workflow: WorkflowRecord | null;

  isThinking: boolean;
  isBusy: boolean;
  workspaceCollapsed: boolean;

  addMessage: (role: ChatMessage["role"], content: string, kind?: ChatMessageKind) => string;
  pruneMessagesByKind: (kinds: ChatMessageKind[]) => void;
  setStage: (stage: RunStage) => void;
  setWorkspaceCollapsed: (v: boolean) => void;
  setThinking: (v: boolean) => void;
  setBusy: (v: boolean) => void;
  setParsed: (p: {
    scenarioId: ScenarioId;
    objective: string;
    target: number;
    region?: Company["region"] | null;
  }) => void;
  revealStep: (stage: ReasoningStage) => void;
  resetReasoning: () => void;
  setPendingAccountCount: (n: number) => void;
  setPlan: (plan: Plan | null) => void;
  updateWorkflowConfig: (partial: Partial<WorkflowConfig>) => void;
  updateSegmentFilter: (index: number, value: string) => void;
  setExecutionStepIndex: (i: number) => void;
  setExecutionSteps: (steps: string[]) => void;
  confirmWorkflow: () => void;
  startNewRun: () => void;
  resetAll: () => void;
}

let messageCounter = 0;
function nextId() {
  messageCounter += 1;
  return `msg-${messageCounter}-${Date.now()}`;
}

let workflowCounter = 0;

export const useRunStore = create<RunState>((set, get) => ({
  messages: [],
  stage: "idle",

  scenarioId: null,
  objective: "",
  target: 0,
  region: null,

  revealedSteps: [],
  pendingAccountCount: 0,
  plan: null,

  executionStepIndex: -1,
  executionSteps: [],
  workflow: null,

  isThinking: false,
  isBusy: false,
  workspaceCollapsed: false,

  addMessage: (role, content, kind = "text") => {
    const id = nextId();
    set((s) => ({
      messages: [...s.messages, { id, role, content, timestamp: Date.now(), kind }],
    }));
    return id;
  },

  pruneMessagesByKind: (kinds) =>
    set((s) => ({ messages: s.messages.filter((m) => !kinds.includes(m.kind)) })),

  setStage: (stage) => set({ stage }),
  setWorkspaceCollapsed: (v) => set({ workspaceCollapsed: v }),
  setThinking: (v) => set({ isThinking: v }),
  setBusy: (v) => set({ isBusy: v }),

  setParsed: ({ scenarioId, objective, target, region }) =>
    set({
      scenarioId,
      objective,
      target,
      region: region === undefined ? get().region : region,
    }),

  revealStep: (stage) =>
    set((s) => ({
      revealedSteps: s.revealedSteps.includes(stage)
        ? s.revealedSteps
        : [...s.revealedSteps, stage],
    })),

  resetReasoning: () => set({ revealedSteps: [] }),

  setPendingAccountCount: (n) => set({ pendingAccountCount: n }),

  setPlan: (plan) => set({ plan }),

  updateWorkflowConfig: (partial) =>
    set((s) => (s.plan ? { plan: { ...s.plan, workflowConfig: { ...s.plan.workflowConfig, ...partial } } } : {})),

  updateSegmentFilter: (index, value) =>
    set((s) => {
      if (!s.plan) return {};
      const segmentFilters = [...s.plan.play.segmentFilters];
      segmentFilters[index] = value;
      return { plan: { ...s.plan, play: { ...s.plan.play, segmentFilters } } };
    }),

  setExecutionStepIndex: (i) => set({ executionStepIndex: i }),
  setExecutionSteps: (steps) => set({ executionSteps: steps }),

  confirmWorkflow: () => {
    const { plan } = get();
    if (!plan) return;
    workflowCounter += 1;
    set({
      workflow: {
        id: `wf-${workflowCounter}`,
        objective: plan.objective,
        scenarioId: plan.scenarioId,
        accountCount: plan.matchedCount,
        target: plan.target,
        createdAt: Date.now(),
      },
    });
  },

  startNewRun: () =>
    set({
      stage: "idle",
      scenarioId: null,
      objective: "",
      target: 0,
      region: null,
      revealedSteps: [],
      pendingAccountCount: 0,
      plan: null,
      executionStepIndex: -1,
      executionSteps: [],
      workflow: null,
      isThinking: false,
      isBusy: false,
      workspaceCollapsed: false,
    }),

  resetAll: () => {
    get().startNewRun();
    set({ messages: [] });
  },
}));
