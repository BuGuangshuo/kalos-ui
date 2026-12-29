"use client";

import { AgentTimeSplit, type AgentTimeSplitProps } from "./time-split";
import { LatencyRange, type LatencyRangeProps } from "./latency-range";
import { RunTransit, type RunTransitProps } from "./run-transit";
import { RunWindow, type RunWindowProps } from "./run-window";
import { TokenBudget, type TokenBudgetProps } from "./token-budget";
import { ToolActivity, type ToolActivityProps } from "./tool-activity";
import { cx } from "./parts";
import "../shared/inter";
import "./styles.css";

export { AgentTimeSplit, LatencyRange, RunTransit, RunWindow, TokenBudget, ToolActivity };
export type { AgentCardProps, AgentRef } from "./parts";
export type { ActivityDay, ActivityTool, ToolActivityProps } from "./tool-activity";
export type { AgentTimeSplitProps, TimeSlice } from "./time-split";
export type { BudgetModel, BudgetRun, TokenBudgetProps } from "./token-budget";
export type { LatencyPoint, LatencyRangeProps } from "./latency-range";
export type { RunTransitProps, TransitEnd } from "./run-transit";
export type { RunWindowProps } from "./run-window";

export type AgentOverviewProps = {
  /** Heading above the cards, e.g. the agent's name. */
  title?: string;
  /** Quiet line under the heading. */
  subtitle?: string;
  activity?: ToolActivityProps;
  timeSplit?: AgentTimeSplitProps;
  budget?: TokenBudgetProps;
  latency?: LatencyRangeProps;
  transit?: RunTransitProps;
  window?: RunWindowProps;
  className?: string;
};

export function KalosAgentOverview({ title, subtitle, activity, timeSplit, budget, latency, transit, window, className }: AgentOverviewProps) {
  return (
    <section className={cx("kao", className)} aria-label={title || "Agent overview"}>
      {title || subtitle ? (
        <header className="kao-heading">
          {title ? <h2>{title}</h2> : null}
          {subtitle ? <p>{subtitle}</p> : null}
        </header>
      ) : null}
      <div className="kao-grid">
        {activity ? <ToolActivity {...activity} /> : null}
        {timeSplit ? <AgentTimeSplit {...timeSplit} /> : null}
        {budget ? <TokenBudget {...budget} /> : null}
        {latency ? <LatencyRange {...latency} /> : null}
        {transit ? <RunTransit {...transit} /> : null}
        {window ? <RunWindow {...window} /> : null}
      </div>
    </section>
  );
}
