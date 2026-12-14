import { type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Icon } from "../ai-chat-shell/icons";
import { Skel } from "../ai-chat-shell/app-shell";
import { Spinner } from "./controls";
import { getConditions, kindLabels, nodeMeta, portLabels, ports, type FlowEdge, type FlowNode, type Point, type Port } from "./data";
import { curve, H, inlet, outlet, portX, W } from "./geometry";
import { FileIcon, NodeIcon } from "./icons";
import type { useWorkflowRun } from "./run-panel";
import "./nodes.css";

type Run = ReturnType<typeof useWorkflowRun>;
type Action = (node: FlowNode, port: Port) => void;
export type Draft = { from: FlowNode; port: Port; point: Point; target?: FlowNode };
export const nameOf = (node: FlowNode) => node.title || nodeMeta(node.type).label;

function summarize(node: FlowNode, outgoing: FlowEdge[], lookup: Map<string, FlowNode>) {
  const { type, config: c = {} } = node;
  const meta = nodeMeta(type);
  const tools = c.tools?.split(",").filter(Boolean) ?? [];
  const files = c.extensions?.split(",").filter(Boolean) ?? [];
  const missing = meta.kind === "trigger" && !c.source;
  const method = c.method ?? "GET";
  let chip = "就绪";
  let line = node.sub || meta.description;
  let detail = meta.sub;
  if (meta.kind === "trigger") {
    if (missing) {
      chip = "未配置";
      line = "请选择事件来源";
    } else {
      if (c.active === "false") chip = "已暂停";
      detail += ` · ${c.source}`;
    }
  }
  if (type === "agent") chip = `${tools.length} 个工具`;
  if (type === "http") {
    chip = method;
    detail = c.url ? `${method} ${c.url.replace(/^https?:\/\//, "")} · 3 个字段` : "URL";
  }
  if (type === "branch") {
    chip = "2 条路径";
    line = getConditions(node).map(condition =>
      `${condition.field.split(".").at(-1)} ${condition.operator === "contains" ? "包含" : condition.operator} ${condition.value || "…"}`
    ).join(" 且 ");
    detail = ports(type).map(port => {
      const end = outgoing.find(edge => edge.port === port);
      const target = end && lookup.get(end.to);
      return `${portLabels[port]} → ${target ? nameOf(target) : "未连接"}`;
    }).join(" · ");
  }
  if (type === "notification" || type === "email") {
    const to = type === "email" ? c.to : c.channel;
    if (to) line = type === "email" ? to : `Slack 上的 ${to} 频道`;
    if (c.message) detail = c.message;
  }
  if (type === "database" && c.table) detail = `${c.table} · ${c.operation ?? "insert"}`;
  return { chip, line, detail, missing, tools, files, kind: meta.kind };
}

function Skeleton({ type }: Pick<FlowNode, "type">) {
  const widths: Partial<Record<FlowNode["type"], number[]>> = {
    signup: [52, 84, 44, 124, 96], upload: [52, 112, 96, 160, 120], agent: [40, 116, 52, 176, 148],
    http: [30, 104, 36, 196, 200], branch: [36, 52, 52, 140, 128], notification: [44, 88, 44, 112, 156],
  };
  const [label, name, chip, sub, detail] = widths[type] ?? [44, 96, 44, 132, 112];
  return <div className="wf-node" data-loading="">
    <Skel className="wf-skel-kind" width={label} height={8} />
    <div className="wf-node-head"><Skel width={24} height={24} radius={7} /><Skel width={name} height={10} /><Skel width={chip} height={20} radius={5} /></div>
    <div className="wf-sub"><Skel width={sub} height={8} /></div>
    <div className="wf-well"><Skel width={detail} height={8} /></div>
  </div>;
}

// Start at the bottom port so the light returns to the outgoing edge.
const orbit = `M${W / 2} ${H} H10 A10 10 0 0 1 0 ${H - 10} V10 A10 10 0 0 1 10 0
  H${W - 10} A10 10 0 0 1 ${W} 10 V${H - 10} A10 10 0 0 1 ${W - 10} ${H} Z`;

function RunningOutline() {
  const segments = [0.22, 0.14, 0.06].map(length => (
    <path key={length} d={orbit} pathLength="1" strokeDasharray={`${length} ${1 - length}`}
      style={{ "--wf-half": length / 2 } as CSSProperties} />
  ));
  return <svg width={W} height={H} className="wf-running" aria-hidden="true">
    <g className="wf-glow">{segments}</g>
    {segments}
  </svg>;
}

type CardProps = {
  node: FlowNode;
  lookup: Map<string, FlowNode>;
  edges: FlowEdge[];
  run: Run;
  selected?: boolean;
  tabStop?: boolean;
  dragging?: boolean;
  target?: boolean;
  ghost?: boolean;
  fresh?: boolean;
  onOpen?: () => void;
  onDown?: (e: PointerEvent, node: FlowNode, port?: Port) => void;
  onKey?: (e: KeyboardEvent, node: FlowNode) => void;
  onAdd?: Action;
};

export function NodeCard({ node, lookup, edges, run, selected, tabStop, dragging, target, ghost, fresh, onOpen, onDown, onKey, onAdd }: CardProps) {
  const outgoing = edges.filter(edge => edge.from === node.id);
  const { chip, line, detail, missing, files, tools, kind } = summarize(node, outgoing, lookup);
  const step = run.states[node.id];
  const status = step?.status === "done" && !run.open ? "last" : step?.status;
  const state = status === "running" ? "运行中" : status === "failed" ? "失败" :
    status === "done" ? step.duration : status === "last" ? `上次 ${step.duration}` : chip;
  const title = nameOf(node);
  return <div className="wf-step" style={{ left: node.x, top: node.y, width: W, height: H }}
    data-id={node.id} data-dragging={dragging} data-target={target} data-ghost={ghost} data-fresh={fresh || undefined}>
    {run.loading ? <Skeleton type={node.type} /> : <>
      <div role="button" className="wf-node" tabIndex={tabStop ? 0 : -1} aria-pressed={!!selected}
        aria-label={`${title}，${kindLabels[kind]}，${state}`} onClick={onOpen} onPointerDown={e => onDown?.(e, node)}
        onKeyDown={e => onKey?.(e, node)} data-kind={kind} data-status={status}>
        {status === "running" && <RunningOutline />}
        <span className="wf-kind">{kindLabels[kind]}</span>
        <div className="wf-node-head">
          <span className="wf-tile">{missing ? <Icon name="alert" size={14} /> : <NodeIcon type={node.type} />}</span>
          <b title={title} dir="auto">{title}</b>
          <span className="wf-state" key={state} data-tone={status ?? (missing ? "failed" : undefined)}>
            {status === "running" && <Spinner />}{status === "done" && <Icon name="tick" size={11} stroke={2.2} />}
            {state}
          </span>
        </div>
        <div className="wf-sub" data-error={missing} title={step?.error ?? line}>{step?.error ?? line}</div>
        <div className="wf-well">
          {node.type === "agent" ? <div className="wf-chips">
            <span className="wf-auto"><Icon name="sparkle" size={10} />{node.config?.model || "自动"}</span>
            {tools.map(tool => <span key={tool}>{tool}</span>)}
          </div> : node.type === "upload" ? <div className="wf-chips">
            {(files.length ? files : ["所有文件"]).map(file => <span key={file}><FileIcon />{file}</span>)}
          </div> : <span className="wf-mono" title={detail}>{detail}</span>}
        </div>
      </div>
      {kind !== "trigger" && <span className="wf-port wf-input" />}
      {ports(node.type).map(port => {
        const free = !outgoing.some(edge => edge.port === port);
        return <div key={port} className="wf-output" style={{ left: portX[port] }}>
          <span className="wf-port" onPointerDown={e => onDown?.(e, node, port)} />
          {free && !ghost && <button type="button" className="wf-add" tabIndex={-1} aria-label={`在${title}${port === "out" ? "" : "的“" + portLabels[port] + "”分支"}后添加节点`}
            data-tip="添加节点" onClick={() => onAdd?.(node, port)}><Icon name="plus" size={10} stroke={2.4} /></button>}
        </div>;
      })}
    </>}
  </div>;
}

export function Connections({ edges, lookup, run, draft, selected, onSelect, onKey }: {
  edges: FlowEdge[]; lookup: Map<string, FlowNode>; run: Run; draft: Draft | null; selected: string | null;
  onSelect: (edge: FlowEdge) => void; onKey: (e: KeyboardEvent, edge: FlowEdge) => void;
}) {
  const labels: React.ReactNode[] = [];
  const paths = edges.map(edge => {
    const start = lookup.get(edge.from);
    const end = lookup.get(edge.to);
    if (!start || !end) return null;
    const a = outlet(start, edge.port);
    const b = inlet(end);
    const d = curve(a, b);
    const branch = edge.port !== "out" ? portLabels[edge.port] : "";
    if (branch && !run.loading) {
      // Put the label a little before the midpoint to keep the target clear.
      const pos: CSSProperties = { left: a.x + (b.x - a.x) * 0.381, top: a.y + (b.y - a.y) * 0.462 };
      labels.push(<span key={edge.id} className="wf-edge-tag" style={pos}>{branch}</span>);
    }
    return <g key={edge.id} data-selected={selected === edge.id}>
      {!run.loading && <path d={d} className="wf-hit" role="button" tabIndex={-1} data-edge={edge.id}
        aria-label={`从${nameOf(start)}${branch && "（" + branch + "）"}连接至${nameOf(end)}`}
        onClick={() => onSelect(edge)} onKeyDown={e => onKey(e, edge)} />}
      <path d={d} className="wf-edge" />
      {run.activeEdges.has(edge.id) && <path key={run.latest?.id} d={d} className="wf-trace" pathLength="1" />}
    </g>;
  });
  return <>
    <svg className="wf-edges" width="1" height="1" fill="none">
      {paths}
      {draft && <path className="wf-draft" d={curve(outlet(draft.from, draft.port), draft.target ? inlet(draft.target) : draft.point)} />}
    </svg>
    {labels}
  </>;
}
