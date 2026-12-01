"use client";

import { useEffect, useRef, useState } from "react";

export type ThinkingStep = { label: string };

const DELAYS = [0, 120, 240, 120, 240, 360, 240, 360, 480];

const duration = (seconds: number) => {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  if (total < 60) return `${total} 秒`;
  const minutes = Math.floor(total / 60);
  if (minutes < 60) return `${minutes} 分 ${String(total % 60).padStart(2, "0")} 秒`;
  const hours = Math.floor(minutes / 60);
  return `${hours} 小时 ${String(minutes % 60).padStart(2, "0")} 分`;
};

function Elapsed({ since }: { since: number }) {
  const [now, setNow] = useState(since);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, []);
  return <>{duration((now - since) / 1000)}</>;
}

/** The assistant's working steps: a pixel mark, the steps appearing one by one, then a check. */
export function Thinking({ steps, stepMs = 1300, doneLabel = "思考完成", collapseOnDone = false, onDone, className }: {
  steps: ThinkingStep[];
  stepMs?: number;
  doneLabel?: string;
  collapseOnDone?: boolean;
  onDone?: (seconds: number) => void;
  className?: string;
}) {
  const [shown, setShown] = useState(Math.min(1, steps.length));
  const [done, setDone] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [started] = useState(() => Date.now());
  const [open, setOpen] = useState(true);
  const finish = useRef(onDone);
  useEffect(() => {
    finish.current = onDone;
  });

  useEffect(() => {
    const timers: number[] = [];
    let at = 0;
    steps.forEach((_, index) => {
      if (index > 0) timers.push(window.setTimeout(() => setShown(index + 1), at));
      at += stepMs;
    });
    timers.push(
      window.setTimeout(() => {
        const took = Math.max(1, Math.round((Date.now() - started) / 1000));
        setSeconds(took);
        setDone(true);
        if (collapseOnDone) setOpen(false);
        finish.current?.(took);
      }, at),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [steps, stepMs, collapseOnDone, started]);

  const current = done ? -1 : shown - 1;
  return (
    <div className={["ac-think", className].filter(Boolean).join(" ")} data-done={done || undefined}>
      <button type="button" className="ac-think-head" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span className="ac-think-mark" aria-hidden="true">
          {DELAYS.map((delay, index) => (
            <i key={index} style={{ animationDelay: `${delay}ms` }} />
          ))}
        </span>
        <span key={done ? "done" : "busy"} className="ac-think-title">
          {done ? (
            `用时 ${duration(seconds)}`
          ) : (
            <>
              <span className="ac-think-shimmer" data-text="思考中">思考中</span>
              <span className="ac-think-time"><Elapsed since={started} /></span>
            </>
          )}
        </span>
        <span className="ac-think-chevron" aria-hidden="true">
          <svg viewBox="0 0 16 16"><path d="M4.5 6.25 8 9.75l3.5-3.5" /></svg>
        </span>
      </button>
      <div className="ac-think-body" data-open={open}>
        <div className="ac-think-clip">
          <ol className="ac-think-list" aria-live="polite">
            {steps.slice(0, shown).map((step, index) => {
              const active = index === current;
              return (
                <li key={index} className="ac-think-item" data-active={active || undefined}>
                  <span className="ac-think-node" aria-hidden="true"><span className="ac-think-dot" /></span>
                  <div className="ac-think-content">
                    <span className={active ? "ac-think-label ac-think-shimmer" : "ac-think-label"} data-text={step.label}>{step.label}</span>
                  </div>
                </li>
              );
            })}
            {done ? (
              <li className="ac-think-item" data-kind="done">
                <span className="ac-think-node" aria-hidden="true">
                  <svg viewBox="0 0 16 16" className="ac-think-check"><circle cx="8" cy="8" r="6.5" /><path d="M5.4 8.3l1.75 1.75L10.7 6.4" /></svg>
                </span>
                <div className="ac-think-content"><span className="ac-think-label">{doneLabel}</span></div>
              </li>
            ) : null}
          </ol>
        </div>
      </div>
    </div>
  );
}
