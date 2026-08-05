"use client";

import { Database, SlidersHorizontal, Rocket, Zap, Sparkles, Check, Loader2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { WorkflowNode } from "@/components/canvas/WorkflowNode";
import { SegmentSummaryCard } from "@/components/canvas/SegmentSummaryCard";
import { OutreachPreview } from "@/components/canvas/OutreachPreview";
import { GTMPlayChip } from "@/components/canvas/GTMPlayChip";
import { applyConditionChange, startNewRun } from "@/lib/orchestrator";
import { useRunStore } from "@/store/run-store";
import type { Company } from "@/lib/types";

const REGION_OPTIONS: { value: Company["region"] | "all"; label: string }[] = [
  { value: "all", label: "All regions" },
  { value: "NA", label: "North America" },
  { value: "EU", label: "Europe" },
  { value: "APAC", label: "APAC" },
];

const CHANNEL_OPTIONS = [
  "#gtm-alerts",
  "#sales-alerts",
  "#customer-success",
  "#competitive-intel",
  "#champion-moves",
  "#plg-handoff",
  "#abm-campaigns",
];

const FREQUENCY_OPTIONS = ["Real-time", "Daily digest at 9:00 AM", "Weekly digest on Monday"];

const CAMPAIGN_TOOL_OPTIONS = ["Outreach", "Salesloft", "Apollo.io", "HubSpot", "Salesforce"];

function withCurrent(options: string[], current: string) {
  return options.includes(current) ? options : [current, ...options];
}

const selectClass =
  "rounded-md border border-border bg-card px-2 py-1.5 text-xs text-foreground disabled:opacity-60";

export function WorkflowCanvas() {
  const plan = useRunStore((s) => s.plan);
  const stage = useRunStore((s) => s.stage);
  const region = useRunStore((s) => s.region);
  const target = useRunStore((s) => s.target);
  const executionStepIndex = useRunStore((s) => s.executionStepIndex);
  const executionSteps = useRunStore((s) => s.executionSteps);
  const workflow = useRunStore((s) => s.workflow);
  const updateWorkflowConfig = useRunStore((s) => s.updateWorkflowConfig);
  const updateSegmentFilter = useRunStore((s) => s.updateSegmentFilter);

  if (!plan) return null;

  const { play, workflowConfig } = plan;
  const isPlanStage = stage === "plan";
  const isExecuting = stage === "executing";
  const isConfirmed = stage === "confirmed";

  const conditionSummary = [
    region ? `Region: ${region}` : "All regions",
    `${target} qualified meetings target`,
  ].join(" · ");

  const actionSummary = isConfirmed
    ? `Active — alerting ${workflowConfig.alertChannel}`
    : isExecuting
      ? `Creating workflow… (${Math.min(executionStepIndex + 1, executionSteps.length)}/${executionSteps.length})`
      : `${workflowConfig.campaignTool} sequence · alerts to ${workflowConfig.alertChannel}`;

  return (
    <ScrollArea className="h-full">
      <div className="flex flex-col gap-6 p-4">
        <GTMPlayChip play={play} />

        <div className="flex flex-col">
          <WorkflowNode icon={Database} title="Source" summary={`${play.segmentName} segment`} status="done">
            <SegmentSummaryCard
              segmentName={play.segmentName}
              filters={play.segmentFilters}
              accounts={plan.accounts}
              matchedCount={plan.matchedCount}
              editable={isPlanStage}
              onFilterChange={updateSegmentFilter}
            />
          </WorkflowNode>

          <WorkflowNode
            icon={Zap}
            title="Trigger"
            summary={`New finds by Reo Agent: ${play.agentName}`}
            status="done"
          >
            <p className="text-xs leading-relaxed text-muted-foreground">
              Fires whenever Reo Agent &quot;{play.agentName}&quot; finds a new account matching the{" "}
              {play.segmentName} segment.
            </p>
          </WorkflowNode>

          <WorkflowNode icon={SlidersHorizontal} title="Condition" summary={conditionSummary} status="done">
            <div className="flex flex-col gap-3">
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-medium text-foreground">Region</span>
                <select
                  className={selectClass}
                  value={region ?? "all"}
                  disabled={!isPlanStage}
                  onChange={(e) => {
                    const v = e.target.value;
                    void applyConditionChange({ region: v === "all" ? null : (v as Company["region"]) });
                  }}
                >
                  {REGION_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-medium text-foreground">Qualified meeting target</span>
                <input
                  type="number"
                  min={1}
                  className={selectClass}
                  defaultValue={target}
                  disabled={!isPlanStage}
                  onBlur={(e) => {
                    const n = parseInt(e.target.value, 10);
                    if (!Number.isNaN(n) && n > 0 && n !== target) void applyConditionChange({ target: n });
                  }}
                />
              </label>
            </div>
          </WorkflowNode>

          <WorkflowNode
            key={stage}
            icon={Rocket}
            title="Action"
            summary={actionSummary}
            status={isExecuting ? "active" : "done"}
            defaultExpanded={!isPlanStage}
            isLast
          >
            {isPlanStage && (
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="font-medium text-foreground">Enroll contacts via</span>
                    <select
                      className={selectClass}
                      value={workflowConfig.campaignTool}
                      onChange={(e) => updateWorkflowConfig({ campaignTool: e.target.value })}
                    >
                      {withCurrent(CAMPAIGN_TOOL_OPTIONS, workflowConfig.campaignTool).map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="font-medium text-foreground">Send alerts to</span>
                    <select
                      className={selectClass}
                      value={workflowConfig.alertChannel}
                      onChange={(e) => updateWorkflowConfig({ alertChannel: e.target.value })}
                    >
                      {withCurrent(CHANNEL_OPTIONS, workflowConfig.alertChannel).map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="col-span-2 flex flex-col gap-1 text-xs">
                    <span className="font-medium text-foreground">Alert frequency</span>
                    <select
                      className={selectClass}
                      value={workflowConfig.alertFrequency}
                      onChange={(e) => updateWorkflowConfig({ alertFrequency: e.target.value })}
                    >
                      {withCurrent(FREQUENCY_OPTIONS, workflowConfig.alertFrequency).map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div>
                  <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground/80">
                    Drafted outreach
                  </p>
                  <OutreachPreview plan={plan} />
                </div>
              </div>
            )}

            {isExecuting && (
              <div className="flex flex-col gap-2.5">
                {executionSteps.map((label, i) => {
                  const stepStatus = i < executionStepIndex ? "done" : i === executionStepIndex ? "active" : "pending";
                  return (
                    <div key={label} className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "flex size-5 shrink-0 items-center justify-center rounded-full border",
                          stepStatus === "done" && "border-primary bg-primary text-primary-foreground",
                          stepStatus === "active" && "border-primary text-primary",
                          stepStatus === "pending" && "border-border text-muted-foreground",
                        )}
                      >
                        {stepStatus === "done" && <Check className="size-3" />}
                        {stepStatus === "active" && <Loader2 className="size-3 animate-spin" />}
                      </span>
                      <span className={cn("text-xs", stepStatus === "pending" ? "text-muted-foreground" : "text-foreground")}>
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {isConfirmed && workflow && (
              <div className="flex flex-col gap-3">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Workflow created{" "}
                  {new Date(workflow.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}.
                  Enrolling {workflow.accountCount} accounts via {workflowConfig.campaignTool}, alerting{" "}
                  {workflowConfig.alertChannel} ({workflowConfig.alertFrequency.toLowerCase()}).
                </p>
                <div>
                  <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground/80">
                    Outreach sent
                  </p>
                  <OutreachPreview plan={plan} />
                </div>
                <Button variant="outline" size="sm" className="self-start" onClick={() => startNewRun()}>
                  <Sparkles className="size-3.5" />
                  Delegate another objective
                </Button>
              </div>
            )}
          </WorkflowNode>
        </div>
      </div>
    </ScrollArea>
  );
}
