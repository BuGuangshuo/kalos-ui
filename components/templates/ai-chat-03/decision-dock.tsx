"use client";

import { useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState, type KeyboardEvent, type Ref } from "react";
import { Icon } from "../ai-chat-shell/icons";
import { QUESTIONS } from "./story";
import "./decision-dock.css";

type Wireframe = "illustration" | "checklist" | "sample";
type DecisionOption = { title: string; summary?: string; recommended?: boolean; wireframe?: Wireframe };

export type ThreadDecision = {
  id: string;
  task: string;
  question: string;
  options: DecisionOption[];
  facts?: { label: string; value: string }[];
};

export const THREAD_DECISIONS: readonly ThreadDecision[] = [
  {
    id: "queue",
    task: "数据接入管道",
    question: QUESTIONS.queue,
    options: [
      { title: "Kafka", summary: "持久化日志，部署异常后可重放一天内的事件", recommended: true },
      { title: "SQS", summary: "托管服务，无需运维，但不支持重放" },
      { title: "Postgres 队列", summary: "复用现有数据库，高峰时可能积压" },
      { title: "NATS JetStream", summary: "轻量且支持重放，社区规模较小" },
    ],
  },
  {
    id: "weekly",
    task: "每周简报",
    question: QUESTIONS.weekly,
    facts: [
      { label: "收件人", value: "Dana Reyes，Northwind" },
      { label: "主题", value: "第 45 周：数据接入已上线，仪表盘待评审" },
      { label: "正文", value: "接入服务已在预发布环境运行，周二的流量高峰中未丢失任何事件…" },
    ],
    options: [{ title: "批准" }, { title: "拒绝" }],
  },
];

export const LAYOUT_DECISION: ThreadDecision = {
  id: "layout",
  task: "客户端仪表盘",
  question: QUESTIONS.layout,
  options: [
    { title: "插画", wireframe: "illustration" },
    { title: "设置清单", wireframe: "checklist", recommended: true },
    { title: "示例数据", wireframe: "sample" },
  ],
};

function LayoutPreview({ layout }: { layout: Wireframe }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 80" className="at-wireframe">
      <rect width="120" height="80" rx="6" className="at-wireframe-sheet" />
      {layout === "illustration" && <>
        <rect x="48" y="16" width="24" height="20" rx="5" />
        <rect x="34" y="44" width="52" height="4" rx="2" />
        <rect x="42" y="52" width="36" height="3" rx="1.5" className="at-wireframe-soft" />
        <rect x="50" y="61" width="20" height="7" rx="3" className="at-wireframe-bold" />
      </>}
      {layout === "checklist" && <>
        <rect x="12" y="12" width="44" height="5" rx="2" />
        <rect x="12" y="22" width="96" height="3" rx="1.5" className="at-wireframe-soft" />
        <rect x="12" y="22" width="32" height="3" rx="1.5" className="at-wireframe-bold" />
        {[0, 1, 2].map((step) => <g key={step} transform={`translate(0 ${step * 14})`}>
          <circle cx="16" cy="38" r="4" className={step === 0 ? "at-wireframe-bold" : "at-wireframe-soft"} />
          <rect x="26" y="36" width={54 - step * 8} height="4" rx="2" className={step === 0 ? undefined : "at-wireframe-soft"} />
        </g>)}
      </>}
      {layout === "sample" && <>
        <rect x="34" y="12" width="52" height="12" rx="6" className="at-wireframe-bold" />
        {[22, 32, 18, 40, 28, 46].map((height, index) => <rect key={height} x={14 + index * 16} y={68 - height} width="10" height={height} rx="2" className="at-wireframe-soft" />)}
      </>}
    </svg>
  );
}

export type DecisionDockHandle = { show: (id?: string, focus?: boolean) => void };

type DockProps = {
  decisions: readonly ThreadDecision[];
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  onAnswer: (decision: ThreadDecision, text: string, keyboard: boolean) => void;
  ref?: Ref<DecisionDockHandle>;
};

type CardProps = Pick<DockProps, "onAnswer"> & {
  decision: ThreadDecision;
  index: number;
  total: number;
  active: boolean;
  onPage: (offset: number) => void;
  onLater: () => void;
};

function DecisionCard({ decision, index, total, active, onAnswer, onPage, onLater }: CardProps) {
  const titleId = useId();
  const card = useRef<HTMLDivElement>(null);
  const custom = useRef<HTMLInputElement>(null);
  const [row, setRow] = useState(() => Math.max(0, decision.options.findIndex(option => option.recommended)));
  const [text, setText] = useState("");
  const { options } = decision;
  const tiles = Boolean(options[0]?.wireframe);

  // Number keys also work from the conversation. Keep editors and open menus in control of their keys.
  useEffect(() => {
    if (!active) return;
    const handleKey = (event: globalThis.KeyboardEvent) => {
      const target = event.target;
      if (event.defaultPrevented || event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey || !(target instanceof HTMLElement)) return;
      if (!card.current || card.current.closest("[inert],[hidden]") || target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="menu"], [role="dialog"]')) return;
      const scope = card.current.closest(".ac");
      if (scope && target !== document.body && !scope.contains(target)) return;
      const option = Number(event.key) - 1;
      if (!/^[1-9]$/.test(event.key) || option > options.length) return;
      event.preventDefault();
      if (option === options.length) custom.current?.focus();
      else onAnswer(decision, options[option].title, true);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [active, decision, onAnswer, options]);

  function move(event: KeyboardEvent<HTMLDivElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onLater();
      return;
    }
    if (!(event.target instanceof Element) || !event.target.closest('[role="option"]')) return;
    let next = row;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = options.length - 1;
    else if (event.key === "ArrowDown" || (tiles && event.key === "ArrowRight")) next = Math.min(row + 1, options.length - 1);
    else if (event.key === "ArrowUp" || (tiles && event.key === "ArrowLeft")) next = Math.max(row - 1, 0);
    else return;
    event.preventDefault();
    event.stopPropagation();
    card.current?.querySelectorAll<HTMLButtonElement>('[role="option"]')[next]?.focus();
  }

  return (
    <div className="at-decision" role="group" ref={card} aria-labelledby={titleId} onKeyDown={move}>
      <div className="at-decision-head">
        <span className="at-decision-badge">待确认</span>
        <span className="at-decision-task">{decision.task}</span>
        <div className="at-decision-actions">
          {total > 1 && <div className="at-decision-pager">
            <button type="button" aria-label="上一个决策" onClick={() => onPage(-1)}><Icon name="chevronRight" size={12} className="at-decision-prev" /></button>
            <span aria-live="polite">{index + 1} / {total}</span>
            <button type="button" aria-label="下一个决策" onClick={() => onPage(1)}><Icon name="chevronRight" size={12} /></button>
          </div>}
          <button type="button" className="at-decision-link" aria-keyshortcuts="Escape" onClick={onLater}>稍后</button>
        </div>
      </div>
      <p id={titleId} className="at-decision-question">{decision.question}</p>
      {decision.facts && <dl className="at-decision-facts">
        {decision.facts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd title={value}>{value}</dd></div>)}
      </dl>}
      <div role="listbox" aria-labelledby={titleId} aria-orientation={tiles ? "horizontal" : "vertical"} className={tiles ? "at-decision-tiles" : "at-decision-list"}>
        {options.map((option, i) => (
          <button type="button" role="option" key={option.title} aria-selected={i === row} tabIndex={i === row ? 0 : -1}
            aria-keyshortcuts={String(i + 1)} className="at-decision-option"
            onFocus={() => setRow(i)} onClick={(event) => onAnswer(decision, option.title, event.detail === 0)}>
            {option.wireframe && <span className="at-decision-frame">
              <LayoutPreview layout={option.wireframe} />
              {option.recommended && <span className="at-decision-tag">推荐</span>}
            </span>}
            <span className="at-decision-row">
              <span aria-hidden="true" className="at-decision-number">{i + 1}</span>
              <span className="at-decision-copy">
                <span className="at-decision-title">{option.title}</span>
                {option.summary && <span className="at-decision-summary">{option.summary}</span>}
              </span>
              {!tiles && option.recommended && <span className="at-decision-tag">推荐</span>}
            </span>
          </button>
        ))}
      </div>
      <div className="at-decision-custom">
        <span aria-hidden="true" className="at-decision-number">{options.length + 1}</span>
        <input ref={custom} dir="auto" value={text} onChange={event => setText(event.target.value)} placeholder="其他想法…" aria-label={`自定义回答，${decision.question}`}
          aria-keyshortcuts={String(options.length + 1)} onKeyDown={event => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing && text.trim()) {
              event.preventDefault();
              onAnswer(decision, text.trim(), true);
            }
          }} />
        <button className="at-decision-send" type="button" disabled={!text.trim()} aria-label="发送回答" onClick={event => onAnswer(decision, text.trim(), event.detail === 0)}>
          <Icon name="arrowUp" size={14} stroke={2} />
        </button>
      </div>
    </div>
  );
}

export function DecisionDock({ decisions, collapsed, onCollapsedChange, onAnswer, ref }: DockProps) {
  const [shownId, setShownId] = useState<string>();
  const index = Math.max(0, decisions.findIndex(item => item.id === shownId));
  const current = decisions[index];
  // Retain the last card in the closing grid track until its height reaches zero.
  const [last, setLast] = useState(current);
  if (current && last !== current) setLast(current);
  const decision = current ?? last;
  const opened = Boolean(current) && !collapsed;
  const minimized = Boolean(current) && collapsed;
  const root = useRef<HTMLDivElement>(null);
  const showButton = useRef<HTMLButtonElement>(null);
  const [focusRequest, requestFocus] = useState(0);
  const focusTarget = useRef<"option" | "folded" | "previous" | "next" | null>(null);

  function show(id?: string, focus = true) {
    if (id) setShownId(id);
    onCollapsedChange(false);
    if (focus) {
      focusTarget.current = "option";
      requestFocus(n => n + 1);
    }
  }
  useImperativeHandle(ref, () => ({ show }));

  useLayoutEffect(() => {
    if (focusTarget.current === "option") root.current?.querySelector<HTMLButtonElement>('[role="option"][tabindex="0"]')?.focus({ preventScroll: true });
    if (focusTarget.current === "folded") showButton.current?.focus({ preventScroll: true });
    if (focusTarget.current === "previous" || focusTarget.current === "next") {
      const pages = root.current?.querySelectorAll<HTMLButtonElement>(".at-decision-pager button");
      pages?.[focusTarget.current === "previous" ? 0 : 1]?.focus({ preventScroll: true });
    }
    focusTarget.current = null;
  }, [focusRequest]);

  if (!decision) return null;
  return (
    <div className="at-decision-dock" ref={root}>
      <div className="at-decision-track" data-visible={opened || undefined} inert={!opened}>
        <div className="at-decision-clip">
          <DecisionCard key={decision.id} decision={decision} index={index} total={decisions.length} active={opened} onAnswer={onAnswer}
            onPage={offset => {
              setShownId(decisions[(index + offset + decisions.length) % decisions.length].id);
              focusTarget.current = offset < 0 ? "previous" : "next";
              requestFocus(n => n + 1);
            }}
            onLater={() => {
              onCollapsedChange(true);
              focusTarget.current = "folded";
              requestFocus(n => n + 1);
            }} />
        </div>
      </div>
      <div className="at-decision-track" data-visible={minimized || undefined} inert={!minimized}>
        <div className="at-decision-clip">
          <div className="at-decision-folded">
            <span aria-hidden="true" className="at-decision-dot" />
            <span>{decisions.length} 项决策待确认</span>
            <button type="button" ref={showButton} className="at-decision-link" onClick={() => show()}>展开</button>
          </div>
        </div>
      </div>
    </div>
  );
}
