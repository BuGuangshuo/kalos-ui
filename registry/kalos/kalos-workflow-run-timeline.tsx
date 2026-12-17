"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  runTimelineCss,
  runTimelineHref,
} from "@/components/ui/kalos-workflow-run-timeline-styles";

const names = {
  trigger: "触发",
  lookup: "查询",
  agent: "智能体",
  approval: "审批",
  action: "发送",
  wait: "等待",
  record: "CRM",
};
const statuses = {
  done: "已完成",
  running: "进行中",
  "needs-you": "待审批",
  failed: "失败",
  waiting: "已排期",
};
export type PhaseKind = keyof typeof names;
type Status = keyof typeof statuses;
type Time = number | Date;
export type WorkflowPhase = {
  id: string;
  kind: PhaseKind;
  title: string;
  start: Time;
  end?: Time;
  status?: Status;
  note?: string;
  agentPattern?: string;
};
export type WorkflowRun = {
  id: string;
  label: string;
  subject?: string;
  scheduled?: boolean;
  until?: Time;
  phases: readonly WorkflowPhase[];
};
export type KalosWorkflowRunTimelineProps = {
  runs: readonly WorkflowRun[];
  from: Time;
  to: Time;
  now?: number;
  title?: string;
  labels?: Partial<Record<PhaseKind, string>>;
  onShift?: (dir: -1 | 1) => void;
  onOpen?: (id: string) => void;
  className?: string;
};

const hour = 3600000,
  day = 24 * hour;
const pad = (n: number) => String(n).padStart(2, "0");
function clock(ms: number, seconds = false) {
  const d = new Date(ms);
  return (
    pad(d.getHours()) +
    ":" +
    pad(d.getMinutes()) +
    (seconds ? ":" + pad(d.getSeconds()) : "")
  );
}
function elapsed(ms: number) {
  const min = Math.floor(ms / 60000),
    h = Math.floor(min / 60);
  if (h >= 24)
    return Math.floor(h / 24) + "d" + (h % 24 ? " " + (h % 24) + "h" : "");
  if (h) return h + "h" + (min % 60 ? " " + (min % 60) + "m" : "");
  return min ? min + "m" : Math.floor(ms / 1000) + "s";
}
const dateLabel = new Intl.DateTimeFormat("zh-CN", {
  month: "short",
  day: "numeric",
});
const weekday = new Intl.DateTimeFormat("zh-CN", { weekday: "short" });

function prepare(run: WorkflowRun, now: number) {
  const phases = run.phases
    .filter((p) => Number.isFinite(+p.start))
    .map((p) => {
      const start = +p.start;
      const status: Status = run.scheduled
        ? "waiting"
        : (p.status ??
          (p.end != null ? "done" : start > now ? "waiting" : "running"));
      const end = Math.max(
        start,
        p.end != null && Number.isFinite(+p.end)
          ? +p.end
          : status === "waiting"
            ? start
            : now,
      );
      return { ...p, start, end, status };
    })
    .sort((a, b) => a.start - b.start);
  const latest =
    phases.filter((p) => p.status !== "waiting").at(-1) ?? phases.at(-1);
  const status = latest?.status ?? "waiting";
  const start = phases[0]?.start ?? 0;
  const end = latest?.end ?? start;
  const until = Math.max(
    end,
    phases.at(-1)?.end ?? end,
    run.until == null || !Number.isFinite(+run.until) ? end : +run.until,
  );
  return {
    ...run,
    start,
    end,
    until,
    status,
    phases,
    live: status === "running" || status === "needs-you",
  };
}
type Row = ReturnType<typeof prepare>;

function Marker({
  kind,
  status,
  agentPattern,
}: Pick<WorkflowPhase, "kind" | "status" | "agentPattern">) {
  const pattern =
    agentPattern && /^[01]{9}$/.test(agentPattern) ? agentPattern : "010101101";
  if (kind === "agent")
    return (
      <span className="kwrt-agent" aria-hidden data-live={status === "running"}>
        {Array.from({ length: 9 }, (_, i) => (
          <i
            key={i}
            data-lit={pattern[i] === "1"}
            style={{
              animationDelay: (Math.floor(i / 3) + (i % 3)) * 120 + "ms",
            }}
          />
        ))}
      </span>
    );
  return (
    <span className="kwrt-marker" aria-hidden>
      <i
        style={{
          background:
            "var(--kwrt-" +
            (status === "failed"
              ? "fail"
              : status === "waiting"
                ? "quiet"
                : kind) +
            ")",
        }}
      />
    </span>
  );
}

// The header, divider and padding occupy 60px after accounting for the last row gap.
function cardHeight(run: Row) {
  return 60 + run.phases.reduce((n, p) => n + 22 + (p.note ? 16 : 0), 0);
}

function Details({
  run,
  id,
  x,
  y,
  height,
  width,
  scrollTop,
  viewHeight,
  scrollLeft,
  viewWidth,
  seconds,
}: {
  run: Row;
  id: string;
  x: number;
  y: number;
  height: number;
  width: number;
  scrollTop: number;
  viewHeight: number;
  scrollLeft: number;
  viewWidth: number;
  seconds: boolean;
}) {
  const expected = cardHeight(run);
  const topLimit = Math.max(0, scrollTop);
  const bottomLimit = Math.min(height, topLimit + viewHeight);
  const above = y + 48 + expected > bottomLimit;
  const top = above ? Math.max(topLimit, y - 2 - expected) : y + 48;
  const left = Math.max(
    scrollLeft - 16,
    Math.min(width - 264, x - 10, scrollLeft + viewWidth - 264 - 40),
  );
  return (
    <div
      role="tooltip"
      className="kwrt-card"
      id={id}
      data-above={above}
      data-status={run.status}
      style={{ left, top, maxHeight: Math.max(100, bottomLimit - top) }}
    >
      <div className="kwrt-card-head">
        <div>
          <bdi title={run.label}>{run.label}</bdi>
          {run.subject && <bdi title={run.subject}>{run.subject}</bdi>}
        </div>
        <span className="kwrt-pill">{statuses[run.status]}</span>
      </div>
      <div className="kwrt-rows" data-scroll={expected > bottomLimit - top}>
        {run.phases.map((p) => (
          <div key={p.id} data-status={p.status} className="kwrt-detail">
            <Marker
              kind={p.kind}
              status={p.status}
              agentPattern={p.agentPattern}
            />
            <div>
              <div title={p.title}>{p.title}</div>
              {p.note && (
                <div className="kwrt-note" title={p.note}>
                  {p.note}
                </div>
              )}
            </div>
            <span>
              {p.status === "waiting"
                ? clock(p.start, seconds)
                : (p.status === "needs-you"
                    ? "已等 "
                    : p.status === "running"
                      ? "已用 "
                      : "") + elapsed(p.end - p.start)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ticksFor(from: number, span: number, width: number) {
  const minStep = (span * 72) / width;
  const choices =
    span < day
      ? [
          1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 10800,
          14400, 21600, 43200,
        ].map((s) => s * 1000)
      : [1, 2, 3, 4, 6, 12, 24].map((h) => h * hour);
  const step =
    choices.find((n) => n >= minStep) ?? Math.ceil(minStep / day) * day;
  const origin = new Date(from);
  origin.setHours(0, 0, 0, 0);
  const first = +origin + Math.ceil((from - +origin) / step) * step;
  const ticks = Array.from(
    { length: Math.max(0, Math.floor((from + span - first) / step) + 1) },
    (_, i) => first + i * step,
  );
  return { ticks, seconds: step < 60000 };
}

export function KalosWorkflowRunTimeline({
  runs,
  from,
  to,
  now,
  title,
  labels,
  onShift,
  onOpen,
  className = "",
}: KalosWorkflowRunTimelineProps) {
  const id = useId();
  const scroll = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({
    width: 756,
    height: 560,
    top: 0,
    left: 0,
    more: false,
  });
  const [hover, setHover] = useState<string>();
  const [focus, setFocus] = useState<string>();
  const [time, setTime] = useState<number>();
  const start = +from,
    span = +to - start;
  const liveView = span < day;
  const validRange = Number.isFinite(span) && span > 0;
  useEffect(() => {
    if (now !== undefined) return;
    const update = () => setTime(Date.now());
    const frame = requestAnimationFrame(update);
    const timer = setInterval(update, liveView ? 1000 : 10000);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
    };
  }, [now, liveView]);
  useEffect(() => {
    const el = scroll.current;
    if (!el) return;
    const measure = () =>
      setSize({
        width: el.clientWidth,
        height: el.clientHeight,
        top: el.scrollTop,
        left: el.scrollLeft,
        more: el.scrollHeight - el.clientHeight - el.scrollTop > 1,
      });
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    el.addEventListener("scroll", measure);
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [validRange]);
  if (!validRange) return null;
  const current = now ?? time ?? start;
  const width = Math.max(620, size.width - 56);
  const axisHeight = liveView ? 43 : 64;
  const pos = (t: number) => Math.max(0, Math.min(1, (t - start) / span));
  const percent = (t: number) => pos(t) * 100 + "%";
  const rows = runs
    .map((r) => prepare(r, current))
    .filter((r) => r.phases.length && r.start < +to && r.until >= start);
  const active =
    rows.find((r) => r.id === hover) ?? rows.find((r) => r.id === focus);
  const activeIndex = active ? rows.indexOf(active) : -1;
  const kinds = new Set(rows.flatMap((r) => r.phases.map((p) => p.kind)));
  const { ticks, seconds } = ticksFor(start, span, width);
  const chipWidth = seconds ? 64 : 44;
  const chipPosition = (t: number) =>
    seconds ? "clamp(6px, " + percent(t) + ", 100% - 6px)" : percent(t);
  const showNow = current >= start && current <= +to;
  const markers: number[] = [];
  if (active) {
    for (const t of [active.start, active.end]) {
      if (
        t < start ||
        t > +to ||
        (showNow && (Math.abs(t - current) * width) / span < chipWidth + 4) ||
        markers.some((s) => (Math.abs(t - s) * width) / span < chipWidth + 4)
      )
        continue;
      markers.push(t);
    }
  }
  // Keep scheduled runs in the bottom slots as new runs arrive.
  const slots = Math.max(5, rows.length);
  const firstScheduled = rows.findIndex((row) => row.scheduled);
  const gap =
    firstScheduled > 0 &&
    rows.slice(firstScheduled).every((row) => row.scheduled)
      ? slots - rows.length
      : 0;
  const height = rows.reduce(
    (max, row) => Math.max(max, cardHeight(row)),
    slots * 64 + 16,
  );
  const grid = (
    <>
      {ticks.map(
        (t) =>
          (liveView || new Date(t).getHours() === 0) && (
            <i className="kwrt-grid" key={t} style={{ left: percent(t) }} />
          ),
      )}
      {active && (
        <i
          className="kwrt-band"
          style={{
            left: percent(active.start),
            width: (pos(active.end) - pos(active.start)) * 100 + "%",
          }}
        />
      )}
      {showNow && <i className="kwrt-now" style={{ left: percent(current) }} />}
    </>
  );
  const dateRange = liveView
    ? clock(start, seconds) + " – " + clock(+to, seconds)
    : dateLabel.format(start) + " – " + dateLabel.format(+to - 1);
  const counts = (Object.keys(statuses) as Status[])
    .map((key) => ({ key, count: rows.filter((r) => r.status === key).length }))
    .filter((v) => v.count && v.key !== "done" && v.key !== "running");
  return (
    <div dir="ltr" className={"kalos-workflow-run-timeline " + className}>
      <style href={runTimelineHref} precedence="kalos">
        {runTimelineCss}
      </style>
      {title && (
        <div className="kwrt-tray">
          <strong>{title}</strong>
          <span>共 {rows.length} 次运行</span>
          {counts.map(({ key, count }) => (
            <span key={key}>
              {count} 条{statuses[key]}
            </span>
          ))}
        </div>
      )}
      <div className="kwrt-window" data-more={size.more}>
        <div className="kwrt-scroll" ref={scroll}>
          <div className="kwrt-chart">
            <div
              className="kwrt-axis"
              aria-hidden
              data-short={liveView}
              data-seconds={seconds}
            >
              {grid}
              {!liveView && (
                <div className="kwrt-days">
                  {ticks.map((t) => (
                    <i key={t} style={{ left: percent(t) }} />
                  ))}
                  {ticks.map(
                    (t) =>
                      new Date(t).getHours() === 0 &&
                      pos(t) * width < width - 50 && (
                        <span key={t} style={{ left: percent(t) }}>
                          {new Date(t).getDate()} 日 {weekday.format(t)}
                        </span>
                      ),
                  )}
                </div>
              )}
              <div className="kwrt-hours">
                {ticks.map((t) => (
                  <span
                    key={t}
                    className="kwrt-hour"
                    style={{
                      left: percent(t),
                      opacity: [...markers, ...(showNow ? [current] : [])].some(
                        (n) => (Math.abs(n - t) * width) / span < chipWidth - 1,
                      )
                        ? 0
                        : 1,
                    }}
                  >
                    {clock(t, seconds)}
                  </span>
                ))}
                {markers.map((t, i) => (
                  <span
                    className="kwrt-chip"
                    key={i}
                    style={{ left: chipPosition(t) }}
                  >
                    {clock(t, seconds)}
                  </span>
                ))}
                {showNow && (
                  <span
                    className="kwrt-chip kwrt-clock"
                    style={{ left: chipPosition(current) }}
                  >
                    {clock(current, seconds)}
                  </span>
                )}
              </div>
            </div>
            <div className="kwrt-body" style={{ minHeight: height }}>
              {grid}
              <ul className="kwrt-runs" aria-label={title || "工作流运行记录"}>
                {rows.map((r, index) => {
                  const length = (pos(r.until) - pos(r.start)) * width;
                  const filled = (pos(r.end) - pos(r.start)) * width;
                  const title = [r.label, r.subject]
                    .filter(Boolean)
                    .join(" · ");
                  const selected = r === active;
                  return (
                    <li
                      className="kwrt-run"
                      style={
                        index === firstScheduled && gap
                          ? { marginTop: gap * 64 }
                          : undefined
                      }
                      key={r.id}
                      data-status={r.status}
                      data-fade={!!active && !selected}
                      data-selected={selected}
                    >
                      <div
                        className="kwrt-label"
                        style={{
                          left:
                            "clamp(0px, " +
                            percent(r.start) +
                            " - 6px, 100% - 240px)",
                        }}
                      >
                        <bdi>{r.label}</bdi>
                        {r.subject && <bdi>{r.subject}</bdi>}
                        {(r.status === "needs-you" ||
                          r.status === "failed") && (
                          <span className="kwrt-flag">
                            {statuses[r.status]}
                          </span>
                        )}
                      </div>
                      <button
                        className="kwrt-track"
                        type="button"
                        style={{
                          left: "calc(" + percent(r.start) + " - 10px)",
                          width: length + 20,
                        }}
                        aria-label={
                          title +
                          " – " +
                          statuses[r.status] +
                          ", " +
                          clock(r.start, seconds) +
                          " 至 " +
                          (r.live ? "现在" : clock(r.end, seconds))
                        }
                        aria-describedby={selected ? id : undefined}
                        onMouseEnter={() => setHover(r.id)}
                        onMouseLeave={() => setHover(undefined)}
                        onFocus={() => {
                          setFocus(r.id);
                          setHover(undefined);
                        }}
                        onBlur={() => setFocus(undefined)}
                        onClick={(event) => {
                          event.currentTarget.focus({ preventScroll: true });
                          setFocus(r.id);
                          onOpen?.(r.id);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") {
                            setFocus(undefined);
                            setHover(undefined);
                          }
                        }}
                      >
                        {r.status !== "waiting" && (
                          <span
                            className="kwrt-fill"
                            data-live={r.live}
                            style={{ width: filled + (r.live ? 8 : 16) }}
                          />
                        )}
                      </button>
                      {r.phases.map((p) => {
                        if (p.end < start || p.start > +to) return null;
                        const len = (pos(p.end) - pos(p.start)) * width;
                        const live =
                          p.status === "running" || p.status === "needs-you";
                        return (
                          <span
                            key={p.id}
                            className="kwrt-phase"
                            aria-hidden
                            data-status={p.status}
                            style={{ left: percent(p.start), width: len }}
                          >
                            <i className="kwrt-line" style={{ width: len }} />
                            {p.start >= start && (
                              <i
                                className="kwrt-dot"
                                style={{
                                  background:
                                    "var(--kwrt-" +
                                    (p.status === "waiting"
                                      ? "quiet"
                                      : p.kind) +
                                    ")",
                                }}
                              />
                            )}
                            {p.end <= +to && (
                              <i className={live ? "kwrt-head" : "kwrt-end"} />
                            )}
                            {len >
                              p.title.replace(/[一-龥]/g, "xx").length * 6 +
                                12 && (
                              <span className="kwrt-name">{p.title}</span>
                            )}
                          </span>
                        );
                      })}
                    </li>
                  );
                })}
                {!rows.length && <li className="kwrt-empty">暂无运行记录</li>}
              </ul>
              {active && (
                <Details
                  key={active.id}
                  run={active}
                  id={id}
                  x={pos(active.start) * width}
                  y={
                    8 +
                    64 *
                      (activeIndex + (activeIndex >= firstScheduled ? gap : 0))
                  }
                  height={height}
                  width={width}
                  scrollTop={size.top}
                  viewHeight={size.height - axisHeight}
                  scrollLeft={size.left}
                  viewWidth={size.width}
                  seconds={seconds}
                />
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="kwrt-foot">
        <div className="kwrt-legend">
          {(Object.keys(names) as PhaseKind[])
            .filter((k) => kinds.has(k))
            .map((k) => (
              <span key={k}>
                <Marker kind={k} />
                {labels?.[k] ?? names[k]}
              </span>
            ))}
        </div>
        <div className="kwrt-range">
          {onShift && (
            <button
              type="button"
              aria-label="上一时间段"
              onClick={() => onShift(-1)}
            >
              <ChevronLeft size={14} />
            </button>
          )}
          <span>{dateRange}</span>
          {onShift && (
            <button
              type="button"
              aria-label="下一时间段"
              onClick={() => onShift(1)}
            >
              <ChevronRight size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
