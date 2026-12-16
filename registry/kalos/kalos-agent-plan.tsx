"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, Reorder, useDragControls, useIsPresent } from "motion/react";
import { Clock, GripVertical, List, Play, Plus, RotateCw, X } from "lucide-react";
import { planCss, planStyleHref } from "@/components/ui/kalos-agent-plan-styles";

export type PlanStep = {
  id: string;
  title: string;
  detail?: string;
  tool?: string;
  status?: "pending" | "active" | "done" | "failed";
  duration?: number;
  error?: string;
};

export type KalosAgentPlanProps = {
  steps?: readonly PlanStep[];
  defaultSteps?: readonly PlanStep[];
  status?: "draft" | "running" | "done";
  onChange?: (steps: PlanStep[]) => void;
  onRun?: (steps: PlanStep[]) => void;
  onCancel?: () => void;
  onRetry?: (stepId: string) => void;
  title?: string;
  estimate?: string;
  className?: string;
};

const ease = [0.22, 1, 0.36, 1] as const;
const states = { active: "执行中", done: "已完成", failed: "失败", pending: "等待执行" };

function SymbolMark({ state }: { state: "active" | "done" | "failed" }) {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="1.45"
    >
      {state === "active" ? (
        Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            className="kap-ray"
            transform={`rotate(${45 * i} 8 8)`}
            d="M8 2.5V5"
            style={{ animationDelay: `${i * 100 - 800}ms` }}
          />
        ))
      ) : state === "done" ? (
        <path className="kap-check" pathLength="1" d="m5.4 8 1.7 1.8 3.6-3.7" />
      ) : (
        <path d="M8 5.5v2.6m0 2.3v.1" />
      )}
    </svg>
  );
}

// Keep the original start across a retry, including the time spent waiting.
function useElapsed(running: boolean, reset: boolean) {
  const start = useRef<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (reset) start.current = null;
    if (start.current === null && !running) return;
    const from = start.current ?? performance.now();
    start.current = running ? from : null;
    const tick = () => setSeconds((performance.now() - from) / 1000);
    const frame = requestAnimationFrame(tick);
    const timer = running ? window.setInterval(tick, 100) : undefined;
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
    };
  }, [running, reset]);
  return seconds;
}

type RowProps = {
  step: PlanStep;
  index: number;
  draft: boolean;
  helpId: string;
  onRename: (name: string) => void;
  onRemove: () => void;
  onArrow: (delta: number, move: boolean) => void;
  onRetry?: KalosAgentPlanProps["onRetry"];
};

function PlanRow({ step, index, draft, helpId, onRename, onRemove, onArrow, onRetry }: RowProps) {
  const grip = useDragControls();
  const row = useRef<HTMLLIElement>(null);
  const [editing, setEditing] = useState(false);
  const present = useIsPresent();
  const [dragging, setDragging] = useState(false);
  const state = draft ? "pending" : (step.status ?? "pending");
  const elapsed = useElapsed(state === "active", state === "pending");
  const duration = step.duration ?? elapsed;
  const rename = () => {
    if (draft) setEditing(true);
  };

  return (
    <Reorder.Item
      ref={row}
      value={step.id}
      dragListener={false}
      dragControls={grip}
      dragMomentum={false}
      layout="position"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{
        height: 0,
        opacity: 0,
        paddingBlock: 0,
        overflow: "hidden",
        transition: { duration: 0.26, ease, opacity: { duration: 0.18 } },
      }}
      transition={{ duration: 0.36, ease, layout: { duration: 0.42, ease } }}
      data-dragging={dragging || undefined}
      onDragStart={() => setDragging(true)}
      onDragEnd={() => setDragging(false)}
      className="kap-row"
      data-state={state}
      inert={!present}
      tabIndex={draft ? 0 : undefined}
      aria-current={state === "active" ? "step" : undefined}
      aria-describedby={draft ? helpId : undefined}
      onDoubleClick={(e) => {
        if (!(e.target as Element).closest("button,input,.kap-grip")) rename();
      }}
      onKeyDown={(e) => {
        if (!draft || e.target !== e.currentTarget) return;
        if (e.key === " ") {
          e.preventDefault();
          return;
        }
        if (e.key === "ArrowUp" || e.key === "ArrowDown") onArrow(e.key === "ArrowUp" ? -1 : 1, e.altKey);
        else if (e.key === "Enter") rename();
        else if (e.key === "Delete") onRemove();
        else return;
        e.preventDefault();
      }}
    >
      {draft && (
        <span
          className="kap-grip"
          aria-hidden
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.preventDefault();
            grip.start(e);
          }}
        >
          <GripVertical size={14} />
        </span>
      )}
      <span className="kap-marker" aria-hidden>
        <span key={state}>{state === "pending" ? index + 1 : <SymbolMark state={state} />}</span>
      </span>
      <div className="kap-body">
        {editing && draft ? (
          <input
            className="kap-edit"
            aria-label="修改步骤名称"
            defaultValue={step.title}
            ref={(input) => {
              if (input && document.activeElement !== input) {
                input.focus();
                input.select();
              }
            }}
            onBlur={(e) => {
              const name = e.currentTarget.value.trim();
              setEditing(false);
              if (name && name !== step.title) onRename(name);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || !["Enter", "Escape"].includes(e.key)) return;
              e.preventDefault();
              e.stopPropagation();
              if (e.key === "Escape") e.currentTarget.value = step.title;
              row.current?.focus();
            }}
          />
        ) : (
          <span className="kap-name">{step.title}</span>
        )}
        {(step.detail || step.tool) && (
          <div className="kap-sub">
            {step.detail && <span>{step.detail}</span>}
            {step.tool && <span className="kap-tool">{step.tool}</span>}
          </div>
        )}
        {!draft && <span className="kap-sr">{states[state]}</span>}
        {state === "failed" && (step.error || onRetry) && (
          <div className="kap-failure">
            {step.error && <span>{step.error}</span>}
            {onRetry && (
              <button type="button" className="kap-btn" onClick={() => onRetry(step.id)}>
                <RotateCw size={16} />
                从这里重试
              </button>
            )}
          </div>
        )}
      </div>
      {draft ? (
        <button
          type="button"
          className="kap-remove"
          aria-label={`删除第 ${index + 1} 步，${step.title}`}
          onClick={onRemove}
        >
          <X size={14} />
        </button>
      ) : (
        (state === "active" || (state === "done" && duration > 0)) && (
          <span className="kap-time">{duration.toFixed(1)}s</span>
        )
      )}
    </Reorder.Item>
  );
}

export function KalosAgentPlan({
  steps,
  defaultSteps = [],
  status = "draft",
  title,
  estimate,
  className = "",
  onChange,
  onRun,
  onCancel,
  onRetry,
}: KalosAgentPlanProps) {
  const [local, setLocal] = useState(defaultSteps);
  const items = steps ?? local;
  const draft = status === "draft";
  const ids = items.map((item) => item.id);
  const helpId = useId();
  const nextId = useRef(0);
  const root = useRef<HTMLDivElement>(null);
  const [announcement, announce] = useState("");
  const active = items.findIndex((item) => item.status === "active");
  const failed = items.findIndex((item) => item.status === "failed");
  const elapsed = useElapsed(status === "running", draft);
  const total = Math.ceil(
    elapsed || (status === "done" ? items.reduce((sum, step) => sum + (step.duration ?? 0), 0) : 0),
  );
  const phase = failed >= 0 ? "failed" : status === "done" ? "done" : "active";
  const progress =
    active >= 0 ? active + 1 : Math.min(items.length, 1 + items.filter((s) => s.status === "done").length);

  function change(next: PlanStep[], message: string) {
    if (!draft) return;
    if (steps === undefined) setLocal(next);
    onChange?.(next);
    announce(message);
  }

  function focus(index: number) {
    const rows = root.current?.querySelectorAll<HTMLElement>(".kap-row");
    (rows?.[index] ?? root.current?.querySelector<HTMLInputElement>(".kap-new"))?.focus();
  }

  function reorder(order: string[]) {
    const byId = new Map(items.map((item) => [item.id, item]));
    const next = order.map((id) => byId.get(id)!);
    change(next, "步骤顺序已更新，" + next.map((s) => s.title).join("、"));
  }

  return (
    <div ref={root} className={"kalos-agent-plan " + className} data-draft={draft}>
      <style href={planStyleHref} precedence="kalos">
        {planCss}
      </style>
      <div className="kap-head">
        <div className="kap-meta">
          <span>
            <List size={16} />
            计划 · {items.length} 步
          </span>
          {draft && estimate && (
            <span>
              <Clock size={16} />
              <span className="kap-sr">预计用时</span>
              {estimate}
            </span>
          )}
        </div>
        {title && <div className="kap-title">{title}</div>}
      </div>
      <span id={helpId} className="kap-sr">
        按 Enter 修改名称，Alt 加上下方向键移动，Delete 删除。
      </span>
      <Reorder.Group
        as="ol"
        axis="y"
        values={ids}
        onReorder={reorder}
        aria-label={title || "执行计划"}
        className="kap-list"
      >
        <AnimatePresence initial={false}>
          {items.map((step, index) => (
            <PlanRow
              key={step.id}
              step={step}
              index={index}
              draft={draft}
              helpId={helpId}
              onRename={(name) =>
                change(
                  items.map((s) => (s === step ? { ...s, title: name } : s)),
                  "已改名为" + name,
                )
              }
              onRemove={() => {
                focus(index + 1 < items.length ? index + 1 : index - 1);
                change(
                  items.filter((s) => s !== step),
                  "已删除" + step.title,
                );
              }}
              onArrow={(delta, move) => {
                const target = index + delta;
                if (!items[target]) return;
                if (!move) return focus(target);
                const order = [...ids];
                order.splice(index, 1);
                order.splice(target, 0, step.id);
                reorder(order);
              }}
              onRetry={onRetry}
            />
          ))}
        </AnimatePresence>
      </Reorder.Group>
      <div className="kap-fold" inert={!draft}>
        <div>
          <label className="kap-add">
            <Plus size={14} />
            <input
              key={String(draft)}
              className="kap-new"
              aria-label="添加步骤"
              placeholder="添加步骤"
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing || e.key !== "Enter") return;
                e.preventDefault();
                const name = e.currentTarget.value.trim();
                if (!name) return;
                const id = helpId + "-" + ++nextId.current;
                change([...items, { id, title: name }], "已添加" + name);
                e.currentTarget.value = "";
              }}
            />
          </label>
        </div>
      </div>
      <div className="kap-foot">
        {draft ? (
          <span className="kap-hint">拖动排序 · 双击改名</span>
        ) : (
          <span key={phase} className="kap-progress" data-phase={phase}>
            <span>
              <SymbolMark state={phase} />
            </span>
            <span>
              {phase === "failed"
                ? `已停止 · 第 ${failed + 1} 步失败`
                : phase === "done"
                  ? `已完成，用时 ${total}s`
                  : `执行中 · ${progress} / ${items.length}`}
            </span>
          </span>
        )}
        {draft ? (
          <div className="kap-actions">
            {onCancel && (
              <button type="button" className="kap-btn" onClick={onCancel}>
                取消
              </button>
            )}
            {onRun && (
              <button
                type="button"
                className="kap-btn kap-run"
                disabled={!items.length}
                onClick={() => onRun([...items])}
              >
                运行计划
                <Play size={14} fill="currentColor" strokeWidth={0} />
              </button>
            )}
          </div>
        ) : phase === "done" && onRun ? (
          <button type="button" className="kap-btn" onClick={() => onRun([...items])}>
            <RotateCw size={16} />
            再次运行
          </button>
        ) : (
          phase === "active" && <span className="kap-total">{total}s</span>
        )}
      </div>
      <span className="kap-sr" role="status">
        {draft
          ? announcement
          : phase === "failed"
            ? `第 ${failed + 1} 步失败，${items[failed].error ?? items[failed].title}`
            : phase === "done"
              ? "计划已完成"
              : items
                  .map((s) =>
                    s.status === "done"
                      ? s.title + "已完成"
                      : s.status === "active"
                        ? "正在执行" + s.title
                        : "",
                  )
                  .filter(Boolean)
                  .join("，")}
      </span>
    </div>
  );
}
