"use client";

import { useState, type CSSProperties } from "react";
import { CardFrame, icons, type AgentCardProps } from "./parts";
import { clamp, formatDuration, positive } from "./format";

export type TimeSlice = { id: string; label: string; ms: number; color?: string };
export type AgentTimeSplitProps = AgentCardProps & {
  /** Parts in reading order. More than four fold into “Other”. */
  slices: TimeSlice[];
  /** Shimmers the newest tick of the first part. */
  live?: boolean;
  /** Ticks in the strip, 12–160. */
  ticks?: number;
  formatDuration?: (ms: number) => string;
};

const partColor = (index: number) => `var(--ao-part-${Math.min(index, 4)})`;
const duration = (ms: number) => formatDuration(ms);

// Largest remainder: every part with time keeps at least one tick and the strip always fills up.
function allocate(values: number[], total: number, ticks: number) {
  if (!total) return values.map(() => 0);
  const exact = values.map((value) => (value / total) * ticks);
  const counts = exact.map((value, index) => (values[index] > 0 ? Math.max(1, Math.floor(value)) : 0));
  let left = ticks - counts.reduce((sum, count) => sum + count, 0);
  const order = exact.map((value, index) => [value - Math.floor(value), index]).sort((a, b) => b[0] - a[0]);
  for (let step = 0; left > 0 && step < order.length * 2; step++) {
    const index = order[step % order.length][1];
    if (values[index] > 0) {
      counts[index]++;
      left--;
    }
  }
  while (left < 0) {
    counts[counts.indexOf(Math.max(...counts))]--;
    left++;
  }
  return counts;
}

export function AgentTimeSplit({
  slices,
  live,
  ticks = 60,
  title = "Agent Time Split",
  icon = icons.stopwatch,
  actionLabel,
  onAction,
  formatDuration: format = duration,
  className,
}: AgentTimeSplitProps) {
  const [active, setActive] = useState<number | null>(null);
  const tickCount = clamp(Math.round(Number.isFinite(ticks) ? ticks : 60), 12, 160);
  const parts =
    slices.length > 4
      ? [
          ...slices.slice(0, 3),
          {
            id: "__other",
            label: `Other (${slices.length - 3})`,
            ms: slices.slice(3).reduce((sum, slice) => sum + positive(slice.ms), 0),
            color: "var(--ao-part-4)",
          },
        ]
      : slices;
  const crowded = parts.reduce((sum, part) => sum + part.label.length, 0) > 44;
  const values = parts.map((part) => positive(part.ms));
  const total = values.reduce((sum, value) => sum + value, 0);
  const counts = allocate(values, total, tickCount);
  const color = (index: number) => parts[index]?.color ?? partColor(index);
  const strip = counts.flatMap((count, index) => Array<number>(count).fill(index));
  const liveTick = live && counts[0] ? counts[0] - 1 : -1;
  const share = (index: number) => {
    if (!total) return "0";
    const ratio = values[index] / total;
    return values[index] > 0 && ratio < 0.01 ? "<1" : String(Math.round(ratio * 100));
  };

  return (
    <CardFrame
      kind="time"
      heading={title}
      icon={icon}
      actionLabel={actionLabel}
      onAction={onAction}
      className={className}
      data-crowded={crowded ? "" : undefined}
      style={{ "--ticks": tickCount } as CSSProperties}
    >
      <div className="kao-panel kao-time-panel" data-picking={active === null ? undefined : ""}>
        <div className="kao-time-top">
          <span className="kao-value">{total ? format(total) : "No time yet"}</span>
          <span className="kao-time-legend" aria-hidden="true">
            {parts.map((part, index) => (
              <span key={part.id} data-on={active === index ? "" : undefined} style={{ "--c": color(index) } as CSSProperties}>
                <i />
                {part.label}
              </span>
            ))}
          </span>
        </div>
        <div className="kao-ticks" aria-hidden="true">
          {(strip.length ? strip : Array<number>(tickCount).fill(-1)).map((part, index) => (
            <span
              key={index}
              className="kao-tick"
              data-off={part < 0 ? "" : undefined}
              data-on={active === part ? "" : undefined}
              data-live={index === liveTick ? "" : undefined}
              style={{ "--c": part >= 0 ? color(part) : undefined, "--wait": `${index * 9}ms` } as CSSProperties}
            />
          ))}
        </div>
        <ul className="kao-parts" aria-label={`${title}: ${total ? format(total) : "no time yet"}`}>
          {parts.map((part, index) => (
            <li
              key={part.id}
              tabIndex={0}
              data-on={active === index ? "" : undefined}
              style={{ "--c": color(index) } as CSSProperties}
              aria-label={`${part.label}: ${format(values[index])}, ${share(index)}%`}
              onMouseEnter={() => setActive(index)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
            >
              <span className="kao-part-time">{format(values[index])}</span>
              <span className="kao-part-share">
                {share(index)}%
                <span className="kao-part-name" dir="auto">
                  {" · "}
                  {part.label}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </CardFrame>
  );
}
