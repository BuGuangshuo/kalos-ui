"use client";

import { useId, useState, type CSSProperties, type KeyboardEvent } from "react";
import { CardFrame, icons, type AgentCardProps } from "./parts";
import { clamp, compactCount, grouped, labelEvery, positive } from "./format";

export type ActivityTool = { id: string; name: string; color?: string };
export type ActivityDay = { label: string; counts: Record<string, number | undefined> };
export type ToolActivityProps = AgentCardProps & {
  /** One row per tool, top to bottom. */
  tools: ActivityTool[];
  /** Oldest first; the last day is today. Labels must be unique. */
  days: ActivityDay[];
  /** What one count stands for. */
  unit?: string;
};

type Point = { day: number; tool: number };
const toolColor = (index: number) => `var(--ao-tool-${index % 8})`;
const calls = (value: number | undefined) => Math.round(positive(value));
const moves: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export function ToolActivity({
  tools,
  days,
  unit = "calls",
  title = "Tool Activity",
  icon = icons.bolt,
  actionLabel,
  onAction,
  className,
}: ToolActivityProps) {
  const tipId = `${useId()}-tip`;
  const [hovered, setHovered] = useState<Point | null>(null);
  const [focused, setFocused] = useState<Point | null>(null);
  const dayCount = days.length;
  const toolCount = tools.length;
  const color = (index: number) => tools[index]?.color ?? toolColor(index);
  const peaks = tools.map((tool) => Math.max(1, ...days.map((day) => calls(day.counts[tool.id]))));
  const today = dayCount ? tools.reduce((sum, tool) => sum + calls(days[dayCount - 1].counts[tool.id]), 0) : 0;
  const total = days.reduce(
    (sum, day) => sum + tools.reduce((daySum, tool) => daySum + calls(day.counts[tool.id]), 0),
    0,
  );
  const every = labelEvery(days.map((day) => day.label));
  const active = hovered ?? focused;
  const picked =
    active && active.day < dayCount && active.tool < toolCount
      ? { day: days[active.day], tool: tools[active.tool], count: calls(days[active.day].counts[tools[active.tool].id]) }
      : undefined;

  function onKeyDown(event: KeyboardEvent) {
    if (!dayCount || !toolCount) return;
    const from = focused ?? { day: dayCount - 1, tool: 0 };
    if (event.key in moves) {
      event.preventDefault();
      const [dx, dy] = focused ? moves[event.key] : [0, 0];
      setFocused({ day: clamp(from.day + dx, 0, dayCount - 1), tool: clamp(from.tool + dy, 0, toolCount - 1) });
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setFocused({ day: event.key === "Home" ? 0 : dayCount - 1, tool: from.tool });
    } else if (event.key === "Escape") {
      setFocused(null);
    }
  }

  return (
    <CardFrame
      kind="activity"
      heading={title}
      icon={icon}
      actionLabel={actionLabel}
      onAction={onAction}
      className={className}
      style={{ "--days": Math.max(1, dayCount), "--tools": Math.max(1, toolCount) } as CSSProperties}
    >
      <div className="kao-panel kao-panel-columns">
        <div className="kao-now">
          <span className="kao-pill">
            Today<span className="kao-sep">·</span>
            <b>{grouped(today)}</b>
          </span>
          <span className="kao-value">
            {compactCount(total)} <span className="kao-unit">{unit}</span>
          </span>
          <span className="kao-state">
            {dayCount} {dayCount === 1 ? "day" : "days"} · {toolCount} {toolCount === 1 ? "tool" : "tools"}
          </span>
        </div>
        <div
          className="kao-chart"
          role="group"
          tabIndex={dayCount && toolCount ? 0 : -1}
          aria-label={`${title}: ${grouped(total)} ${unit} over ${dayCount} days – arrow keys show each day and tool`}
          aria-describedby={picked ? tipId : undefined}
          data-picking={picked ? "" : undefined}
          onKeyDown={onKeyDown}
          onBlur={() => setFocused(null)}
          onMouseLeave={() => setHovered(null)}
        >
          <div className="kao-activity-plot">
            <div className="kao-dots">
              {days.map((day, dayIndex) =>
                tools.map((tool, toolIndex) => {
                  const count = calls(day.counts[tool.id]);
                  const used = count > 0;
                  return (
                    <span
                      key={`${day.label}:${tool.id}:${used ? 1 : 0}`}
                      className="kao-dot"
                      data-used={used ? "" : undefined}
                      data-on={active?.day === dayIndex && active.tool === toolIndex ? "" : undefined}
                      data-lit={active && (active.day === dayIndex || active.tool === toolIndex) ? "" : undefined}
                      style={
                        {
                          gridColumn: dayIndex + 1,
                          gridRow: toolIndex + 1,
                          "--c": color(toolIndex),
                          "--a": used ? 0.35 + 0.65 * (count / peaks[toolIndex]) : 1,
                          "--wait": `${(dayIndex + toolIndex) * 14}ms`,
                        } as CSSProperties
                      }
                      onMouseEnter={() => setHovered({ day: dayIndex, tool: toolIndex })}
                    />
                  );
                }),
              )}
            </div>
            {picked && active ? (
              <span
                key={`${active.day}:${active.tool}`}
                id={tipId}
                role="tooltip"
                className="kao-tip kao-tip-middle"
                data-side={active.day > dayCount / 2 ? "left" : "right"}
                style={
                  {
                    "--x": `${((active.day + 0.5) / dayCount) * 100}%`,
                    "--y": `${((active.tool + 0.5) / toolCount) * 100}%`,
                    "--c": color(active.tool),
                  } as CSSProperties
                }
              >
                <span className="kao-tip-head">
                  <i aria-hidden="true" />
                  <span dir="auto">{picked.tool.name}</span>
                </span>
                <span className="kao-tip-row">
                  <span>Day {picked.day.label}</span>
                  <b>
                    {grouped(picked.count)} {unit}
                  </b>
                </span>
              </span>
            ) : null}
          </div>
          {toolCount > 0 ? (
            <div className="kao-day-labels" aria-hidden="true">
              {days.map((day, index) => (
                <span
                  key={day.label}
                  data-on={active?.day === index ? "" : undefined}
                  data-show={(dayCount - 1 - index) % every === 0 ? "" : undefined}
                  style={{ gridColumn: index + 1 }}
                >
                  {day.label}
                </span>
              ))}
            </div>
          ) : null}
          {dayCount && toolCount ? null : <span className="kao-empty">No activity yet</span>}
        </div>
      </div>
    </CardFrame>
  );
}
