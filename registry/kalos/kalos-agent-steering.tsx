"use client";

import { useId, useLayoutEffect, useEffect, useRef, useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { ArrowUp, Check, CornerDownRight, X, Zap } from "lucide-react";
import { steeringCss, steeringDefaults, steeringStyleHref } from "@/components/ui/kalos-agent-steering-styles";

export type SteerNote = { id: string; text: string; picked?: "next" | "now" };
export type SteerStep = {
  id: string;
  title: string;
  status?: "pending" | "active" | "done";
  duration?: number;
  startedAt?: number | Date;
  notes?: readonly SteerNote[];
};
export type KalosAgentSteeringProps = {
  title: string;
  agent: string;
  steps: readonly SteerStep[];
  queue: readonly SteerNote[];
  status?: "running" | "paused" | "done";
  startedAt?: number | Date;
  onQueue: (text: string) => void;
  onInterrupt?: (text: string, queuedId?: string) => void;
  onRemove?: (id: string) => void;
  onPause?: () => void;
  onResume?: () => void;
  draft?: string;
  onDraftChange?: (text: string) => void;
  placeholder?: string;
  className?: string;
};

const glide = { duration: steeringDefaults.flight / 1000, ease: steeringDefaults.ease };
const shift = { ...glide, duration: steeringDefaults.resize / 1000 };

function Marker({ status }: Pick<SteerStep, "status">) {
  return (
    <svg key={status} className="kas-marker" aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none">
      {status === "done" ? (
        <>
          <circle cx="8" cy="8" r="6.5" fill="currentColor" />
          <path
            d="m5.7 8 1.6 1.6 3.2-3.3"
            stroke="var(--kas-card)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : status === "active" ? (
        <>
          <circle cx="8" cy="8" r="5.8" stroke="currentColor" opacity=".22" strokeWidth="1.6" />
          <circle
            cx="8"
            cy="8"
            r="5.8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeDasharray="9 30"
          />
        </>
      ) : (
        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeDasharray="2 2.19" />
      )}
    </svg>
  );
}

function elapsed(now: number, start: number | Date) {
  return Math.max(0, (now - Number(start)) / 1000);
}

function clock(seconds: number) {
  const s = Math.floor(seconds);
  return s < 60 ? s + "s" : Math.floor(s / 60) + "m " + String(s % 60).padStart(2, "0") + "s";
}

export function KalosAgentSteering({
  title,
  agent,
  steps,
  queue,
  status = "running",
  startedAt,
  onQueue,
  onInterrupt,
  onRemove,
  onPause,
  onResume,
  draft,
  onDraftChange,
  placeholder = "向智能体发送指令…",
  className = "",
}: KalosAgentSteeringProps) {
  const id = useId();
  const [local, setLocal] = useState("");
  const [now, setNow] = useState(0);
  const input = useRef<HTMLTextAreaElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const active = steps.findIndex((step) => step.status === "active");
  const done = status === "done",
    paused = status === "paused";
  const toggle = paused ? onResume : onPause;
  const value = draft ?? local;
  const label = paused ? "继续运行" : "暂停运行";
  const seconds = startedAt != null && now ? clock(elapsed(now, startedAt)) : "";
  const state = paused ? "已暂停" : done ? "已完成" : "运行中";

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    if (status !== "running") return;
    const timer = setInterval(tick, 100);
    return () => clearInterval(timer);
  }, [status]);

  useLayoutEffect(() => {
    const field = input.current!;
    const resize = () => {
      field.style.height = "auto";
      field.style.height = field.scrollHeight + "px";
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [value, done]);

  useLayoutEffect(() => {
    const body = content.current!;
    const card = body.parentElement!;
    let animation: Animation | undefined;
    const observer = new ResizeObserver(() => {
      const height = body.offsetHeight;
      const from = card.offsetHeight;
      animation?.cancel();
      card.style.height = height + "px";
      if (from !== height)
        animation = card.animate([{ height: from + "px" }, { height: height + "px" }], {
          duration: steeringDefaults.resize,
          easing: `cubic-bezier(${steeringDefaults.ease})`,
        });
    });
    observer.observe(body);
    return () => {
      observer.disconnect();
      animation?.cancel();
    };
  }, []);

  function change(next: string) {
    if (draft === undefined) setLocal(next);
    onDraftChange?.(next);
  }
  function submit(immediate = false) {
    const text = value.trim();
    if (!text || done) return;
    if (immediate && onInterrupt) onInterrupt(text);
    else onQueue(text);
    change("");
    input.current?.focus();
  }

  return (
    <div className={"kalos-agent-steering " + className} data-status={status}>
      <style href={steeringStyleHref} precedence="kalos">
        {steeringCss}
      </style>
      <LayoutGroup id={id}>
        <div ref={content}>
          <header className="kas-head">
            <svg className="kas-spark" aria-hidden width="16" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M7 0Q7.4 6.1 13 6.5Q7.4 7 7 13Q6.5 7 1 6.5Q6.5 6.1 7 0M12.7 10Q13 12.4 15 12.6Q13 12.9 12.7 15Q12.4 12.9 10.4 12.6Q12.4 12.4 12.7 10" />
            </svg>
            <div className="kas-heading">
              <span title={title}>{title}</span>
              <div className="kas-sub">
                <span title={agent}>{agent}</span>
                <span className="kas-count">
                  · {active < 0 || done ? steps.length + " 步" : `第 ${active + 1} / ${steps.length} 步`}
                </span>
              </div>
            </div>
            <span className="kas-state">
              <i />
              {state}
              {!paused && seconds ? " · " + seconds : ""}
            </span>
            {!done && toggle && (
              <button type="button" className="kas-toggle" aria-label={label} title={label} onClick={toggle}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
                  {paused ? (
                    <path d="M5 3.8Q5 2.3 6.4 3.2L12.4 7Q13.7 8 12.4 9L6.4 12.8Q5 13.7 5 12.2Z" />
                  ) : (
                    <>
                      <rect x="4" y="3.5" width="2.7" height="9" rx=".8" />
                      <rect x="9.3" y="3.5" width="2.7" height="9" rx=".8" />
                    </>
                  )}
                </svg>
              </button>
            )}
          </header>
          <ol className="kas-plan" aria-label="执行计划">
            {steps.map((step, index) => {
              const time =
                index === active
                  ? !paused && now && step.startedAt != null
                    ? elapsed(now, step.startedAt)
                    : undefined
                  : step.duration;
              return (
                <motion.li
                  layout="position"
                  transition={shift}
                  key={step.id}
                  data-step={step.status ?? "pending"}
                  aria-current={index === active ? "step" : undefined}
                >
                  <div className="kas-row">
                    <Marker status={step.status} />
                    <span className="kas-name" title={step.title}>
                      {step.title}
                    </span>
                    {time != null && <span className="kas-time">{time.toFixed(1)}s</span>}
                  </div>
                  {step.notes?.map((note) => (
                    <motion.div
                      key={note.id}
                      layout="position"
                      layoutId={note.id}
                      transition={glide}
                      className="kas-note"
                    >
                      <CornerDownRight size={12} />
                      <span dir="auto">{note.text}</span>
                      <b>
                        <Check size={11} strokeWidth={3} />
                        {note.picked === "now" ? "已中断" : "已采纳"}
                      </b>
                    </motion.div>
                  ))}
                </motion.li>
              );
            })}
          </ol>
          {queue.length > 0 && (
            <div className="kas-queue">
              <div className="kas-label">
                等待下一步<span>{queue.length}</span>
              </div>
              <ul>
                {queue.map((note) => (
                  <motion.li
                    key={note.id}
                    layout="position"
                    layoutId={note.id}
                    transition={glide}
                    className="kas-chip"
                  >
                    <span dir="auto">{note.text}</span>
                    {onInterrupt && !done && (
                      <button
                        type="button"
                        className="kas-now"
                        title="立即应用 (⌘↵)"
                        onClick={() => {
                          onInterrupt(note.text, note.id);
                          input.current?.focus();
                        }}
                      >
                        <Zap size={12} fill="currentColor" strokeWidth={0} />
                        立即
                      </button>
                    )}
                    {onRemove && (
                      <button
                        type="button"
                        className="kas-remove"
                        aria-label={`移除“${note.text}”`}
                        onClick={() => {
                          onRemove(note.id);
                          input.current?.focus();
                        }}
                      >
                        <X size={12} strokeWidth={3} />
                      </button>
                    )}
                  </motion.li>
                ))}
              </ul>
            </div>
          )}
          <motion.div layout="position" transition={shift} className="kas-compose">
            <div className="kas-field">
              <textarea
                ref={input}
                rows={1}
                disabled={done}
                aria-label="向智能体发送指令"
                aria-describedby={id}
                placeholder={done ? "运行已结束" : placeholder}
                value={done ? "" : value}
                onChange={(e) => change(e.target.value)}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                  if (e.key === "Escape") {
                    change("");
                    e.stopPropagation();
                  }
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    submit(e.metaKey || e.ctrlKey);
                  }
                }}
              />
              <button
                type="button"
                className="kas-send"
                aria-label="加入下一步队列"
                disabled={done || !value.trim()}
                onClick={() => submit()}
              >
                <ArrowUp size={16} strokeWidth={2.5} />
              </button>
            </div>
            <div className="kas-hint" id={id}>
              {done ? (
                "队列中剩余的指令未执行"
              ) : (
                <>
                  <span>
                    <kbd>↵</kbd>下一步
                  </span>
                  {onInterrupt && (
                    <span>
                      <kbd>⌘</kbd>
                      <kbd>↵</kbd>立即中断
                    </span>
                  )}
                </>
              )}
            </div>
          </motion.div>
          <span className="kas-sr" role="status" aria-relevant="additions text">
            {queue.map((n) => (
              <span key={n.id}>已排队，{n.text}</span>
            ))}
            {steps.map((s) =>
              s.notes?.map((n) => (
                <span key={n.id}>
                  {agent}
                  {n.picked === "now" ? " 已中断并应用" : " 已采纳"}，{n.text}
                </span>
              )),
            )}
          </span>
        </div>
      </LayoutGroup>
    </div>
  );
}
