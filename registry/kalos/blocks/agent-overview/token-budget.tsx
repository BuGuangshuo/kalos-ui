"use client";

import { useId, useState, type CSSProperties, type KeyboardEvent } from "react";
import { CardFrame, Pill, icons, type AgentCardProps } from "./parts";
import { clamp, finite, formatTokens, upperValue } from "./format";

export type BudgetRun = { id: string; tokens: number; model?: string; label?: string };
export type BudgetModel = { id: string; name: string; color?: string };
export type TokenBudgetProps = AgentCardProps & {
  /** Oldest first. Stable ids let bars glide as new runs arrive. */
  runs: BudgetRun[];
  /** Per-run token limit, drawn as the pink line. */
  limit?: number;
  /** Bar colors and the legend. */
  models?: BudgetModel[];
  formatTokens?: (tokens: number) => string;
};

const modelColor = (index: number) => `var(--ao-model-${index % 5})`;

export function TokenBudget({
  runs,
  limit,
  models = [],
  title = "Token Budget",
  icon = icons.coins,
  actionLabel,
  onAction,
  formatTokens: format = formatTokens,
  className,
}: TokenBudgetProps) {
  const tipId = `${useId()}-tip`;
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const valid = runs.filter((run) => finite(run.tokens) && run.tokens >= 0);
  const count = valid.length;
  const cap = finite(limit) && limit > 0 ? limit : undefined;
  const modelIndex = new Map(models.map((model, index) => [model.id, index]));
  const color = (run: BudgetRun) => {
    const index = run.model === undefined ? undefined : modelIndex.get(run.model);
    return index === undefined ? "var(--ao-plain)" : (models[index].color ?? modelColor(index));
  };
  const ceiling = Math.max(cap ? cap * 1.25 : 0, upperValue(valid.map((run) => run.tokens)) * 1.2, 1);
  const y = (tokens: number) => (Math.min(tokens, ceiling) / ceiling) * 100;
  const average = count ? valid.reduce((sum, run) => sum + run.tokens, 0) / count : 0;
  const over = cap ? valid.filter((run) => run.tokens > cap).length : 0;
  const active = hovered ?? focused;
  const picked = active !== null && active < count ? valid[active] : undefined;
  const pickedModel = picked?.model === undefined ? undefined : models[modelIndex.get(picked.model) ?? -1];
  const runWord = count === 1 ? "run" : "runs";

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
    <CardFrame kind="budget" heading={title} icon={icon} actionLabel={actionLabel} onAction={onAction} className={className}>
      <div className="kao-panel kao-budget-panel">
        <div className="kao-budget-top">
          <span className="kao-value">
            {count ? format(average) : "–"} <span className="kao-unit kao-unit-small">avg / run</span>
          </span>
          <span className="kao-way" aria-hidden="true">
            {cap ? <Pill label="Limit" value={format(cap)} /> : null}
          </span>
          <span className="kao-state" data-alert={over ? "" : undefined}>
            {count ? (cap ? (over ? `${over} over budget` : "All within budget") : `${count} ${runWord}`) : "No runs yet"}
          </span>
        </div>
        <div
          className="kao-chart kao-budget-chart"
          style={{ "--count": Math.max(1, count) } as CSSProperties}
          role="group"
          tabIndex={count ? 0 : -1}
          aria-label={`Tokens per run, ${count} ${runWord}${cap ? `, ${over} over the limit` : ""} – arrow keys show each one`}
          aria-describedby={picked ? tipId : undefined}
          data-picking={picked ? "" : undefined}
          onKeyDown={onKeyDown}
          onBlur={() => setFocused(null)}
          onMouseLeave={() => setHovered(null)}
        >
          {cap ? (
            <span className="kao-axis" style={{ bottom: `${y(cap)}%` }} aria-hidden="true">
              {format(cap)}
            </span>
          ) : null}
          <span className="kao-axis" data-zero="" aria-hidden="true">
            0
          </span>
          <div className="kao-budget-plot">
            <div className="kao-bars kao-budget-bars">
              {cap ? <span className="kao-rule" style={{ bottom: `${y(cap)}%` }} aria-hidden="true" /> : null}
              {valid.map((run, index) => {
                const height = Math.max(y(run.tokens), 3);
                const cut = cap && run.tokens > cap ? (y(cap) / height) * 100 : 100;
                return (
                  <span
                    key={run.id}
                    className="kao-run"
                    data-over={cut < 100 ? "" : undefined}
                    data-clip={run.tokens > ceiling ? "" : undefined}
                    data-on={active === index ? "" : undefined}
                    style={
                      {
                        "--x": `${((index + 0.5) / count) * 100}%`,
                        "--h": `${height}%`,
                        "--cut": `${cut}%`,
                        "--c": color(run),
                        "--wait": `${Math.max(0, index - count + 24) * 22}ms`,
                      } as CSSProperties
                    }
                    onMouseEnter={() => setHovered(index)}
                  />
                );
              })}
            </div>
            {picked && active !== null ? (
              <span
                key={picked.id}
                id={tipId}
                role="tooltip"
                className="kao-tip kao-tip-bottom"
                data-side={active > count / 2 ? "left" : "right"}
                style={
                  {
                    "--x": `${((active + 0.5) / count) * 100}%`,
                    "--y": `${Math.min(100, y(picked.tokens))}%`,
                    "--c": color(picked),
                  } as CSSProperties
                }
              >
                <span className="kao-tip-head">
                  <i aria-hidden="true" />
                  <span dir="auto">{picked.label ?? `Run ${active + 1}`}</span>
                  {pickedModel ? <span className="kao-tip-muted"> · {pickedModel.name}</span> : null}
                </span>
                <span className="kao-tip-row">
                  <span>Tokens</span>
                  <b>{format(picked.tokens)}</b>
                </span>
                {cap && picked.tokens > cap ? (
                  <span className="kao-tip-row" data-alert="">
                    <span>Over by</span>
                    <b>{format(picked.tokens - cap)}</b>
                  </span>
                ) : null}
              </span>
            ) : null}
          </div>
          {count ? null : <span className="kao-empty">No runs yet</span>}
        </div>
        {models.length > 0 ? (
          <div className="kao-models" aria-hidden="true">
            <span className="kao-model-keys">
              {models.slice(0, models.length > 4 ? 3 : 4).map((model, index) => (
                <span key={model.id} title={model.name} style={{ "--c": model.color ?? modelColor(index) } as CSSProperties}>
                  <i />
                  {model.name}
                </span>
              ))}
            </span>
            {models.length > 4 ? <span className="kao-model-more">+{models.length - 3} more</span> : null}
          </div>
        ) : null}
      </div>
    </CardFrame>
  );
}
