import { useRef, useState, type ReactNode } from "react";
import { Skel } from "../ai-chat-shell/app-shell";
import { Icon } from "../ai-chat-shell/icons";
import { RunningOutline } from "../ai-chat-shell/workflow-motion";
import { groups, steps, title, type Status, type Step } from "./data";
import { Tile, Tool, useSize } from "./elements";
import { useCamera } from "./camera";
import { connector, layout, neighbour } from "./geometry";
import type { Run } from "./run";

const edges = [
  [0, 1, "", "1 条"], [1, 2, "有简报", "2 条有简报"], [1, 6, "无简报", "1 条缺失"],
  [2, 3, "", "2 条"], [3, 4, "通过", "2 条通过"], [3, 5, "未通过", "2 条未通过"],
] as const;

function Wires({ points, vertical, run, skeleton }: {
  points: number[][]; vertical: boolean; run: Run; skeleton: boolean;
}) {
  const ports = new Map<string, ReactNode>();
  const wires = edges.map(([from, to, caption, result]) => {
    if (!points[to]) return null;
    const { d, x, y, inlet, outlet } = connector(points, from, to, vertical, !run.count);
    const status = run.status(to);
    const entering = run.entering && run.current === to;
    const active = !skeleton && (entering || (status !== "skipped" && status !== "idle"));
    const label = active ? result : caption;

    // Branches share one outlet in landscape, but use distinct ports in portrait.
    const key = `out-${outlet.left}-${outlet.top}`;
    ports.set(key, <span key={key} className="wf-port" style={outlet} aria-hidden />);
    ports.set(`in-${to}`, <span key={to} className="wf-port" style={inlet} aria-hidden
      data-group={steps[from].group} data-pulse={!skeleton && status === "running" || undefined} />);

    return <g key={to} data-active={active || undefined}>
      <path d={d} className={status === "skipped" ? "wf-edge" : "wf-edge cw-trace"}
        pathLength={status === "skipped" ? undefined : 1} strokeDasharray={status === "skipped" ? "3 4" : undefined} />
      {active && <path d={d} className="wf-trace" pathLength="1" />}
      {!skeleton && label && <text x={x} y={y} textAnchor="middle" dominantBaseline="central" key={label}>{label}</text>}
    </g>;
  });
  return <>
    <svg className="cw-wires" width="1" height="1" aria-hidden>{wires}</svg>
    {Array.from(ports.values())}
  </>;
}

function Card({ step, status }: { step: Step; status: Status }) {
  const running = status === "running", warning = status === "warning";
  return <>
    <Tile id={step.id} />
    <span className="cw-name"><b title={step.name}>{step.name}</b><small title={step.source}>{step.source}</small></span>
    {(running || warning || status === "done") && <span key={status} className="cw-tag cw-state" data-tone={running ? "blue" : warning ? "orange" : "green"}>
      {running ? <i className="cw-spin" /> : <Icon name={warning ? "alert" : "tick"} size={11} stroke={2.4} />}
    </span>}
    <span className="cw-task" title={step.task}>{step.task}</span>
    <span className="cw-meta" key={`meta-${status}`}>{running ? "运行中…" : status === "idle" ? "尚未运行" : status === "skipped" ? "已跳过 · 此分支没有数据"
      : <>{warning ? "2 条未通过" : <strong>{step.count} 条</strong>} · {step.ms}</>}</span>
  </>;
}

function Skeleton() {
  return <>
    <Skel width={22} height={22} />
    <span className="cw-name"><Skel width={100} height={8} /><Skel width={60} height={6} /></span>
    <Skel className="cw-task" width={150} height={7} /><Skel className="cw-meta" width={70} height={7} />
  </>;
}

type CanvasProps = { run: Run; loading: boolean; onPublish?: () => void };
export function Canvas({ run, loading, onPublish }: CanvasProps) {
  const stage = useRef<HTMLDivElement>(null);
  const size = useSize(stage);
  const vertical = size.width > 0 && size.width < 560 && (!!run.count || loading);
  const graph = layout(vertical, loading ? 7 : run.count);
  const { points, node } = graph;
  const skeleton = loading || !run.count;
  const [published, setPublished] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const target = loading ? 4 : run.current;
  const { world, dots, events, dragging, following, changeZoom, reveal, fit, toggleFollow } =
    useCamera(stage, size, graph, vertical, target);
  const nodes = useRef<(HTMLButtonElement | null)[]>([]);

  return <div className="cw-stage" ref={stage} data-dragging={dragging || undefined}
    data-ready={size.width > 0 || undefined} {...events}>
    {!loading && <header className="cw-bar">
      <span className="cw-path"><Icon name="workflow" size={14} /><span>个人</span><em>/</em><b>{run.count ? title : "新工作流"}</b></span>
      {run.waiting && <span className="cw-tag" data-tone="orange"><Icon name="alert" size={12} />待确认</span>}
      <button type="button" className={published ? "cw-publish cw-published" : "cw-publish"} disabled={!run.count || published}
        onClick={() => { setPublished(true); onPublish?.(); }}>
        {published && <Icon name="tick" size={13} />}{published ? "已发布" : "发布"}
      </button>
    </header>}
    <div className="cw-world" ref={world}>
      <div className="cw-dots" ref={dots} aria-hidden />
      <Wires {...{ points, vertical, run, skeleton }} />
      {points.map(([left, top], index) => {
        const step = steps[index], status = run.status(index);
        const label = { idle: "尚未运行", running: "运行中", done: "已完成", skipped: "已跳过", warning: "检查未通过" }[status];
        return <div key={index}>
          {(run.count || loading) && steps[index - 1]?.group !== step.group ?
            <span className="cw-group" style={{ left, top: top - 26 }}>{loading ? <Skel width={56} height={8} /> :
              <span className="cw-tag" data-tone={step.group}>{groups[step.group]}</span>}</span> : null}
          {skeleton ? <div className="cw-node cw-placeholder" style={{ left, top, ...node }}><Skeleton /></div> :
            <button type="button" className="cw-node" data-status={status} data-group={step.group} aria-pressed={run.selected === index}
              aria-label={`${step.name}，${label}${status === "done" || status === "warning" ? "，" + step.ms : ""}`}
              style={{ left, top, ...node }} tabIndex={index === (focus ?? target) ? 0 : -1} ref={el => { nodes.current[index] = el; }}
              onFocus={event => {
                setFocus(index);
                if (event.target.matches(":focus-visible")) reveal(index);
              }} onClick={() => run.select(index)}
              onKeyDown={event => {
                if (!["Home", "End", "ArrowUp", "ArrowDown", "ArrowRight", "ArrowLeft"].includes(event.key)) return;
                event.preventDefault();
                nodes.current[neighbour(points, index, event.key)]?.focus({ preventScroll: true });
              }}>
              {status === "running" && <RunningOutline {...node} radius={8} horizontal={!vertical} />}
              <Card step={step} status={status} />
            </button>}
        </div>;
      })}
    </div>
    <div className="cw-tools">
      <Tool icon="minus" label="缩小" onClick={() => changeZoom(-1)} />
      <Tool icon="plus" label="放大" onClick={() => changeZoom(1)} />
      <Tool icon="fit" label="适应画布" onClick={fit} />
      <Tool icon="follow" label="跟随运行" pressed={following} onClick={toggleFollow} />
    </div>
    <button type="button" disabled={!run.canTest} className="cw-test" onClick={run.test}>
      {run.running ? <i className="cw-spin" /> : <Icon name="run" size={13} />}{run.running ? "运行中…" : "测试工作流"}
    </button>
  </div>;
}
