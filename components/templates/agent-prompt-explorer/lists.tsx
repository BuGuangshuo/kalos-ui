import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, FileText, X } from "lucide-react";
import { Skel } from "../ai-chat-shell/app-shell";
import { compact, series, type Analysis, type Keyword } from "./data";

export function Choices({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: [string, ReactNode][];
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="pe-choices" data-index={value}>
      {items.map(([name, icon], i) => (
        <button
          type="button"
          key={name}
          role="radio"
          aria-checked={value === i}
          aria-label={name}
          data-tip={name}
          tabIndex={value === i ? 0 : -1}
          onClick={() => onChange(i)}
          onKeyDown={(e) => {
            if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
            e.preventDefault();
            const next = (i + (["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : -1) + items.length) % items.length;
            e.currentTarget.parentElement?.querySelectorAll("button")[next].focus();
            onChange(next);
          }}
        >
          {icon}
        </button>
      ))}
    </div>
  );
}
function TrendIcon({ down = false }: { down?: boolean }) {
  return (
    <svg
      aria-hidden
      width="16"
      height="16"
      viewBox="0 0 16 16"
      stroke="currentColor"
      strokeWidth="1.25"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 2v9q0 3 3 3h9" />
      <path d={down ? "M5 3q6 0 7 7m-2.7-1.4L12 10l1.6-2.6" : "M5 11q6 0 7-7m-2.7 1.4L12 4l1.6 2.6"} />
    </svg>
  );
}
function Spark({ row, wide = false }: { row: Keyword; wide?: boolean }) {
  const points = series(row),
    min = Math.min(...points),
    span = Math.max(...points) - min || 1;
  return (
    <svg
      className="pe-spark"
      aria-hidden
      width={wide ? 72 : 48}
      height={wide ? 18 : 14}
      viewBox="0 0 72 18"
      preserveAspectRatio="none"
    >
      <polyline
        fill="none"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth={1.35}
        vectorEffect="non-scaling-stroke"
        points={points.map((v, i) => [(i * 72) / (points.length - 1 || 1), 17 - (16 * (v - min)) / span].join(",")).join(" ")}
      />
    </svg>
  );
}
function Change({ n }: { n: number }) {
  const Arrow = n < 0 ? ArrowDown : ArrowUp;
  return (
    <span className="pe-delta" data-down={n < 0}>
      <Arrow size={14} strokeWidth={1.6} />
      {compact(n)}
    </span>
  );
}
export function Results({ rows, clear }: { rows: Analysis[]; clear: () => void }) {
  return (
    <section className="pe-card pe-results" aria-live="polite">
      <header>
        <h2>{rows.length === 1 ? "分析结果" : rows.length + " 条提示词"}</h2>
        <button aria-label="清除分析结果" onClick={clear}>
          <X size={15} />
        </button>
      </header>
      <div className="pe-result pe-labels">
        <span>提示词</span>
        <span>月搜索量</span>
        <span>变化</span>
        <span>近 12 个月</span>
        <span>品牌提及率</span>
      </div>
      {rows.map((row, i) => (
        <div className="pe-result" key={i}>
          <span title={row.text}>{row.text}</span>
          <span>{compact(row.volume)}</span>
          <Change n={row.change} />
          <Spark wide row={row} />
          <span className="pe-share">
            <i>
              <b style={{ width: Math.round(row.share * 100) + "%" }} />
            </i>
            {Math.round(row.share * 100)}%
          </span>
        </div>
      ))}
    </section>
  );
}
export function Keywords({
  popular,
  rising,
  falling,
  loading,
  empty,
  pick,
}: {
  popular: Keyword[];
  rising: Keyword[];
  falling: Keyword[];
  loading: boolean;
  empty: boolean;
  pick: (text: string) => void;
}) {
  const [direction, setDirection] = useState(0);
  return (
    <section className="pe-card pe-columns">
      {[popular, direction ? falling : rising].map((rows, index) => (
        <div className="pe-column" key={index}>
          <header>
            <h2>{index ? "趋势关键词" : "热门关键词"}</h2>
            {index === 1 && (
              <Choices
                label="趋势"
                value={direction}
                onChange={setDirection}
                items={[
                  ["上升", <TrendIcon key="up" />],
                  ["下降", <TrendIcon key="down" down />],
                ]}
              />
            )}
          </header>
          {loading ? (
            <div aria-busy="true" aria-label="正在加载关键词">
              {[180, 140, 200, 120, 160, 190, 145].map((w) => (
                <div className="pe-row" key={w}>
                  <Skel width={w} height={10} />
                  <Skel width={44} height={10} />
                  <Skel width={36} height={10} />
                </div>
              ))}
            </div>
          ) : empty || !rows.length ? (
            <div className="pe-empty">
              <FileText size={42} />
              <strong>暂无关键词</strong>
              <p>跟踪提示词几天后，这里会显示{index ? "搜索量变化最快" : "搜索量最高"}的关键词。</p>
            </div>
          ) : (
            rows.map((row) => (
              <button
                className="pe-row"
                key={row.text}
                aria-label={
                  row.text + "，月搜索量 " + compact(row.volume) + "，" + (row.change < 0 ? "下降" : "上升") + compact(row.change)
                }
                onClick={() => pick(row.text)}
              >
                <span title={row.text}>{row.text}</span>
                {index === 1 && <Spark row={row} />}
                <Change n={row.change} />
                <span>{compact(row.volume)}</span>
              </button>
            ))
          )}
        </div>
      ))}
    </section>
  );
}
