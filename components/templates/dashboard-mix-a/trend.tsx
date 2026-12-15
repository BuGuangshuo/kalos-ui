"use client";

import { useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { compact, type UsageModel } from "./data";

function domain(models: UsageModel[]) {
  const values = models.flatMap(m => m.daily);
  const low = Math.min(...values);
  const high = Math.max(1, ...values);
  const unit = 10 ** Math.floor(Math.log10(high));
  // Keep detail when a single line occupies just the top of the plot.
  const steps = [0.5, 0.8, 1, 1.5, 2, 2.5, 3, 4, 5, 6].map(n => n * unit);
  if (low > high * .64) {
    for (const step of steps) {
      const floor = Math.floor(low / step) * step;
      if (floor && floor + 2 * step >= high * 1.12 && floor <= low * .9) return [floor + 2 * step, floor + step, floor];
    }
  }
  const ceiling = 2 * (steps.find(step => step * 2 >= high * 1.16) ?? unit * 6);
  return [ceiling, ceiling / 2, 0];
}

function dateLabel(endDate: string, offset: number) {
  if (offset === 0) return "今天";
  const date = new Date(endDate);
  date.setUTCDate(date.getUTCDate() - offset);
  return `${date.getUTCMonth() + 1}月${date.getUTCDate()}日`;
}

const position = (i: number, length: number) => 100 * i / Math.max(1, length - 1);
const y = (value: number, ticks: number[]) => 100 * (ticks[0] - value) / (ticks[0] - ticks[2]);

function Lines({ models, ticks, highlight }: { models: UsageModel[]; ticks: number[]; highlight: string | null }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const svg = useRef<SVGSVGElement>(null);
  const last = useRef<number[][]>([]);
  // Preserve the current geometry when a second filter change interrupts a transition.
  useLayoutEffect(() => {
    const paths = svg.current!.querySelectorAll("path");
    const start = last.current;
    const end = models.map(m => m.daily.map(value => y(value, ticks)));
    const began = performance.now();
    let frame = 0;
    function draw(now: number) {
      const remaining = start.length ? Math.max(0, 1 - (now - began) / 600) ** 3 : 0;
      last.current = end.map((line, i) => {
        const previous = start[i];
        const points = line.map((value, j) => {
          if (!previous || !remaining) return value;
          const from = previous[Math.round(position(j, line.length) * (previous.length - 1) / 100)];
          return value + (from - value) * remaining;
        });
        const d = points.map((v, j) => `${j ? "L" : "M"}${position(j, points.length).toFixed(2)},${v.toFixed(2)}`).join("");
        paths[i].setAttribute("d", d + "L100,100L0,100Z");
        paths[i + end.length].setAttribute("d", d);
        return points;
      });
      if (remaining) frame = requestAnimationFrame(draw);
    }
    draw(began);
    return () => cancelAnimationFrame(frame);
  }, [models, ticks]);

  return <svg ref={svg} viewBox="0 0 100 100" preserveAspectRatio="none" className="d02-lines" aria-hidden="true">
    <defs>{models.map((m, i) => (
      <linearGradient key={m.id} id={`usage-${id}-${i}`} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor={m.color} stopOpacity=".12" />
        <stop offset=".55" stopColor={m.color} stopOpacity="0" />
      </linearGradient>
    ))}</defs>
    {models.map((m, i) => <path key={"area-" + m.id} fill={`url(#usage-${id}-${i})`} opacity={highlight && highlight !== m.id ? .25 : 1} />)}
    {models.map(m => <path key={m.id} stroke={m.color} fill="none" strokeWidth={1.5} strokeLinejoin="round"
      vectorEffect="non-scaling-stroke" opacity={highlight && highlight !== m.id ? .25 : 1} />)}
  </svg>;
}

export function Trend({ models, highlight, endDate }: { models: UsageModel[]; highlight: string | null; endDate: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const ticks = useMemo(() => domain(models), [models]);
  const count = models[0].daily.length;
  const active = Math.min(count - 1, index ?? 0);
  const x = position(active, count);
  const label = (i: number) => dateLabel(endDate, count - i - 1);
  const sorted = [...models].sort((a, b) => b.daily[active] - a.daily[active]);

  function step(event: KeyboardEvent) {
    const positions: Record<string, number> = { ArrowLeft: index === null ? count - 1 : active - 1, ArrowRight: index === null ? 0 : active + 1, Home: 0, End: count - 1 };
    if (event.key === "Escape") return setIndex(null);
    if (!(event.key in positions)) return;
    event.preventDefault();
    setIndex(Math.max(0, Math.min(count - 1, positions[event.key])));
  }

  return <div className="d02-chart">
    <div className="d02-axis">{ticks.map(tick => <span key={tick}>{compact(tick)}</span>)}</div>
    <div className="d02-plot" role="slider" tabIndex={0} aria-label="每日模型 Token 用量"
      aria-valuemin={1} aria-valuemax={count} aria-valuenow={active + 1}
      aria-valuetext={[label(active), ...sorted.map(m => m.name + " " + compact(m.daily[active]))].join("，")}
      onPointerMove={event => {
        const rect = event.currentTarget.getBoundingClientRect();
        setIndex(Math.max(0, Math.min(count - 1, Math.round((event.clientX - rect.left) / rect.width * (count - 1)))));
      }}
      onPointerLeave={() => setIndex(null)} onBlur={() => setIndex(null)}
      onKeyDown={step}>
      {ticks.map((tick, i) => <span key={tick} className="d02-grid" style={{ top: i * 50 + "%" }} />)}
      <Lines models={models} ticks={ticks} highlight={highlight} />
      <div className="d02-cursor" data-visible={index !== null || undefined} aria-hidden>
        <i className="d02-guide" style={{ left: x + "%" }} />
        {models.map(m => <i key={m.id} className="d02-dot" style={{ left: x + "%", top: y(m.daily[active], ticks) + "%", background: m.color }} />)}
        <div className="d02-tooltip" style={{ left: x + "%" }} data-left={x > 50 || undefined}>
          <p>{label(active)}</p>
          {sorted.map(m => <div key={m.id}><i style={{ background: m.color }} />{m.name}<span>{compact(m.daily[active])}</span></div>)}
        </div>
      </div>
    </div>
    <div className="d02-dates"><span>{label(0)}</span><span>{label(Math.floor(count / 2))}</span><span>今天</span></div>
  </div>;
}
