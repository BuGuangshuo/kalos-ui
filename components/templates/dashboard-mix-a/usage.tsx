"use client";

import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Skel } from "../ai-chat-shell/app-shell";
import { ClaudeLogo, DeepSeekLogo, GeminiMark, OpenAILogo } from "../ai-chat-shell/brand";
import { Icon } from "../ai-chat-shell/icons";
import { compact, money, type UsageModel } from "./data";
import { Trend } from "./trend";

const logos = { Anthropic: ClaudeLogo, OpenAI: OpenAILogo, Google: GeminiMark, DeepSeek: DeepSeekLogo };

function Model({ model, maker = false }: { model: UsageModel; maker?: boolean }) {
  const Logo = logos[model.maker as keyof typeof logos];
  return <span className="d02-model">
    {Logo ? <Logo /> : <Icon name="agentBrain" />}
    <b>{model.name}</b>
    {maker && <small>{model.maker}</small>}
  </span>;
}

function Delta({ value, percent = false }: { value: number; percent?: boolean }) {
  const magnitude = Math.abs(value);
  return <em data-negative={value < 0 || undefined} data-zero={value === 0 || undefined}>
    {value < 0 ? "−" : value > 0 ? "+" : ""}{percent ? Number(magnitude.toFixed(1)) + "%" : compact(magnitude)}
  </em>;
}

function Meter({ model, metric, max }: { model: UsageModel; metric: "runs" | "tokens"; max: number }) {
  return <span className="d02-metric">
    <span>{compact(model[metric])} <Delta value={model.change[metric]} /></span>
    <span className="d02-track"><i style={{ "--share": 100 * model[metric] / max + "%", background: model.color } as CSSProperties} /></span>
  </span>;
}

function Empty({ hidden = false }: { hidden?: boolean }) {
  return <div className="d02-empty" role="status">
    <span><Icon name="analytics" size={18} /></span>
    <b>{hidden ? "已隐藏所有模型" : "暂无运行记录"}</b>
    <p>{hidden ? "点击上方图例，重新显示模型曲线。" : "智能体运行后，这里会按天显示每个模型的 Token 用量。"}</p>
  </div>;
}

function TableSkeleton() {
  return [120, 96, 84, 110, 72].map(width => <div key={width} className="d02-row" aria-hidden>
    <span className="d02-model"><Skel width={16} height={16} radius={4} /><Skel width={width} height={9} /></span>
    {[110, 110, 44, 40, 70].map((w, i) => <Skel key={i} width={w} height={9} />)}
  </div>);
}

type UsageProps = {
  models: UsageModel[];
  loading: boolean;
  sample: boolean;
  endDate: string;
};

export function Usage({ models, loading, endDate, sample }: UsageProps) {
  const table = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState<string[]>([]);
  const [highlight, setHighlight] = useState<string | null>(null);
  const visible = useMemo(() => models.filter(m => !hidden.includes(m.id)), [models, hidden]);
  const runs = models.reduce((sum, m) => sum + m.runs, 0);
  const previous = models.reduce((sum, m) => sum + m.runs - m.change.runs, 0);
  const success = models.reduce((sum, m) => sum + m.success * m.runs, 0) / (runs || 1);
  const total = (rows: UsageModel[]) => rows.reduce((sum, m) => sum + m.tokens, 0);
  const change = (rows: UsageModel[]) => rows.reduce((sum, m) => sum + m.change.tokens, 0);
  const top = models.reduce((best, m) => best.runs >= m.runs ? best : m, models[0]);
  const maxTokens = Math.max(1, ...models.map(m => m.tokens));
  const cards = [
    { title: "智能体运行次数", icon: "repeat", value: compact(runs), delta: sample ? 8 : previous ? 100 * (runs - previous) / previous : 0 },
    { title: "成功率", icon: "successCircle", value: success.toFixed(1) + "%", delta: sample ? 1.3 : undefined },
    { title: "Token 用量", icon: "coins", value: compact(total(models)), delta: change(models) },
    { title: "最常用模型", icon: "agentBrain", value: top && <Model model={top} /> },
  ] as const;
  const focus = (id: string) => ({
    onPointerEnter: () => setHighlight(id), onPointerLeave: () => setHighlight(null),
    onFocus: () => setHighlight(id), onBlur: () => setHighlight(null),
  });
  function showAll() {
    setHidden([]);
    table.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function walk(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const row = event.currentTarget;
    const next = event.key === "ArrowDown" ? row.nextElementSibling : row.previousElementSibling;
    if (next instanceof HTMLButtonElement) next.focus();
  }
  return <>
    <section className="d02-stats" aria-label="本期概览" aria-busy={loading}>
      {cards.map((card, i) => <div key={card.title} className="d02-stat">
        <span>{card.title}<Icon name={card.icon} size={14} /></span>
        <div className="d02-value">
          {loading ? <Skel width={96} /> : !models.length ? <strong>–</strong> : <>
            <strong>{card.value}</strong>
            {"delta" in card && card.delta !== undefined && <Delta value={card.delta} percent={i < 2} />}
          </>}
        </div>
      </div>)}
    </section>
    <section className="d02-card" aria-label="各模型 Token 用量" aria-busy={loading}>
      <header>
        <div>
          <h2>各模型 Token 用量</h2>
          {loading || models.length > 0 ? <div className="d02-value" aria-live="polite">
            {loading ? <Skel width={120} height={16} /> : <>
              <strong>{total(visible).toLocaleString("en-US")}</strong><Delta value={change(visible)} />
            </>}
          </div> : null}
        </div>
        <button type="button" className="d02-btn" onClick={showAll} disabled={!models.length}>查看全部<Icon name="arrowUpRight" size={14} /></button>
      </header>
      {loading ? <div className="d02-placeholder" role="status" aria-label="正在加载模型用量"><Skel height={260} radius={8} /></div>
        : !models.length ? <Empty /> : <>
          <div className="d02-legend" role="group" aria-label="显示模型">
            {models.map(m => <button type="button" key={m.id} aria-pressed={!hidden.includes(m.id)} {...focus(m.id)}
              onClick={() => setHidden(ids => ids.includes(m.id) ? ids.filter(id => id !== m.id) : [...ids, m.id])}>
              <i style={{ color: m.color }} />{m.name}
            </button>)}
          </div>
          {visible.length ? <Trend models={visible} endDate={endDate} highlight={highlight} />
            : <Empty hidden />}
        </>}
      {(loading || models.length > 0) && <div ref={table} className="d02-table" role="group" aria-label="模型用量明细">
        <div className="d02-row d02-head" aria-hidden>
          {["模型", "运行次数", "Token 用量", "费用", "成功率", "最近使用"].map(label => <span key={label}>{label}</span>)}
        </div>
        {loading ? <TableSkeleton /> : models.map(m => {
          const solo = visible.length === 1 && visible[0].id === m.id;
          return <button key={m.id} type="button" className="d02-row" {...focus(m.id)}
            aria-label={`${m.name}，${m.maker}，运行 ${m.runs} 次，${compact(m.tokens)} Token，费用 ${money(m.cost)}，成功率 ${m.success}%，最近使用 ${m.lastUsed}`}
            aria-pressed={solo} data-hidden={hidden.includes(m.id) || undefined} onKeyDown={walk}
            onClick={() => setHidden(solo ? [] : models.filter(row => row.id !== m.id).map(row => row.id))}>
            <Model model={m} maker />
            <Meter model={m} metric="runs" max={top.runs || 1} />
            <Meter model={m} metric="tokens" max={maxTokens} />
            <span>{money(m.cost)}</span><span>{m.success}%</span><span>{m.lastUsed}</span>
          </button>;
        })}
      </div>}
    </section>
  </>;
}
