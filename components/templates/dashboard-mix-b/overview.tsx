import { useId, useState } from "react";
import { Skel } from "../ai-chat-shell/app-shell";
import { cases, latest, model, signed, summarize, versions } from "./data";

export function Metrics({ version, completed, loading }: { version: number; completed: number; loading: boolean }) {
  const { rate, average } = summarize(completed);
  const selected = versions[version];
  const stats = [
    { title: "通过率", value: version === latest ? rate : selected.rate + "%", delta: signed(selected.delta), gain: selected.delta > 0, base: version },
    { title: "平均得分", value: average, unit: "/5", delta: "+0.3", gain: true },
    { title: "延迟 p50", value: "1.2", unit: "s", delta: "−0.2s", gain: true },
    { title: "每千次运行成本", value: "$1.84", delta: "+$0.06", gain: false },
  ];
  return <div className="mb-stats">
    {stats.map(({ title, value, delta, gain, base, unit }, index) =>
      <section key={title} className="mb-card mb-stat" style={{ animationDelay: index * 35 + "ms" }}>
        <h2>{title}</h2>
        {loading ? <><Skel width={54} height={16} /><Skel width={64} height={10} /></> : <>
          <strong>{value}{unit && <small>{unit}</small>}</strong>
          <span data-gain={gain}>{delta} <small>较 v{base ?? latest}</small></span>
        </>}
      </section>
    )}
  </div>;
}

const points = versions.map(({ rate }, i) => `${i * 100 / latest},${100 - rate}`).join(" ");

function TrendSkeleton() {
  const gradient = useId();
  return <div className="mb-plot mb-line-loading" aria-hidden="true">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id={gradient} x1="-100%" x2="0%">
          <stop stopColor="var(--ac-skel-fill)" />
          <stop offset=".5" stopColor="var(--ac-line-strong)" />
          <stop offset="1" stopColor="var(--ac-skel-fill)" />
          <animateTransform attributeName="gradientTransform" type="translate" values="0 0;2 0;2 0" keyTimes="0;.6;1" dur="1.6s" repeatCount="indefinite" />
        </linearGradient>
      </defs>
      <polyline points={points} fill="none" stroke={`url(#${gradient})`} strokeWidth="7"
        strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  </div>;
}

export function Trend({ version, loading }: { version: number; loading: boolean }) {
  const [hover, setHover] = useState<number | null>(null);
  const selected = versions[version];
  const index = hover ?? version;
  const point = versions[index];
  const left = index * 100 / latest + "%";
  const visible = hover !== null || version !== latest;
  return <section className="mb-card mb-chart">
    <div className="mb-chart-body">
      <h2>各版本通过率</h2>
      <div className="mb-value">
        {loading ? <Skel width={52} height={14} /> : <>
          {selected.rate}%
          <span data-gain={selected.delta > 0}>{signed(selected.delta)}%</span>
        </>}
      </div>
      <div className="mb-graph">
        <div className="mb-y">{[100, 50, 0].map(n => <span key={n}>{loading ? <Skel width={22} height={6} /> : n + "%"}</span>)}</div>
        {loading ? <TrendSkeleton /> :
          <div className="mb-plot" role="slider" tabIndex={0} aria-label="查看各版本通过率"
            aria-valuemin={1} aria-valuemax={versions.length} aria-valuenow={index + 1} aria-valuetext={`${point.label}，${point.date}，通过率 ${point.rate}%`}
            onPointerMove={event => {
              const rect = event.currentTarget.getBoundingClientRect();
              const ratio = (event.clientX - rect.left) / rect.width;
              setHover(Math.round(Math.max(0, Math.min(1, ratio)) * latest));
            }}
            onPointerLeave={() => setHover(null)} onBlur={() => setHover(null)}
            onFocus={() => setHover(index)}
            onKeyDown={event => {
              const steps: Record<string, number> = { ArrowLeft: index - 1, ArrowRight: index + 1, ArrowDown: index - 1, ArrowUp: index + 1, Home: 0, End: latest };
              if (event.key === "Escape") setHover(null);
              if (steps[event.key] === undefined) return;
              event.preventDefault();
              setHover(Math.max(0, Math.min(latest, steps[event.key])));
            }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <polyline points={points} stroke="var(--mixb-line)" strokeWidth="1.5" strokeLinejoin="round" fill="none" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="mb-marker" data-visible={visible} aria-hidden="true">
              <i style={{ left }} /><b style={{ left, top: 100 - point.rate + "%" }} />
              <div className="mb-tip" style={{ left: `clamp(0px, calc(${left} + ${index > latest / 2 ? -174 : 14}px), 100% - 160px)` }}>
                {point.label} · {point.date}
                <div><span />通过率<em>{point.rate}%</em></div>
              </div>
            </div>
          </div>}
        <div className="mb-x">{[0, 6, latest].map(i => <span key={i} style={{ left: i * 100 / latest + "%" }}>
          {loading ? <Skel width={18} height={6} /> : versions[i].label}
        </span>)}</div>
      </div>
    </div>
    <footer>{loading ? <Skel width={220} height={8} /> : `最近 ${versions.length} 个版本 · ${cases.length} 条测试用例 · ${model}`}</footer>
  </section>;
}
