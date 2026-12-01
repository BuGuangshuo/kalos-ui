"use client";

import { useId, useState, type CSSProperties, type KeyboardEvent } from "react";
import { CardFrame, Pill, icons, type AgentCardProps } from "./parts";
import { clamp, finite, formatMs, grouped, labelEvery, upperValue } from "./format";

export type LatencyPoint = { label: string; p50: number; p95: number; runs?: number };
export type LatencyRangeProps = AgentCardProps & {
  /** Oldest hour first. Labels must be unique so bars stay put as hours arrive. */
  points: LatencyPoint[];
  /** p95 goal in ms, drawn as the pink line. */
  target?: number;
  formatMs?: (ms: number) => string;
};

const measured = (value: number | undefined): value is number => finite(value) && value >= 0;

export function LatencyRange({
  points,
  target,
  title = "Latency Range",
  icon = icons.pulse,
  actionLabel,
  onAction,
  formatMs: format = formatMs,
  className,
}: LatencyRangeProps) {
  const tipId = `${useId()}-tip`;
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const hours = points
    .filter((point) => measured(point.p50) || measured(point.p95))
    .map((point) => {
      const low = measured(point.p50) ? point.p50 : point.p95;
      const high = measured(point.p95) ? point.p95 : point.p50;
      return { ...point, p50: Math.min(low, high), p95: Math.max(low, high) };
    });
  const count = hours.length;
  const latest = hours[count - 1];
  const goal = measured(target) && target > 0 ? target : undefined;
  const ceiling = Math.max((goal ?? 0) * 1.12, upperValue(hours.map((hour) => hour.p95)) * 1.25, 1);
  const y = (ms: number) => (Math.min(ms, ceiling) / ceiling) * 100;
  const every = labelEvery(hours.map((hour) => hour.label));
  const above = latest && goal !== undefined && latest.p95 > goal;
  const active = hovered ?? focused;
  const picked = active !== null && active < count ? hours[active] : undefined;
  const range = (low: number, high: number) =>
    format === formatMs && high >= 1e3 && high < 6e4
      ? `${(low / 1e3).toFixed(1)} – ${(high / 1e3).toFixed(1)}s`
      : `${format(low)} – ${format(high)}`;

  function onKeyDown(event: KeyboardEvent) {
    if (!count) return;
    const from = focused ?? count - 1;
    const next = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: count - 1 }[event.key];
    if (next === undefined) {
      if (event.key === "Escape") setFocused(null);
      return;
    }
    event.preventDefault();
    setFocused(clamp(focused === null ? count - 1 : next, 0, count - 1));
  }

  return (
    <CardFrame kind="latency" heading={title} icon={icon} actionLabel={actionLabel} onAction={onAction} className={className}>
      <div className="kao-panel kao-panel-columns">
        <div className="kao-now">
          <Pill label="Now" value={latest ? format(latest.p95) : "–"} />
          <span className="kao-value">{latest ? range(latest.p50, latest.p95) : "No runs yet"}</span>
          <span className="kao-state" data-alert={above ? "" : undefined}>
            {latest ? (goal === undefined ? "p50 – p95" : above ? `Above the ${format(goal)} target` : "Stable range") : "Waiting for the first hour"}
          </span>
        </div>
        <div
          className="kao-chart kao-latency-chart"
          style={{ "--count": Math.max(1, count) } as CSSProperties}
          role="group"
          tabIndex={count ? 0 : -1}
          aria-label={`Latency by hour, ${count} ${count === 1 ? "hour" : "hours"} – arrow keys show each one`}
          aria-describedby={picked ? tipId : undefined}
          data-picking={picked ? "" : undefined}
          onKeyDown={onKeyDown}
          onBlur={() => setFocused(null)}
          onMouseLeave={() => setHovered(null)}
        >
          <div className="kao-latency-plot">
            <div className="kao-bars">
              {goal !== undefined ? <span className="kao-rule" style={{ bottom: `${y(goal)}%` }} aria-hidden="true" /> : null}
              {hours.map((hour, index) => {
                const low = y(hour.p50);
                const high = Math.max(y(hour.p95), low + 3);
                const cut = goal === undefined ? 100 : clamp(((y(goal) - low) / (high - low)) * 100, 0, 100);
                return (
                  <span
                    key={hour.label}
                    className="kao-hour"
                    data-now={index === count - 1 ? "" : undefined}
                    data-clip={hour.p95 > ceiling ? "" : undefined}
                    data-on={active === index ? "" : undefined}
                    style={
                      {
                        "--x": `${((index + 0.5) / count) * 100}%`,
                        "--lo": `${low}%`,
                        "--h": `${high - low}%`,
                        "--cut": `${cut}%`,
                        "--wait": `${Math.max(0, index - count + 16) * 30}ms`,
                      } as CSSProperties
                    }
                    onMouseEnter={() => setHovered(index)}
                  />
                );
              })}
            </div>
            {picked && active !== null ? (
              <span
                key={active}
                id={tipId}
                role="tooltip"
                className="kao-tip kao-tip-bottom kao-latency-tip"
                data-side={active > count / 2 ? "left" : "right"}
                style={
                  {
                    "--x": `${((active + 0.5) / count) * 100}%`,
                    "--y": `${Math.min(100, y(picked.p95))}%`,
                  } as CSSProperties
                }
              >
                <span className="kao-tip-head">
                  {/^\d{1,2}$/.test(picked.label) ? `${picked.label}:00` : picked.label}
                  {measured(picked.runs) ? <span className="kao-tip-muted"> · {grouped(picked.runs)} runs</span> : null}
                </span>
                <span className="kao-tip-row" data-alert={goal !== undefined && picked.p95 > goal ? "" : undefined}>
                  <span>p95</span>
                  <b>{format(picked.p95)}</b>
                </span>
                <span className="kao-tip-row">
                  <span>p50</span>
                  <b>{format(picked.p50)}</b>
                </span>
              </span>
            ) : null}
          </div>
          <div className="kao-hour-labels" aria-hidden="true">
            {hours.map((hour, index) => (
              <span
                key={hour.label}
                data-on={active === index ? "" : undefined}
                data-show={(count - 1 - index) % every === 0 ? "" : undefined}
                style={{ "--x": `${((index + 0.5) / count) * 100}%` } as CSSProperties}
              >
                {hour.label}
              </span>
            ))}
          </div>
          {count ? null : <span className="kao-empty">No hours yet</span>}
        </div>
      </div>
    </CardFrame>
  );
}
