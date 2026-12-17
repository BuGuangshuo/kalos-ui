"use client";

import { useRef, useState, type ReactNode, type KeyboardEvent } from "react";
import {
  waterfallCss,
  waterfallHref,
} from "@/components/ui/kalos-cost-waterfall-styles";

type Mode = "cost" | "tokens";
type Status = "running" | "done" | "failed";
export type CostStep = {
  id: string;
  name: string;
  kind: "agent" | "llm" | "tool";
  status: Status;
  model?: string;
  detail?: string;
  icon?: ReactNode;
  tokensIn?: number;
  tokensOut?: number;
  cost?: number;
  duration?: number;
  input?: string;
  output?: string;
  error?: string;
  children?: readonly CostStep[];
};
export type KalosCostWaterfallProps = {
  steps: readonly CostStep[];
  task?: string;
  status?: Status;
  mode?: Mode;
  defaultMode?: Mode;
  onModeChange?: (mode: Mode) => void;
  collapsed?: readonly string[];
  defaultCollapsed?: readonly string[];
  onCollapsedChange?: (ids: string[]) => void;
  openId?: string | null;
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null, step?: CostStep) => void;
  maxHeight?: number;
  formatCost?: (amount: number) => string;
  title?: string;
  className?: string;
};
const names = {
  llm: ["模型调用", "提示词", "回复"],
  tool: ["工具调用", "输入", "输出"],
  agent: ["子智能体", "任务", "结果"],
};
const states = { running: "运行中", done: "已完成", failed: "失败" };
function dollars(n: number) {
  const v = Math.abs(n);
  return (
    (n < 0 ? "−" : "") +
    "$" +
    (v === 0 ? "0" : v < 0.01 ? v.toFixed(3) : v.toFixed(2))
  );
}
function count(n: number) {
  const scale = n >= 1e6 ? 1e6 : n >= 1000 ? 1000 : 1;
  return scale === 1
    ? String(n)
    : (n / scale).toFixed(n / scale >= 100 ? 0 : 1) +
        (scale === 1000 ? "k" : "M");
}
function time(n?: number) {
  return n === undefined
    ? "–"
    : n < 1000
      ? Math.round(n) + "ms"
      : (n / 1000).toFixed(1) + "s";
}

type Row = {
  step: CostStep;
  parents: string[];
  start: number;
  end: number;
  cost: number;
  input: number;
  output: number;
  children: Row[];
};
function measure(steps: readonly CostStep[], mode: Mode) {
  let position = 0,
    min = 0,
    max = 0,
    input = 0,
    output = 0,
    cost = 0;
  const rows: Row[] = [];
  function visit(step: CostStep, parents: string[]): Row {
    const row: Row = {
      step,
      parents,
      start: position,
      end: position,
      input,
      output,
      cost,
      children: [],
    };
    rows.push(row);
    input += step.tokensIn ?? 0;
    output += step.tokensOut ?? 0;
    cost += step.cost ?? 0;
    position = mode === "cost" ? cost : input + output;
    min = Math.min(min, position);
    max = Math.max(max, position);
    row.children =
      step.children?.map((child) => visit(child, [...parents, step.id])) ?? [];
    row.end = position;
    row.input = input - row.input;
    row.output = output - row.output;
    row.cost = cost - row.cost;
    return row;
  }
  const tree = steps.map((s) => visit(s, []));
  // Round the range separately from the tick spacing so small live updates keep a stable scale.
  const minimum = mode === "cost" ? 0.1 : 10000;
  const span = Math.max(max - min, minimum);
  const unit = 10 ** Math.floor(Math.log10(span));
  const quantum = unit * (span <= unit * 3 ? 0.5 : 1);
  const low = Math.floor(min / quantum) * quantum,
    high = Math.max(low + minimum, Math.ceil(max / quantum) * quantum);
  const range = high - low;
  const tick =
    [0.2, 0.5, 1, 2, 5, 10]
      .map((n) => n * unit)
      .find((n) => n >= range / 3 - Number.EPSILON) ?? unit * 10;
  const ticks = Array.from(
    { length: Math.ceil(range / tick - 1e-7) },
    (_, i) => low + i * tick,
  );
  const top = rows.reduce<Row | undefined>(
    (best, row) => ((row.step.cost ?? 0) > (best?.step.cost ?? 0) ? row : best),
    undefined,
  );
  return {
    tree,
    rows,
    top,
    input,
    output,
    cost,
    ticks,
    percent: (x: number) => (100 * (x - low)) / range,
  };
}

function observeOverflow(el: HTMLDivElement | null) {
  if (!el) return;
  const resize = () => {
    el.tabIndex = el.scrollHeight > el.clientHeight ? 0 : -1;
  };
  const observer = new ResizeObserver(resize);
  observer.observe(el);
  resize();
  return () => observer.disconnect();
}

function Detail({
  label,
  value,
  code,
}: {
  label: string;
  value: string;
  code: boolean;
}) {
  return (
    <div className="kcw-box">
      <div className="kcw-label">{label}</div>
      <div className="kcw-content" data-code={code} ref={observeOverflow}>
        {value}
      </div>
    </div>
  );
}

export function KalosCostWaterfall({
  steps,
  task,
  status,
  mode: controlledMode,
  defaultMode = "cost",
  onModeChange,
  collapsed,
  defaultCollapsed = [],
  onCollapsedChange,
  openId,
  defaultOpenId = null,
  onOpenChange,
  maxHeight,
  formatCost = dollars,
  title = "运行费用",
  className = "",
}: KalosCostWaterfallProps) {
  const [localMode, setMode] = useState(defaultMode);
  const [folded, setFolded] = useState(defaultCollapsed);
  const [localOpen, setOpen] = useState(defaultOpenId);
  const [active, setActive] = useState<string>();
  const refs = useRef(new Map<string, HTMLDivElement>());
  const mode = controlledMode ?? localMode,
    folds = collapsed ?? folded,
    opened = openId === undefined ? localOpen : openId;
  const { tree, rows, top, input, output, cost, ticks, percent } = measure(
    steps,
    mode,
  );
  const visible = rows.filter(
    (r) => !r.parents.some((id) => folds.includes(id)),
  );
  const current = visible.find((r) => r.step.id === active) ?? visible[0];
  const state =
    status ??
    (rows.some((r) => r.step.status === "running")
      ? "running"
      : steps.some((s) => s.status === "failed")
        ? "failed"
        : "done");
  const live = state === "running";
  function focus(id?: string) {
    if (id === undefined) return;
    setActive(id);
    refs.current.get(id)?.focus();
  }
  function open(step?: CostStep) {
    const id = step?.id ?? null;
    if (openId === undefined) setOpen(id);
    onOpenChange?.(id, step);
  }
  function fold(ids: string[]) {
    if (collapsed === undefined) setFolded(ids);
    onCollapsedChange?.(ids);
  }
  function toggle(id: string) {
    if (folds.includes(id)) fold(folds.filter((x) => x !== id));
    else {
      if (rows.find((r) => r.step.id === opened)?.parents.includes(id)) open();
      fold([...folds, id]);
    }
  }
  function jump(row: Row) {
    if (row.parents.some((id) => folds.includes(id)))
      fold(folds.filter((x) => !row.parents.includes(x)));
    open(row.step);
    requestAnimationFrame(() => {
      focus(row.step.id);
      refs.current.get(row.step.id)?.scrollIntoView({ block: "nearest" });
    });
  }
  function navigate(e: KeyboardEvent, row: Row) {
    const { step, parents, children } = row;
    const i = visible.indexOf(row);
    if (e.key === "Escape" && opened !== null) {
      e.preventDefault();
      focus(opened);
      open();
      return;
    }
    if (e.target !== e.currentTarget) return;
    switch (e.key) {
      case "ArrowDown":
        focus(visible[i + 1]?.step.id);
        break;
      case "ArrowUp":
        focus(visible[i - 1]?.step.id);
        break;
      case "Home":
        focus(visible[0]?.step.id);
        break;
      case "End":
        focus(visible.at(-1)?.step.id);
        break;
      case "ArrowRight":
        if (children.length && folds.includes(step.id)) toggle(step.id);
        else focus(children[0]?.step.id);
        break;
      case "ArrowLeft":
        if (children.length && !folds.includes(step.id)) toggle(step.id);
        else focus(parents.at(-1));
        break;
      case "Enter":
      case " ":
        open(opened === step.id ? undefined : step);
        break;
      default:
        return;
    }
    e.preventDefault();
  }
  function renderRow(row: Row): ReactNode {
    const { step, parents, children, start, end, input, output, cost } = row;
    const { id, name, kind, status } = step;
    const selected = id === opened,
      group = children.length > 0,
      closed = folds.includes(id),
      running = status === "running",
      failed = status === "failed";
    const amount = cost ? formatCost(cost) : "–",
      tokens = input + output;
    const label = [
      name,
      names[kind][0],
      states[status],
      amount,
      tokens + " tokens",
      time(step.duration),
      top === row ? "费用最高" : "",
    ].join(" ");
    const details = step.input || step.output || step.error;
    return (
      <div key={id} className="kcw-entry" role="none">
        <div className="kcw-clip">
          <div data-open={selected} className="kcw-item">
            <div
              className="kcw-grid kcw-row"
              role="treeitem"
              aria-label={label}
              aria-level={parents.length + 1}
              aria-selected={selected}
              aria-expanded={group ? !closed : undefined}
              ref={(el) => {
                if (el) refs.current.set(id, el);
                else refs.current.delete(id);
              }}
              tabIndex={current === row ? 0 : -1}
              onFocus={() => setActive(id)}
              onKeyDown={(e) => navigate(e, row)}
              onClick={() => {
                focus(id);
                open(selected ? undefined : step);
              }}
            >
              <div
                className="kcw-step"
                style={{
                  paddingLeft:
                    "calc(" +
                    Math.min(parents.length, 6) +
                    " * var(--kcw-indent))",
                }}
              >
                <span
                  className="kcw-arrow"
                  data-group={group}
                  onClick={(e) => {
                    if (group) {
                      e.stopPropagation();
                      focus(id);
                      toggle(id);
                    }
                  }}
                >
                  {group && (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path
                        d="m4.5 3 3 3-3 3"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </span>
                <span className="kcw-icon">{step.icon ?? <Spark />}</span>
                <span className="kcw-name" data-kind={kind}>
                  {name}
                </span>
                {(step.model || step.detail) && (
                  <span className="kcw-detail">
                    {step.model || step.detail}
                  </span>
                )}
                {top === row && <span className="kcw-tag">TOP</span>}
                {closed && group && (
                  <span className="kcw-more">+{children.length}</span>
                )}
                {failed ? (
                  <Warning />
                ) : running && !group ? (
                  <span className="kcw-loader" />
                ) : null}
              </div>
              <div className="kcw-track" aria-hidden>
                <span
                  className="kcw-bar"
                  data-kind={failed ? "error" : kind}
                  data-running={running}
                  data-credit={end < start}
                  style={{
                    left:
                      "min(calc(100% - 2px), " +
                      percent(Math.min(start, end)) +
                      "%)",
                    width: Math.abs(percent(end) - percent(start)) + "%",
                  }}
                >
                  <span
                    style={{
                      width:
                        mode === "tokens" && tokens
                          ? (100 * output) / tokens + "%"
                          : "0%",
                    }}
                  />
                </span>
              </div>
              <span className="kcw-io">{input ? count(input) : "–"}</span>
              <span className="kcw-io">
                <span data-shine={running && !!output}>
                  {output ? count(output) : "–"}
                </span>
              </span>
              <span className="kcw-value" data-shine={running && !!cost}>
                <span className="kcw-cost">{amount}</span>
                <span className="kcw-token">
                  {tokens ? count(tokens) : "–"}
                </span>
              </span>
              <span data-shine={running} className={failed ? "kcw-error" : ""}>
                {time(step.duration)}
              </span>
            </div>
            {details && (
              <div
                className="kcw-fold"
                inert={!selected}
                onKeyDown={(e) => navigate(e, row)}
              >
                <div>
                  <div
                    className="kcw-panels"
                    style={{
                      paddingLeft:
                        "calc(58px + " +
                        Math.min(parents.length, 6) +
                        " * var(--kcw-indent))",
                    }}
                  >
                    {step.error && (
                      <div className="kcw-alert">
                        <Warning />
                        {step.error}
                      </div>
                    )}
                    <Detail
                      label={names[kind][1]}
                      value={step.input || "–"}
                      code={kind === "tool"}
                    />
                    <Detail
                      label={names[kind][2]}
                      value={step.output || "–"}
                      code={kind === "tool"}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
          {group && (
            <div className="kcw-fold" role="group" inert={closed}>
              <div className="kcw-branch">
                {parents.length < 6 && (
                  <span
                    className="kcw-guide"
                    aria-hidden
                    style={{ left: `calc(18px + ${parents.length} * var(--kcw-indent))` }}
                  />
                )}
                {children.map(renderRow)}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className={"kalos-cost-waterfall " + className} data-mode={mode}>
      <style href={waterfallHref} precedence="kalos">
        {waterfallCss}
      </style>
      <div className="kcw-header">
        <Spark />
        <span>{title}</span>
        <span className="kcw-task">{task}</span>
        <div role="group" aria-label="统计方式">
          {(["cost", "tokens"] as const).map((m) => (
            <button
              type="button"
              key={m}
              aria-pressed={mode === m}
              onClick={() => {
                if (controlledMode === undefined) setMode(m);
                onModeChange?.(m);
              }}
            >
              {m === "cost" ? "费用" : "Tokens"}
            </button>
          ))}
        </div>
        <span className="kcw-state" role="status" data-status={state}>
          {states[state]}
        </span>
      </div>
      <div className="kcw-summary">
        <div>
          <div className="kcw-label">总费用</div>
          <span data-shine={live}>{formatCost(cost)}</span>
        </div>
        <div>
          <div className="kcw-label">总 Tokens</div>
          <span data-shine={live}>{count(input + output)}</span>
          <small>
            输入 {count(input)} · 输出 {count(output)}
          </small>
        </div>
        <div>
          <div className="kcw-label">费用最高</div>
          {top ? (
            <button type="button" onClick={() => jump(top)}>
              <span>{top.step.name}</span>
              <small>{formatCost(top.step.cost!)}</small>
            </button>
          ) : (
            "–"
          )}
        </div>
      </div>
      <div className="kcw-chart">
        <div aria-hidden className="kcw-axis">
          {ticks.map((n, i) => (
            <span key={i} style={{ left: percent(n) + "%" }}>
              {mode === "cost" ? formatCost(n) : count(n)}
            </span>
          ))}
        </div>
        <div className="kcw-grid kcw-label" aria-hidden>
          <span>步骤</span>
          <span />
          <span className="kcw-io">输入</span>
          <span className="kcw-io">输出</span>
          <span>
            <span className="kcw-cost">费用</span>
            <span className="kcw-token">Tokens</span>
          </span>
          <span>耗时</span>
        </div>
        <div role="tree" aria-label={title} style={{ maxHeight }}>
          {tree.map(renderRow)}
        </div>
        {!tree.length && <div className="kcw-empty">等待第一个步骤…</div>}
      </div>
    </div>
  );
}
function Spark() {
  return (
    <svg
      width="16"
      height="14"
      viewBox="0 0 16 14"
      fill="currentColor"
      aria-hidden
    >
      <path d="M8 1Q8.5 5 12.5 5.5Q8.5 6 8 10Q7.5 6 3.5 5.5Q7.5 5 8 1" />
      <circle cx="12.5" cy="10.5" r="1" />
    </svg>
  );
}

function Warning() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      className="kcw-error"
      fill="none"
      stroke="currentColor"
    >
      <path d="M5 2Q6 0 7 2L11 9Q11.5 11 10 11H2Q.5 11 1 9ZM6 4v3m0 1v1" />
    </svg>
  );
}
