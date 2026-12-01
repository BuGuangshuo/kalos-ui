"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AgentTimeSplit, type AgentTimeSplitProps } from "./time-split";
import { LatencyRange, type LatencyRangeProps } from "./latency-range";
import { RunTransit, type RunTransitProps } from "./run-transit";
import { RunWindow, type RunWindowProps } from "./run-window";
import { TokenBudget, type TokenBudgetProps } from "./token-budget";
import { ToolActivity, type ToolActivityProps } from "./tool-activity";
import { cx } from "./parts";
import { demoFrame, demoModels, demoTools, demoTransit, runTook } from "./demo";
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

const frameWidth = 1012;
const open = () => {};

export function KalosAgentOverviewPreview() {
  const stage = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const [beat, setBeat] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [slot, setSlot] = useState<[number, number]>([540, 600]);

  useLayoutEffect(() => {
    const element = stage.current;
    if (!element) return;
    const resize = () => {
      const width = element.clientWidth;
      setZoom(width < 760 ? null : Math.min(0.86, (width - 120) / frameWidth));
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const started = performance.now();
    const clock = setInterval(() => setElapsed(performance.now() - started), 200);
    const pulse = setInterval(() => setBeat((value) => value + 1), 700);
    return () => {
      clearInterval(clock);
      clearInterval(pulse);
    };
  }, []);

  const frame = demoFrame(beat);
  const run = demoTransit(elapsed);

  return (
    <div ref={stage} className="kao-preview" data-wide={zoom !== null}>
      <div className="kao-preview-frame" style={zoom === null ? undefined : { width: frameWidth, zoom }}>
        <KalosAgentOverview
          activity={{ title: "Tool calls", tools: demoTools, days: frame.days, onAction: open }}
          timeSplit={{ title: "Time this week", slices: frame.slices, live: frame.live, onAction: open }}
          budget={{ title: "Tokens per run", runs: frame.runs, limit: 250_000, models: demoModels, onAction: open }}
          latency={{ title: "Response time", points: frame.points, target: 2500, onAction: open }}
          transit={{
            title: "Customer migration",
            from: { code: "Postgres", label: "prod-eu-1" },
            to: { code: "Supabase", label: "eu-central-1" },
            progress: run.progress,
            eta: runTook * (1 - run.progress),
            took: runTook,
            status: run.done ? "done" : "running",
            agent: { id: "migrator", name: "Migrator" },
            onAction: open,
          }}
          window={{
            title: "Next run",
            range: [510, 690],
            start: slot[0],
            end: slot[1],
            now: run.now,
            onChange: (start, end) => setSlot([start, end]),
            agent: { id: "indexer", name: "Indexer" },
            label: "Reindex search",
            onAction: open,
          }}
        />
      </div>
    </div>
  );
}

