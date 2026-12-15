"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { stepDelay } from "../ai-chat-shell/workflow-motion";
import { Icon } from "../ai-chat-shell/icons";
import { getConditions, isTrigger, kindLabels, nodeMeta, type FlowEdge, type FlowNode, type NodeType } from "./data";
import { NodeIcon } from "./icons";
import "./run-panel.css";

export type StepResults = Record<string, { ms?: number; credits?: number; error?: string }>;
type Step = Pick<FlowNode, "id" | "title" | "type"> & {
  ms: number;
  credits: number;
  offset: number;
  incoming?: string;
  error?: string;
};
type TestRun = { id: number; time: string; steps: Step[]; completed: number; entering: boolean };
type Status = "running" | "done" | "failed";
type SelectNode = (id: string, settings: boolean) => void;
type Run = ReturnType<typeof useWorkflowRun>;

const payload = {
  user: { id: "usr_8f2k41", name: "Ada Brooks", email: "ada@brightline.io", domain: "brightline.io" },
  customer: { plan: "Pro", seats: 12 },
  signed_up_at: "2026-11-05T09:41:12.084Z",
};
const timings: Partial<Record<NodeType, [number, number]>> = {
  signup: [11, 0.1], agent: [1420, 2.4], http: [318, 0.5], branch: [2, 0], notification: [204, 0.2],
};
const duration = (ms: number) => {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(2)}s`;
  const minutes = Math.floor(ms / 60000);
  const two = (n: number) => String(n % 60).padStart(2, "0");
  return minutes < 60 ? `${minutes}m ${two(Math.floor(ms / 1000))}s` : `${Math.floor(minutes / 60)}h ${two(minutes)}m`;
};
const cost = (credits: number) => `${credits.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} 积分`;
const equivalent = (credits: number) => `≈ $${(credits / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;
const configured = (node: FlowNode) => !!node.config?.source;
const enabled = (node: FlowNode) => node.config?.active !== "false";

function matches(node: FlowNode) {
  return getConditions(node).every(({ field, operator, value }) => {
    const actual = field.split(".").reduce<unknown>((data, key) =>
      data && typeof data === "object" && Object.hasOwn(data, key) ? (data as Record<string, unknown>)[key] : undefined, payload);
    if (operator === "contains") return String(actual ?? "").includes(value);
    return operator === "!=" ? String(actual) !== value : String(actual) === value;
  });
}

// Snapshot the path and figures at the start so edits never rewrite the history.
function planRun(triggers: FlowNode[], nodes: FlowNode[], edges: FlowEdge[], results?: StepResults) {
  const steps: Step[] = [];
  const seen = new Set<string>();
  let node = triggers.find(trigger => configured(trigger) && enabled(trigger));
  let incoming: FlowEdge | undefined;
  let offset = 0;
  while (node && !seen.has(node.id)) {
    const { id, title, type } = node;
    const result = results?.[id];
    const [ms, credits] = timings[type] ?? [120, 0.1];
    const step = {
      id, title, type, offset, incoming: incoming?.id,
      ms: result?.ms ?? ms, credits: result?.credits ?? credits, error: result?.error,
    };
    steps.push(step);
    seen.add(id);
    offset += step.ms;
    if (step.error || type === "end") break;
    const port = type === "branch" ? (matches(node) ? "yes" : "no") : "out";
    incoming = edges.find(edge => edge.from === id && edge.port === port);
    node = nodes.find(candidate => candidate.id === incoming?.to);
  }
  return steps;
}

function totals(run: TestRun) {
  const finished = run.steps.slice(0, run.completed);
  const ms = finished.reduce((sum, step) => sum + step.ms, 0);
  const credits = finished.reduce((sum, step) => sum + step.credits, 0);
  const status: Status = run.completed < run.steps.length ? "running" : !finished.length || finished.at(-1)?.error ? "failed" : "done";
  return { ms, credits, status };
}

const tabs = ["测试数据", "触发器", "错误", "时间线", "运行记录"] as const;
type Tab = typeof tabs[number];

export function useWorkflowRun({ nodes, edges, stepResults, loading }: {
  nodes: FlowNode[];
  edges: FlowEdge[];
  stepResults?: StepResults;
  loading?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("运行记录");
  const [runs, setRuns] = useState<TestRun[]>([]);
  const [size, setSize] = useState(280);
  const [max, setMax] = useState(680);
  const [resizing, setResizing] = useState(false);
  const latest = runs[0];
  const current = latest?.steps[latest.completed];
  const running = !!current;
  const triggers = nodes.filter(node => isTrigger(node.type));
  const start = () => {
    if (loading) return;
    setOpen(true);
    setTab("运行记录");
    if (running) return;
    const time = new Date().toLocaleTimeString("zh-CN", { hour12: false });
    const steps = planRun(triggers, nodes, edges, stepResults);
    setRuns(items => [{ id: (items[0]?.id ?? 0) + 1, time, steps, completed: 0, entering: false }, ...items]);
  };

  useEffect(() => {
    if (!running) return;
    // Let the connection finish drawing before lighting up the next card.
    const { entering, completed, steps } = latest;
    const timer = window.setTimeout(() => {
      setRuns(([run, ...rest]) => [{
        ...run,
        completed: entering ? completed : completed + 1,
        entering: !entering && completed + 1 < steps.length,
      }, ...rest]);
    }, stepDelay(entering, completed));
    return () => window.clearTimeout(timer);
  }, [latest, running]);

  const states: Record<string, { status: Status; duration: string; error?: string }> = {};
  const activeEdges = new Set<string>();
  latest?.steps.slice(0, latest.completed + 1).forEach((step, index) => {
    if (open && step.incoming) activeEdges.add(step.incoming);
    if (index === latest.completed && latest.entering) return;
    states[step.id] = {
      status: index === latest.completed ? "running" : step.error ? "failed" : "done",
      duration: duration(step.ms), error: step.error,
    };
  });
  const panelHeight = Math.min(max, size);
  return {
    running, start, runs, latest, states, currentId: open ? current?.id : undefined, activeEdges, triggers,
    open, close: () => setOpen(false), toggle: () => setOpen(value => !value), tab, setTab, loading,
    setMax, resizing, setResizing, height: open ? panelHeight : 0, panelHeight, max,
    resize: (next: number) => setSize(Math.round(Math.max(160, Math.min(max, next)))),
  };
}

function ResizeHandle({ run }: { run: Run }) {
  const origin = useRef<{ y: number; height: number; scale: number } | null>(null);
  const endDrag = () => {
    origin.current = null;
    run.setResizing(false);
  };
  return <div className="wf-run-grip" role="separator" aria-label="调整运行面板高度" aria-orientation="horizontal"
    aria-valuenow={run.panelHeight} aria-valuemin={160} aria-valuemax={run.max} tabIndex={0}
    onKeyDown={event => {
      const delta = event.shiftKey ? 64 : 16;
      const sizes: Record<string, number> = { ArrowUp: run.height + delta, ArrowDown: run.height - delta, Home: 160, End: run.max };
      if (!Object.hasOwn(sizes, event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      run.resize(sizes[event.key]);
    }}
    onPointerDown={event => {
      if (event.button !== 0) return;
      const handle = event.currentTarget;
      origin.current = { y: event.clientY, height: run.height, scale: handle.getBoundingClientRect().height / handle.offsetHeight || 1 };
      handle.setPointerCapture(event.pointerId);
      run.setResizing(true);
      event.preventDefault();
    }}
    onPointerMove={event => {
      const drag = origin.current;
      if (drag) run.resize(drag.height + (drag.y - event.clientY) / drag.scale);
    }}
    onLostPointerCapture={endDrag} onPointerUp={endDrag} onPointerCancel={endDrag} />;
}

function TabIcon({ tab }: { tab: Tab }) {
  const icons = { 测试数据: "inlineCode", 触发器: "flash", 错误: "alert", 时间线: "clock", 运行记录: "playCircle" } as const;
  return <Icon name={icons[tab]} size={14} />;
}

function Empty({ title, children }: { title: string; children: string }) {
  return <div className="wf-run-empty">
    <span><Icon name="file" size={18} /></span>
    <b>{title}</b>
    <p>{children}</p>
  </div>;
}

function StatusMark({ status }: { status: Status }) {
  return <span className="wf-run-mark" data-status={status} aria-hidden="true">
    {status === "running" ? <span className="wf-run-spin ac-spin" /> : <Icon name={status === "done" ? "tick" : "alert"} size={status === "done" ? 10 : 14} stroke={2.1} />}
  </span>;
}

function History({ run, onSelect }: { run: Run; onSelect: SelectNode }) {
  const [expanded, setExpanded] = useState<number | null>(run.latest?.id ?? null);
  if (!run.latest) return <Empty title="暂无运行记录">运行工作流，使用示例数据进行测试。</Empty>;
  return run.runs.map(entry => {
    const { id, time, steps, completed } = entry;
    const { ms, credits, status } = totals(entry);
    const opened = expanded === id;
    return <section key={id} className="wf-run-entry">
      <button type="button" className="wf-run-row wf-run-summary" aria-expanded={opened} onClick={() => setExpanded(opened ? null : id)}>
        <StatusMark status={status} />
        <Icon name="chevronRight" size={12} />
        <b>测试运行</b>
        <span className="wf-run-id">#{id}</span>
        <span className="wf-run-meta">{time}</span>
        <span className="wf-run-time">{steps.length ? duration(ms) : ""}</span>
        <span className="wf-run-cost" title={steps.length ? equivalent(credits) : undefined}>{steps.length ? cost(credits) : "没有可用的触发器"}</span>
      </button>
      {opened && steps.length > 0 && <ol>
        {steps.slice(0, completed + 1).map((step, index) => {
          const state = index === completed ? "running" : step.error ? "failed" : "done";
          const label = kindLabels[nodeMeta(step.type).kind];
          const text = state === "running" ? "运行中…" : state === "failed" ? "失败" : duration(step.ms);
          return <li key={step.id} data-status={state}>
            <button type="button" className="wf-run-row wf-run-step" onClick={() => onSelect(step.id, false)}
              aria-label={`${step.title}，${label}，第 ${index + 1} 步，共 ${steps.length} 步，${text}${state === "running" ? "" : "，" + cost(step.credits)}`}>
              <StatusMark status={state} />
              <span className="wf-run-title" title={step.title} dir="auto">{step.title}</span>
              <span className="wf-run-tag">{label}</span>
              <span className="wf-run-count">{index + 1}/{steps.length}</span>
              <span className="wf-run-time">{text}</span>
              <span className="wf-run-cost" title={state === "running" ? undefined : equivalent(step.credits)}>{state !== "running" && cost(step.credits)}</span>
            </button>
            {state === "failed" && <p className="wf-run-error">{step.error}</p>}
          </li>;
        })}
      </ol>}
    </section>;
  });
}

function Timeline({ latest }: { latest?: TestRun }) {
  if (!latest?.steps.length) return <Empty title="暂无时间线">运行工作流后可查看每一步的耗时。</Empty>;
  const total = latest.steps.reduce((sum, step) => sum + step.ms, 0) || 1;
  return <ol className="wf-run-timeline">
    {latest.steps.map((step, index) => {
      const state = index < latest.completed ? step.error ? "failed" : "done" : index === latest.completed ? "running" : "waiting";
      return <li key={step.id} data-status={state}>
        <span className="wf-run-title" title={step.title} dir="auto">{step.title}</span>
        <span className="wf-run-track"><i style={{ left: `${step.offset / total * 100}%`, width: `${step.ms / total * 100}%` }} /></span>
        <span className="wf-run-time">{index < latest.completed && duration(step.ms)}</span>
      </li>;
    })}
  </ol>;
}

function announce(latest?: TestRun) {
  if (!latest) return "";
  const { steps, completed } = latest;
  const last = steps[completed - 1];
  if (!steps.length) return "未设置可用的触发器，无法运行";
  if (last?.error) return `${last.title} 失败，${last.error}`;
  if (completed === steps.length) return `测试完成，共 ${completed} 步，耗时 ${duration(totals(latest).ms)}`;
  return `${last ? last.title + " 已完成，耗时 " + duration(last.ms) + "。" : ""}正在运行${steps[completed].title}`;
}

export function RunPanel({ run, onSelect }: { run: Run; onSelect: SelectNode }) {
  const id = useId();
  const { latest, tab, triggers, setMax } = run;
  const panel = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const root = panel.current?.parentElement;
    if (!root) return;
    const observer = new ResizeObserver(() => setMax(Math.max(160, root.clientHeight - 200)));
    observer.observe(root);
    return () => observer.disconnect();
  }, [setMax]);


  const errors = [
    ...triggers.filter(node => !configured(node)).map(node => ({ ...node, error: "尚未选择来源，运行时将跳过", status: "未配置" })),
    ...(latest?.steps.slice(0, latest.completed).filter(step => step.error).map(step => ({ ...step, status: "失败" })) ?? []),
  ];
  const body = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (body.current) body.current.scrollTop = 0;
  }, [tab, latest?.id]);
  useLayoutEffect(() => {
    if (run.open && tab === "运行记录") {
      const container = body.current;
      const last = container?.querySelector<HTMLElement>(".wf-run-entry:first-child li:last-child");
      if (container && last) {
        const overflow = last.getBoundingClientRect().bottom - container.getBoundingClientRect().bottom;
        if (overflow > 12) container.scrollBy({ top: overflow, behavior: "smooth" });
      }
    }
  }, [run.open, tab, latest?.completed]);

  return <section className="wf-run-panel ac-num" ref={panel} style={{ height: run.height }}
    data-resizing={run.resizing || undefined} inert={!run.open} aria-label="运行面板">
    <ResizeHandle run={run} />
    <header>
      <div role="tablist" aria-label="运行详情">
        {tabs.map((name, i) => <button type="button" key={name} role="tab" id={`${id}-${i}`} aria-controls={id}
          aria-label={name === "错误" && errors.length ? `错误 ${errors.length}` : name} title={name}
          tabIndex={tab === name ? 0 : -1} aria-selected={tab === name} onClick={() => run.setTab(name)}
          onKeyDown={event => {
            const targets: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
            if (!Object.hasOwn(targets, event.key)) return;
            event.preventDefault();
            event.stopPropagation();
            const next = (targets[event.key] + tabs.length) % tabs.length;
            run.setTab(tabs[next]);
            event.currentTarget.parentElement?.querySelectorAll("button")[next]?.focus();
          }}>
          <TabIcon tab={name} /><span>{name}</span>
          {name === "错误" && errors.length > 0 && <span className="wf-run-tag" data-tone="error">{errors.length}</span>}
        </button>)}
      </div>
      <button type="button" className="ac-icon-btn" aria-label="关闭运行面板" onClick={run.close}><Icon name="close" /></button>
    </header>
    <div ref={body} role="tabpanel" id={id} aria-labelledby={`${id}-${tabs.indexOf(tab)}`} tabIndex={tab === "测试数据" || tab === "时间线" ? 0 : undefined}>
      {tab === "测试数据" && <div className="wf-run-payload"><b>示例 JSON</b><pre>{JSON.stringify(payload, null, 2)}</pre></div>}
      {tab === "运行记录" && <History key={latest?.id} run={run} onSelect={onSelect} />}
      {tab === "时间线" && <Timeline latest={latest} />}
      {tab === "触发器" && (triggers.length ? triggers.map(node => (
        <button type="button" key={node.id} className="wf-run-row wf-run-list" onClick={() => onSelect(node.id, true)}>
          <NodeIcon type={node.type} size={15} />
          <span className="wf-run-title" title={node.title} dir="auto">{node.title}</span>
          <span className="wf-run-meta">{node.config?.source || "无来源"}</span>
          <span className="wf-run-tag" data-tone={!configured(node) ? "error" : enabled(node) ? "success" : undefined}>
            {!configured(node) ? "未配置" : enabled(node) ? "已启用" : "已暂停"}
          </span>
        </button>
      )) : <Empty title="暂无触发器">从节点列表中添加一个触发器。</Empty>)}
      {tab === "错误" && (errors.length ? errors.map(item => (
        <button type="button" key={item.id + item.status} className="wf-run-row wf-run-list" onClick={() => onSelect(item.id, true)}>
          <Icon name="alert" size={15} />
          <span className="wf-run-title" title={item.title} dir="auto">{item.title}</span>
          <span className="wf-run-meta" title={item.error}>{item.error}</span>
          <span className="wf-run-tag" data-tone="error">{item.status}</span>
        </button>
      )) : <Empty title="暂无错误">未发现配置或运行错误。</Empty>)}
    </div>
    <span className="ac-sr" role="status" aria-live="polite" aria-atomic="true">{announce(latest)}</span>
    <footer>
      <button type="button" onClick={run.start} disabled={run.loading || run.running}>
        {run.running ? <span className="wf-run-spin ac-spin" /> : <Icon name="chevronRight" size={14} />}
        {run.running ? "运行中…" : latest ? "再次运行" : "开始测试"}
      </button>
    </footer>
  </section>;
}
