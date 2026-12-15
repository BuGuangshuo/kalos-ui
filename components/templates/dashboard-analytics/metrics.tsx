"use client";

import { useEffect, useState, type KeyboardEvent, type PointerEvent } from "react";
import { chartData, type TrendKind } from "./chart-data";
import { TrendPlot } from "./trend-plot";
import "./metrics.css";

export type DashboardRange = 7 | 30 | 90;

const stats = [
  { label: "总收入", values: ["$96,412", "$414,572", "$1,243,715"], change: "12.5%", bars: [50, 70, 60, 80, 70, 90, 100] },
  { label: "活跃客户", values: ["2,847", "5,904", "10,225"], change: "8.2%", bars: [60, 60, 70, 70, 80, 80, 90] },
  { label: "转化率", values: ["3.24%", "3.28%", "3.38%"], change: "0.4%", bars: [87.5, 62.5, 75, 100, 75, 87.5, 100] },
  { label: "退款率", values: ["1.8%", "1.8%", "1.9%"], change: "0.3%", bars: [90, 80, 80, 60, 70, 50, 40], down: true },
];

function Change({ children, down = false }: { children: string; down?: boolean }) {
  return (
    <span className="d01-change">
      <svg width="7" height="7" viewBox="0 0 8 8" aria-hidden="true" style={down ? { transform: "rotate(180deg)" } : undefined}>
        <path d="M4 1.2 7.2 6.4H.8L4 1.2Z" fill="currentColor" />
      </svg>
      <span aria-hidden="true">{children}</span>
      <span className="d01-sr-only">{down ? "下降 " : "上升 "}{children}</span>
    </span>
  );
}

function Skeleton({ className = "" }: { className?: string }) {
  return <span className={`d01-skeleton ${className}`} aria-hidden="true" />;
}

function useBarCursor(count: number) {
  const [cursor, setCursor] = useState({ index: 0, visible: false });
  const select = (index: number) => setCursor({ index: Math.max(0, Math.min(count - 1, index)), visible: true });
  const dismiss = () => setCursor((current) => ({ ...current, visible: false }));
  const events = {
    onPointerMove(event: PointerEvent<HTMLDivElement>) {
      const rect = event.currentTarget.getBoundingClientRect();
      const position = (event.clientX - rect.left) / rect.width;
      select(Math.floor(position * count));
    },
    onPointerLeave(event: PointerEvent<HTMLDivElement>) {
      if (!event.currentTarget.matches(":focus-visible")) dismiss();
    },
    onFocus: () => select(0),
    onBlur: dismiss,
    onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
      switch (event.key) {
        case "ArrowRight": case "ArrowUp": select(cursor.index + 1); break;
        case "ArrowLeft": case "ArrowDown": select(cursor.index - 1); break;
        case "Home": select(0); break;
        case "End": select(count - 1); break;
        case "Escape": dismiss(); break;
        default: return;
      }
      event.preventDefault();
    },
  };
  return { ...cursor, events };
}

function MiniBars({ heights, label }: { heights: number[]; label: string }) {
  const cursor = useBarCursor(heights.length);
  return (
    <div className="d01-mini-bars" role="group" aria-label={`${label}每日趋势，使用方向键逐日查看`} tabIndex={0} {...cursor.events}>
      {heights.map((height, index) => (
        <span key={index} data-dim={cursor.visible && cursor.index !== index || undefined}
          style={{ height: `${height}%`, left: `${(index + .5) / heights.length * 100}%`, animationDelay: `${index * 18}ms` }} />
      ))}
    </div>
  );
}

const chineseCompactNumber = new Intl.NumberFormat("zh-CN", { notation: "compact", maximumFractionDigits: 2 });

function ChartValue({ value }: { value: string }) {
  const prefix = value.startsWith("$") ? "$" : "";
  const [display, setDisplay] = useState(`${prefix}0`);
  useEffect(() => {
    const multiplier = value.endsWith("万") ? 10_000 : 1;
    const target = parseFloat(value.replace("$", "").replaceAll(",", "")) * multiplier;
    let start: number | undefined;
    let frame: number;
    function tick(time: number) {
      start ??= time;
      const progress = Math.min(1, (time - start) / 700);
      const amount = Math.round(target * (1 - (1 - progress) ** 4));
      const compact = chineseCompactNumber.format(amount);
      setDisplay(progress === 1 ? value : `${prefix}${compact}`);
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [prefix, value]);
  return <><span aria-hidden="true">{display}</span><span className="d01-sr-only">{value}</span></>;
}

export function DashboardStats({ range, loading }: { range: DashboardRange; loading: boolean }) {
  const valueIndex = range === 7 ? 0 : range === 30 ? 1 : 2;
  return (
    <div className="d01-stats">
      {stats.map((stat, statIndex) => (
        <section className="d01-metric-card d01-stat" key={stat.label} style={{ animationDelay: `${statIndex * 55}ms` }}>
          <div className="d01-stat-body">
            <div className="d01-metric-text">
              <p className="d01-metric-label" title={stat.label}>{stat.label}</p>
              <p className="d01-metric-value">{loading ? <Skeleton className="d01-value-skeleton" /> : stat.values[valueIndex]}</p>
              <p className="d01-metric-meta">{loading ? <Skeleton className="d01-change-skeleton" /> : <Change down={stat.down}>{stat.change}</Change>}</p>
            </div>
            {loading ? <Skeleton className="d01-bars-skeleton" /> : <MiniBars heights={stat.bars} label={stat.label} />}
          </div>
        </section>
      ))}
    </div>
  );
}

export function DashboardChart({ range, loading, kind }: { range: DashboardRange; loading: boolean; kind: TrendKind }) {
  const label = kind === "revenue" ? "各渠道收入" : kind === "sessions" ? "访问次数趋势" : "平均订单金额";
  const total = chartData[range].totals[kind];
  const heading = (
    <div className="d01-metric-text">
      <p className="d01-metric-label">{label}</p>
      <p className="d01-metric-value">{loading ? <Skeleton className="d01-value-skeleton" /> : <ChartValue key={range} value={total} />}</p>
    </div>
  );
  return (
    <section className={`d01-metric-card d01-chart-card ${kind === "revenue" ? "d01-chart-card-tall" : ""}`}>
      <div className="d01-chart-body">
        {loading ? <>{heading}<Skeleton className="d01-chart-skeleton" /></> : (
          <TrendPlot key={range} range={range} kind={kind} label={label} heading={heading} />
        )}
      </div>
      <div className="d01-chart-footer">{loading && kind === "revenue" ? <Skeleton className="d01-footer-skeleton" /> : kind === "revenue" ? "收入最高的四个渠道" : "本周与上周对比"}</div>
    </section>
  );
}
