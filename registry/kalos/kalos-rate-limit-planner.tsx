"use client";

import {
  useMemo,
  useId,
  useRef,
  useState,
  useEffect,
  type CSSProperties,
} from "react";
import { Ellipsis, Plus, X } from "lucide-react";
import {
  plannerCss,
  plannerHref,
} from "@/components/ui/kalos-rate-limit-planner-styles";

type Day = "weekdays" | "weekend";
export type PlannedRun = {
  id: string;
  name: string;
  at: number;
  peak: number;
  rise?: number;
  halfLife?: number;
  color?: string;
  days?: Day | "daily";
};
export type KalosRateLimitPlannerProps = {
  runs?: readonly PlannedRun[];
  defaultRuns?: readonly PlannedRun[];
  onRunsChange?: (runs: PlannedRun[]) => void;
  limit: number;
  buffer?: number;
  startHour?: number;
  now?: number;
  actual?: readonly number[];
  today?: Day;
  checkpoint?: { at: number; label: string };
  selected?: string;
  onSelectedChange?: (id: string) => void;
  title?: string;
  className?: string;
};
const day = 1440;
const shoulder = 28; // Minutes used to round the transition from peak to decay.
const marks = ["000101111", "111010101", "000101111", "010111101", "101101010"];
const colors = ["blue", "purple", "teal", "pink", "green", "orange"];
const clamp = (n: number, max: number, min = 0) =>
  Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));
const clock = (n: number) => ((Math.round(n) % day) + day) % day;
const time = (n: number) =>
  [Math.floor(clock(n) / 60), clock(n) % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
const percent = (n: number) => (n / day) * 100 + "%";
const short = (n: number) =>
  n >= 1e6
    ? Math.round(n / 1e6) + "M"
    : n >= 1000
      ? Math.round(n / 1000) + "k"
      : String(Math.round(n));
function normalize(run: PlannedRun, origin: number, index: number) {
  const rise = clamp(run.rise ?? 30, day, 1),
    halfLife = clamp(run.halfLife ?? 45, day, 5);
  return {
    ...run,
    peak: clamp(run.peak, 1e12),
    rise,
    halfLife,
    start: clock(clamp(run.at, 1439) - origin),
    color: run.color || `var(--krp-${colors[index % colors.length]})`,
    duration:
      Math.ceil((rise + Math.log2(1 / 0.12) * halfLife + shoulder) / 5) * 5,
  };
}
type Run = ReturnType<typeof normalize>;
// Smooth the ramp and ease into exponential decay so the peak has no sharp corner.
function load(run: Run, minute: number, start = run.start) {
  const elapsed = minute - start;
  if (elapsed <= 0) return 0;
  const x = elapsed / run.rise;
  if (x < 1) return run.peak * x * x * (3 - 2 * x);
  const tail = elapsed - run.rise;
  return (
    run.peak * 2 ** ((shoulder - Math.hypot(tail, shoulder)) / run.halfLife)
  );
}
const minutes = Array.from({ length: day + 1 }, (_, i) => i);
function analyze(values: number[], limit: number) {
  let peak = 0;
  const spans: { from: number; to: number }[] = [];
  values.forEach((value, i) => {
    if (value > values[peak]) peak = i;
    if (value > limit) {
      if (!i || values[i - 1] <= limit) spans.push({ from: i, to: i + 1 });
      else spans[spans.length - 1].to = i + 1;
    }
  });
  return { peak, spans };
}
function nearest(run: Run, values: number[], min: number, limit: number) {
  const rest = values.map((v, i) => v - load(run, i));
  if (run.peak > limit || rest.some((v) => v > limit)) return;
  for (let d = 5; d <= day; d += 5) {
    for (const start of [run.start - d, run.start + d]) {
      if (start < min || start > day - run.rise) continue;
      if (rest.every((v, i) => v + load(run, i, start) <= limit)) return start;
    }
  }
}
// Keep started runs fixed. Place larger jobs first, reserving headroom for
// overlapping tails. If no slot fits, use the lowest peak in the window.
function spread(runs: Run[], min: number, limit: number, originalPeak: number) {
  const fixed = runs.filter((r) => r.start < min);
  const total = minutes.map((i) => fixed.reduce((v, r) => v + load(r, i), 0));
  const starts = new Map<string, number>();
  const pending = runs
    .filter((r) => r.start >= min)
    .sort((a, b) => b.peak - a.peak);
  const largest = pending[0]?.peak ?? 0;
  const target = Math.min(limit, largest * 1.03);
  let previous = Math.max(-day, ...fixed.map((r) => r.start));
  let spacing = 0;
  for (const r of pending) {
    let best = Infinity,
      at = r.start;
    const earliest =
      previous + Math.min(spacing, r.peak < largest / 2 ? 180 : day);
    for (let t = min; t <= day - r.rise; t += 15) {
      let peak = 0;
      for (let i = t; i <= day; i += 5)
        peak = Math.max(peak, total[i] + load(r, i, t));
      if (t >= earliest && peak <= target) {
        at = t;
        break;
      }
      if (peak < best) {
        best = peak;
        at = t;
      }
    }
    if (!spacing && previous >= 0) spacing = at - previous;
    previous = at;
    starts.set(r.id, at);
    total.forEach((v, i) => (total[i] = v + load(r, i, at)));
  }
  if (Math.max(...total) > originalPeak) starts.clear();
  return starts;
}

function path(values: number[], scale: number) {
  const y = Array.from({ length: 145 }, (_, i) => 131 - values[i * 10] * scale);
  let d = "M0 " + y[0];
  for (let i = 1; i < y.length; i++) {
    const x = i * 10;
    d += `C${x - 7} ${y[i - 1] + (y[i] - y[Math.max(0, i - 2)]) / 6} ${x - 3} ${y[i] - (y[i + 1] ?? y[i]) / 6 + y[i - 1] / 6} ${x} ${y[i]}`;
  }
  return d;
}

export function KalosRateLimitPlanner({
  runs,
  defaultRuns = [],
  onRunsChange,
  limit: cap,
  buffer = 0.8,
  startHour = 6,
  now,
  actual,
  today = "weekdays",
  checkpoint,
  selected,
  onSelectedChange,
  title = "速率限制",
  className = "",
}: KalosRateLimitPlannerProps) {
  const id = useId(),
    serial = useRef(0),
    root = useRef<HTMLDivElement>(null);
  const [local, setLocal] = useState<readonly PlannedRun[]>(defaultRuns),
    [picked, setPicked] = useState<string>(),
    [editing, setEditing] = useState<string>(),
    [hover, setHover] = useState<number>(),
    [drag, setDrag] = useState<{
      id: string;
      x: number;
      width: number;
      start: number;
    }>();
  const source = runs ?? local,
    origin = Math.round(clamp(startHour, 23) * 60),
    limit = clamp(cap, 1e12, 1);
  const offset = (at: number) => clock(clamp(at, 1439) - origin);
  const label = (t: number) => time(origin + t);
  const current = now === undefined ? undefined : offset(now),
    min = current ?? 0,
    check = checkpoint && offset(checkpoint.at);
  const {
    rows,
    active,
    values,
    peak,
    spans,
    over,
    ratio,
    scale,
    measured,
    factor,
    suggestion,
    selectedPath,
    totalPath,
  } = useMemo(() => {
    const rows = source
      .map((r, i) => normalize(r, origin, i))
      .filter((r) => !r.days || r.days === "daily" || r.days === today);
    const active = rows.find((r) => r.id === (selected ?? picked)) ?? rows[0];
    const values = minutes.map((i) => rows.reduce((v, r) => v + load(r, i), 0));
    const { peak, spans } = analyze(values, limit),
      over = spans[0],
      ratio = values[peak] / limit;
    const focus = minutes.map((i) => (active ? load(active, i) : 0));
    const measured =
      actual?.length && min
        ? minutes.map((i) =>
            clamp(
              actual[Math.round(Math.min(1, i / min) * (actual.length - 1))],
              1e12,
            ),
          )
        : undefined;

    const scale =
      131 /
      Math.max(
        limit * 1.3,
        values[peak] * 1.06,
        measured ? Math.max(...measured) * 1.06 : 0,
      );
    const projected = values.slice(0, min + 1).reduce((a, b) => a + b, 0);
    const factor =
      measured && projected
        ? measured.slice(0, min + 1).reduce((a, b) => a + b, 0) / projected
        : 1;
    const suggestion =
      over && active && active.start >= min
        ? nearest(active, values, min, limit)
        : undefined;
    return {
      rows,
      active,
      values,
      peak,
      spans,
      over,
      ratio,
      scale,
      measured,
      factor,
      suggestion,
      selectedPath: path(focus, scale),
      totalPath: path(values, scale),
    };
  }, [source, origin, today, selected, picked, limit, actual, min]);
  const threshold = clamp(buffer, 1);
  function commit(next: PlannedRun[]) {
    if (!runs) setLocal(next);
    onRunsChange?.(next);
  }
  function update(key: string, patch: Partial<PlannedRun>) {
    commit(source.map((r) => (r.id === key ? { ...r, ...patch } : r)));
  }
  function pick(key: string) {
    if (selected === undefined) setPicked(key);
    onSelectedChange?.(key);
  }
  function move(r: Run, t: number) {
    update(r.id, {
      at: clock(origin + clamp(t, Math.max(min, day - r.rise), min)),
    });
  }
  function remove(index: number) {
    const next = rows[index + 1] ?? rows[index - 1];
    if (active.id === rows[index].id && next) pick(next.id);
    commit(source.filter((r) => r.id !== rows[index].id));
    const buttons =
      root.current?.querySelectorAll<HTMLElement>("[role=slider]");
    (
      buttons?.[index + 1] ??
      buttons?.[index - 1] ??
      root.current?.querySelector<HTMLButtonElement>(".krp-add")
    )?.focus();
  }
  function add() {
    let key: string;
    do {
      key = id + "-" + ++serial.current;
    } while (source.some((r) => r.id === key));
    const peaks = rows.map((r) => r.peak).sort((a, b) => a - b);
    commit([
      ...source,
      {
        id: key,
        name: "新任务",
        at: clock(origin + min),
        peak: peaks[Math.floor(rows.length / 2)] || Math.round(limit * 0.4),
        rise: 40,
        halfLife: 70,
      },
    ]);
    pick(key);
    setEditing(key);
  }
  useEffect(() => {
    if (!editing) return;
    const close = (event: PointerEvent) => {
      if (
        !root.current?.contains(event.target as Node) ||
        !(event.target as Element).closest?.(".krp-editor,.krp-edit")
      )
        setEditing(undefined);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [editing]);
  const hoveredLoad =
    hover === undefined
      ? 0
      : (measured && hover <= min ? measured : values)[hover];

  const ticks = Array.from({ length: 8 }, (_, i) => i * 180);
  const peakText = "峰值 " + short(values[peak]) + " · " + label(peak);
  const verdict = over
    ? suggestion !== undefined
      ? `${active.name}使负载在 ${label(over.from)} 超限，可移至 ${label(suggestion)}。`
      : "当前任务无法单独消除超限，请尝试错峰或调整其他任务。"
    : measured
      ? `今日用量比计划${factor >= 1 ? "高" : "低"} ${Math.round(Math.abs(factor - 1) * 100)}%，按此速度，${label(peak)} 的峰值将达到限额的 ${Math.round(factor * ratio * 100)}%。`
      : check !== undefined
        ? `${checkpoint?.label} ${label(check)} 时预计用量为 ${short(values[check])} tokens / 分钟。`
        : `预计 ${label(peak)} 达到峰值，剩余 ${short(limit - values[peak])} tokens / 分钟。`;
  return (
    <div
      ref={root}
      className={"kalos-rate-limit-planner " + className}
      data-drag={drag ? "" : undefined}
    >
      <style href={plannerHref} precedence="kalos">
        {plannerCss}
      </style>
      <div className="krp-head">
        <div>
          <strong>{title}</strong>
          <div>
            {rows.length} 个任务 · {short(values.reduce((a, b) => a + b, 0))}{" "}
            tokens · {short(limit)} / 分钟
          </div>
        </div>
        <span data-tone={over ? "over" : ratio >= threshold ? "warn" : "ok"}>
          {over
            ? `超出限额 · ${label(over.from)}–${label(over.to)}`
            : `${ratio >= threshold ? "接近限额" : "限额内"} · 峰值 ${Math.round(ratio * 100)}%`}
        </span>
        <button
          type="button"
          disabled={!rows.some((r) => r.start >= min)}
          onClick={() => {
            const starts = spread(rows, min, limit, values[peak]);
            commit(
              source.map((r) =>
                starts.has(r.id)
                  ? { ...r, at: clock(origin + starts.get(r.id)!) }
                  : r,
              ),
            );
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <path d="M2 13h12M2 10c2 0 2-7 4-7s2 8 4 8 2-8 4-8" />
          </svg>
          自动错峰
        </button>
      </div>
      <div
        className="krp-plot"
        aria-hidden="true"
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setHover(
            clamp(
              Math.round((((e.clientX - rect.left) / rect.width) * day) / 5) *
                5,
              day,
            ),
          );
        }}
        onPointerLeave={() => setHover(undefined)}
      >
        {[limit, threshold * limit].map((v, i) => (
          <div key={i} className="krp-level" style={{ bottom: scale * v }}>
            <span>{short(v)}</span>
          </div>
        ))}
        {spans.map((s) => (
          <i
            key={s.from}
            className="krp-hatch"
            style={{ left: percent(s.from), width: percent(s.to - s.from) }}
          />
        ))}
        <svg
          width="100%"
          height="131"
          viewBox="0 0 1440 131"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={id + "fill"} x2="0" y2="1">
              <stop stopColor={active?.color} stopOpacity=".18" />
              <stop offset="1" stopColor={active?.color} stopOpacity="0" />
            </linearGradient>
            <clipPath id={id + "past"}>
              <rect width={min} height={131} />
            </clipPath>
            <clipPath id={id + "future"}>
              <rect x={measured ? min : 0} width={day} height={131} />
            </clipPath>
            <clipPath id={id + "over"}>
              <rect width={day} height={131 - limit * scale} />
            </clipPath>
          </defs>
          <path fill={`url(#${id}fill)`} d={selectedPath + "L1440 131H0Z"} />
          <path
            fill="none"
            stroke="var(--krp-border)"
            strokeDasharray="4 4"
            clipPath={`url(#${id}future)`}
            d={totalPath}
          />
          {measured && (
            <path
              fill="none"
              stroke="var(--krp-muted)"
              clipPath={`url(#${id}past)`}
              d={path(measured, scale)}
            />
          )}
          <path fill="none" stroke={active?.color ?? "none"} d={selectedPath} />
          <path
            fill="none"
            stroke="var(--krp-red)"
            clipPath={`url(#${id}over)`}
            d={totalPath}
          />
        </svg>
        {current !== undefined && (
          <div
            className="krp-now"
            style={{ left: percent(current) }}
            data-edge={
              current < 115 ? "start" : current > 1325 ? "end" : undefined
            }
          >
            <span>现在 {label(current)}</span>
          </div>
        )}
        {check !== undefined && (
          <div
            className="krp-check"
            style={{ left: percent(check) }}
            data-edge={check < 240 ? "start" : undefined}
          >
            <span>
              {checkpoint?.label} {label(check)}
            </span>
          </div>
        )}
        <div
          className="krp-peak"
          data-edge={peak < 140 ? "start" : peak > 1300 ? "end" : undefined}
          data-over={over ? "" : undefined}
          style={{ left: percent(peak), bottom: values[peak] * scale }}
        >
          <span>{peakText}</span>
        </div>
        {hover !== undefined && (
          <div
            className="krp-tip"
            data-edge={hover < 140 ? "start" : hover > 1300 ? "end" : undefined}
            style={{ left: percent(hover) }}
          >
            <span
              style={{
                bottom: Math.min(109, 14 + hoveredLoad * scale),
              }}
            >
              {label(hover)} · {short(hoveredLoad)} / 分钟
            </span>
          </div>
        )}
      </div>
      <div className="krp-axis" aria-hidden="true">
        {ticks.map((t) => (
          <span key={t} style={{ left: percent(t) }}>
            {label(t)}
          </span>
        ))}
      </div>
      <div className="krp-rows">
        <div className="krp-grid" aria-hidden="true">
          {ticks.slice(1).map((t) => (
            <i key={t} style={{ left: percent(t) }} />
          ))}
          {current !== undefined && (
            <i className="krp-now" style={{ left: percent(current) }} />
          )}
          {check !== undefined && (
            <i className="krp-check" style={{ left: percent(check) }} />
          )}
        </div>
        {rows.map((r, index) => {
          const locked = r.start < min,
            on = active.id === r.id,
            duration = Math.min(day - r.start, r.duration);
          const open = () => {
            pick(r.id);
            setEditing(r.id);
          };
          return (
            <div
              key={r.id}
              className="krp-row"
              data-on={on ? "" : undefined}
              data-locked={locked ? "" : undefined}
              style={{ "--ink": r.color } as CSSProperties}
              onClick={(event) => {
                if (
                  !(event.target as Element).closest(".krp-bar") ||
                  event.detail === 0 ||
                  locked
                )
                  pick(r.id);
              }}
            >
              <div className="krp-name">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                >
                  {marks[index % marks.length]
                    .split("")
                    .map(
                      (bit, k) =>
                        bit === "1" && (
                          <rect
                            key={k}
                            x={2 + (k % 3) * 4.5}
                            y={2 + Math.floor(k / 3) * 4.5}
                            width="3"
                            height="3"
                            fill="var(--ink)"
                          />
                        ),
                    )}
                </svg>
                <span>{r.name}</span>
                <small>
                  {locked
                    ? r.start + r.duration < min
                      ? "已结束"
                      : "运行中"
                    : label(r.start)}
                </small>
              </div>
              <div className="krp-track">
                <button
                  type="button"
                  role="slider"
                  aria-disabled={locked}
                  aria-label={r.name}
                  aria-valuemin={locked ? r.start : min}
                  aria-valuemax={Math.max(r.start, day - r.rise)}
                  aria-valuenow={r.start}
                  aria-valuetext={`${label(r.start)}，峰值 ${short(r.peak)} tokens / 分钟`}
                  aria-describedby={id + "summary"}
                  className="krp-bar"
                  style={{
                    left: `min(${percent(r.start)},100% - 18px)`,
                    width: percent(duration),
                  }}
                  onPointerDown={(e) => {
                    if (e.button !== 0 || locked) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    pick(r.id);
                    setDrag({
                      id: r.id,
                      start: r.start,
                      x: e.clientX,
                      width: e.currentTarget.parentElement!.clientWidth,
                    });
                  }}
                  onPointerMove={(e) => {
                    if (drag?.id === r.id) {
                      const delta =
                        Math.round(
                          ((e.clientX - drag.x) * day) / drag.width / 5,
                        ) * 5;
                      if (r.start !== drag.start + delta)
                        move(r, drag.start + delta);
                    }
                  }}
                  onLostPointerCapture={() => setDrag(undefined)}
                  onKeyDown={(e) => {
                    if (locked) return;
                    const step = e.shiftKey ? 60 : 15;
                    const keys: Record<string, number> = {
                      ArrowLeft: r.start - step,
                      ArrowRight: r.start + step,
                      PageUp: r.start + 60,
                      PageDown: r.start - 60,
                      Home: min,
                      End: day - r.rise,
                    };
                    if (Object.hasOwn(keys, e.key)) {
                      e.preventDefault();
                      pick(r.id);
                      move(r, keys[e.key]);
                    } else if (e.key === "Enter") {
                      e.preventDefault();
                      open();
                    } else if (e.key === "Delete") {
                      e.preventDefault();
                      remove(index);
                    }
                  }}
                >
                  {spans.map((s) => {
                    const from = Math.max(0, s.from - r.start),
                      to = Math.min(duration, s.to - r.start);
                    return to > from ? (
                      <i
                        className="krp-hatch"
                        key={s.from}
                        style={{
                          left: (from / duration) * 100 + "%",
                          width: ((to - from) / duration) * 100 + "%",
                        }}
                      />
                    ) : null;
                  })}
                  <span>{short(r.peak)}</span>
                </button>
              </div>
              {!locked && (
                <div className="krp-tools" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    aria-label={"移除" + r.name}
                    onClick={() => remove(index)}
                  >
                    <X size={12} />
                  </button>
                  <button
                    className="krp-edit"
                    type="button"
                    aria-label={"编辑" + r.name}
                    aria-expanded={editing === r.id}
                    onClick={() =>
                      editing === r.id ? setEditing(undefined) : open()
                    }
                  >
                    <Ellipsis size={13} />
                  </button>
                  {editing === r.id && (
                    <form
                      role="dialog"
                      aria-label="编辑任务"
                      className="krp-editor"
                      onClick={(event) => {
                        if ((event.target as Element).tagName === "LABEL")
                          event.preventDefault();
                      }}
                      onSubmit={(e) => {
                        e.preventDefault();
                        (
                          e.currentTarget.previousElementSibling as HTMLElement
                        ).focus();
                        setEditing(undefined);
                      }}
                      onKeyDown={(e) => {
                        if (
                          e.key === "Tab" &&
                          e.shiftKey &&
                          e.target === e.currentTarget.querySelector("input")
                        ) {
                          e.preventDefault();
                          (
                            e.currentTarget
                              .previousElementSibling as HTMLElement
                          ).focus();
                          setEditing(undefined);
                        }
                        if (e.key === "Escape") {
                          e.stopPropagation();
                          (
                            e.currentTarget
                              .previousElementSibling as HTMLElement
                          ).focus();
                          setEditing(undefined);
                        }
                      }}
                      onBlur={(e) => {
                        if (
                          e.relatedTarget &&
                          !e.currentTarget.contains(e.relatedTarget) &&
                          e.relatedTarget !==
                            e.currentTarget.previousElementSibling
                        )
                          setEditing(undefined);
                      }}
                    >
                      <label>
                        名称
                        <input
                          autoFocus
                          required
                          defaultValue={r.name}
                          onChange={(e) => {
                            if (e.target.value.trim())
                              update(r.id, { name: e.target.value });
                          }}
                        />
                      </label>
                      <label>
                        开始时间
                        <input
                          type="time"
                          required
                          defaultValue={label(r.start)}
                          onChange={(e) => {
                            if (e.target.value)
                              move(r, offset(e.target.valueAsNumber / 60000));
                          }}
                          onBlur={(e) => (e.target.value = label(r.start))}
                        />
                      </label>
                      {(["peak", "rise", "halfLife"] as const).map((key, i) => (
                        <label key={key}>
                          {["峰值", "爬升时间", "半衰期"][i]}
                          <input
                            type="number"
                            max={i ? day : undefined}
                            min={i === 2 ? 5 : 1}
                            required
                            defaultValue={r[key] / (i ? 1 : 1000)}
                            onChange={(e) => {
                              if (e.target.validity.valid)
                                update(r.id, {
                                  [key]:
                                    e.target.valueAsNumber * (i ? 1 : 1000),
                                });
                            }}
                          />
                          <span>{i ? "分钟" : "k / 分钟"}</span>
                        </label>
                      ))}
                      <button type="submit">完成</button>
                    </form>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <button
        type="button"
        className="krp-add"
        onClick={add}
        disabled={min > day - 40}
      >
        <Plus size={14} />
        添加任务
      </button>
      <div id={id + "summary"} className="krp-footer" aria-live="polite">
        {verdict}
        {suggestion !== undefined && (
          <button type="button" onClick={() => move(active, suggestion)}>
            移至 {label(suggestion)}
          </button>
        )}
      </div>
    </div>
  );
}
