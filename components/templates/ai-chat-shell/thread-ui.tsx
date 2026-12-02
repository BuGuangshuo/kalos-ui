"use client";

import { Fragment, useEffect, useId, useState } from "react";
import { Loading, Skel } from "./app-shell";
import { Icon, type IconName } from "./icons";

export type ToolRun = { id: string; label: string; icon?: IconName; status: "running" | "done" | "stopped" | "failed"; ms?: number; startedAt?: number };

const PIXELS = [true, false, true, false, true, false, true, false, true];
const PIXEL_DELAYS = [0, 90, 180, 90, 180, 270, 180, 270, 360];
const time = new Intl.DateTimeFormat("zh-CN", { hour: "numeric", minute: "2-digit" });
const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} 秒`;

export function AgentMark({ name = "助手", at, busy }: { name?: string; at: number; busy?: boolean }) {
  return (
    <span className="ac-th-who">
      <span className="ac-th-avatar" data-busy={busy || undefined} aria-hidden="true">
        {PIXELS.map((on, index) => (
          <i key={index} data-on={on || undefined} style={{ animationDelay: `${PIXEL_DELAYS[index]}ms` }} />
        ))}
      </span>
      {name}
      <time className="ac-th-who__time ac-th-num" dateTime={new Date(at).toISOString()} suppressHydrationWarning>
        {time.format(at)}
      </time>
    </span>
  );
}

function Spinner({ size = 14 }: { size?: number }) {
  return (
    <svg className="ac-spin" viewBox="0 0 16 16" width={size} height={size} aria-hidden="true">
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.8" />
      <path d="M8 2a6 6 0 0 1 6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** A run of tools: one line that opens into the list, a shimmer while they run. */
export function ToolGroup({ tools, now }: { tools: ToolRun[]; now: number }) {
  const running = tools.filter((tool) => tool.status === "running").length;
  const failed = tools.filter((tool) => tool.status === "failed").length;
  const stopped = tools.some((tool) => tool.status === "stopped");
  const finished = running === 0;
  const [picked, setPicked] = useState<boolean | null>(null);
  // Opens while the tools run and stays open a moment after they finish.
  const [settling, setSettling] = useState(false);
  const [wasRunning, setWasRunning] = useState(!finished);
  if (!finished && !wasRunning) setWasRunning(true);
  if (finished && wasRunning) {
    setWasRunning(false);
    setSettling(true);
  }
  useEffect(() => {
    if (!settling) return;
    const timer = window.setTimeout(() => setSettling(false), 650);
    return () => window.clearTimeout(timer);
  }, [settling]);
  const open = picked ?? (!finished || settling || failed > 0);
  const longest = Math.max(0, ...tools.map((tool) => tool.ms ?? 0));
  const title = finished
    ? stopped
      ? `已停止 · 已运行 ${tools.filter((tool) => tool.status === "done").length}/${tools.length} 个`
      : `已运行 ${tools.length} 个工具${failed ? ` · ${failed} 个失败` : ` · ${seconds(longest)}`}`
    : tools.length === 1
      ? "正在运行工具"
      : `正在并行运行 ${tools.length} 个工具`;
  const id = `ac-th-tools-${useId().replace(/:/g, "")}`;
  return (
    <div className="ac-th-tools" data-open={open} data-state={finished ? (failed ? "failed" : "done") : "running"}>
      <button type="button" className="ac-th-tools__head" aria-expanded={open} aria-controls={id} onClick={() => setPicked(!open)}>
        <span className="ac-th-tools__glyph" aria-hidden="true">
          {finished ? failed ? <Icon name="alert" size={14} /> : <Icon name="wrench" size={14} /> : <Spinner />}
        </span>
        <span key={finished ? "done" : "run"} className="ac-th-tools__title" data-shimmer={!finished || undefined} data-text={title}>
          {title}
        </span>
        <span className="ac-th-tools__chev" aria-hidden="true"><Icon name="chevronRight" size={12} /></span>
      </button>
      <div className="ac-th-tools__wrap" id={id} inert={!open}>
        <ul className="ac-th-tools__list">
          {tools.map((tool) => (
            <li key={tool.id} className="ac-th-tool" data-status={tool.status}>
              <span className="ac-th-tool__mark" aria-hidden="true">
                {tool.status === "running" ? (
                  <Spinner size={12} />
                ) : tool.status === "failed" ? (
                  <Icon name="alert" size={12} />
                ) : tool.status === "stopped" ? (
                  <span className="ac-th-tool__stop" />
                ) : tool.icon ? (
                  <Icon name={tool.icon} size={13} />
                ) : null}
              </span>
              <span className="ac-th-tool__label" dir="auto" title={tool.label}>{tool.label}</span>
              <span className="ac-th-tool__time ac-th-num">
                {tool.status === "running" ? seconds(Math.max(0, now - (tool.startedAt ?? now))) : tool.ms === undefined ? "" : seconds(tool.ms)}
              </span>
              <span className="ac-th-sr">{tool.status === "running" ? "，运行中" : tool.status === "failed" ? "，失败" : tool.status === "stopped" ? "，已停止" : "，已完成"}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ThreadSkeleton() {
  const line = (width: number | string, height = 10, lineHeight?: number) => (
    <span className="ac-th-skel-line" style={lineHeight ? { height: lineHeight } : undefined}><Skel width={width} height={height} /></span>
  );
  const who = (
    <span className="ac-th-who">
      <Skel width={16} height={16} radius={4} />
      <Skel width={84} height={10} />
      <Skel width={36} height={8} />
    </span>
  );
  const tools = (
    <div className="ac-th-tools" data-skel="">
      <span className="ac-th-tools__head">
        <span className="ac-th-tools__glyph"><Skel width={14} height={14} radius="50%" /></span>
        <Skel width={112} height={10} />
      </span>
    </div>
  );
  const text = (widths: string[]) => (
    <div className="ac-th-text" data-skel="">
      <p>{widths.map((width, index) => <Fragment key={index}>{line(width)}</Fragment>)}</p>
    </div>
  );
  const task = (title: number, status: number) => (
    <div className="ac-th-card ac-th-task" data-skel="">
      <Skel className="ac-th-ring" width={14} height={14} radius="50%" />
      <span className="ac-th-task__main">
        {line(title, 10, 20)}
        {line(status, 8, 16)}
      </span>
      <Skel className="ac-th-task__steps" width={22} height={8} />
      <span className="ac-th-skel-open"><Skel width={30} height={10} /></span>
    </div>
  );
  const user = (width: number) => (
    <div className="ac-th-user" data-skel="">
      <p className="ac-th-user__bubble">{line(width)}</p>
    </div>
  );
  return (
    <Loading label="正在加载对话" className="ac-th-skel">
      {user(248)}
      <div className="ac-th-agent" data-skel="">
        {who}
        {tools}
        {text(["100%", "94%", "52%"])}
        {task(168, 120)}
        {task(136, 152)}
      </div>
      {user(176)}
      <div className="ac-th-agent" data-skel="">
        {who}
        {tools}
        {text(["100%", "68%"])}
      </div>
    </Loading>
  );
}
