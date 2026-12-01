import type { CSSProperties } from "react";
import { AgentMark, CardFrame, Pill, icons, type AgentCardProps, type AgentRef } from "./parts";
import { clamp, finite, formatDuration } from "./format";

export type TransitEnd = { code: string; label?: string };
export type RunTransitProps = AgentCardProps & {
  from: TransitEnd;
  to: TransitEnd;
  /** 0 to 1. */
  progress: number;
  /** Milliseconds left, shown while running. */
  eta?: number;
  /** Total duration in ms, shown when done. */
  took?: number;
  status?: "running" | "paused" | "done" | "failed";
  /** The id picks the pixel mark riding the bar. */
  agent?: AgentRef;
};

const duration = (ms: number | undefined) => formatDuration(ms, 24);

function End({ end, to }: { end: TransitEnd; to?: boolean }) {
  return (
    <span className="kao-end" data-to={to ? "" : undefined}>
      <span className="kao-code" dir="auto" title={end.code}>
        {end.code}
      </span>
      {end.label ? (
        <span className="kao-code-label" dir="auto" title={end.label}>
          {end.label}
        </span>
      ) : null}
    </span>
  );
}

export function RunTransit({
  from,
  to,
  progress,
  eta,
  took,
  status = "running",
  agent,
  title = "Run Transit",
  icon = icons.route,
  actionLabel,
  onAction,
  className,
}: RunTransitProps) {
  const share = status === "done" ? 1 : finite(progress) ? clamp(progress, 0, 1) : 0;
  const percent = Math.round(share * 100);
  const pill =
    status === "done"
      ? { label: "Done", value: duration(took) }
      : status === "running"
        ? { label: "ETA", value: duration(eta) }
        : { label: status === "failed" ? "Failed" : "Paused", value: `${percent}%` };
  const state =
    status === "running" ? `${percent}%, ${duration(eta)} left` : status === "done" ? `done in ${duration(took)}` : `${status} at ${percent}%`;

  return (
    <CardFrame
      kind="transit"
      heading={title}
      icon={icon}
      actionLabel={actionLabel}
      onAction={onAction}
      className={className}
      data-status={status}
      style={{ "--p": share } as CSSProperties}
    >
      <div className="kao-panel kao-transit-panel">
        <div className="kao-ends">
          <End end={from} />
          <span className="kao-way kao-transit-way" aria-hidden="true">
            <Pill key={status} label={pill.label} value={pill.value} className="kao-pill-enter" />
          </span>
          <End end={to} to />
        </div>
        <div
          className="kao-track"
          role="progressbar"
          aria-label={`${agent ? `${agent.name}: ` : ""}${from.code} to ${to.code}, ${state}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <span className="kao-fill">
            <span className="kao-rider">
              <AgentMark id={agent?.id ?? "agent"} busy={status === "running"} />
            </span>
          </span>
        </div>
      </div>
    </CardFrame>
  );
}
