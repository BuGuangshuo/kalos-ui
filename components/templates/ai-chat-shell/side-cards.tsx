"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "./icons";

export type GuideGroup = { id: string; title: string; tasks: { id: string; label: string; done?: boolean }[] };

const cheer = (percent: number) => (percent >= 100 ? "全部完成！" : percent >= 60 ? "快完成了！" : percent > 0 ? "开了个好头！" : "出发吧！");

const focusables = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>("button, [href], input, select, textarea, [tabindex]")].find(
    (element) => element.tabIndex >= 0 && !(element as HTMLButtonElement).disabled && element.getClientRects().length > 0,
  );

export function NewsCards({ workspace, onMore }: { workspace: string; onMore: () => void }) {
  const [count, setCount] = useState(2);
  const card = useRef<HTMLDivElement>(null);
  if (count <= 0) return null;
  return (
    <div className="ac-news" data-count={count} ref={card}>
      <div className="ac-news-card ac-news-back" aria-hidden="true">
        <span className="ac-news-kicker">{workspace} 新功能</span>
        <Icon name="close" size={13} />
      </div>
      <div className="ac-news-card">
        <div className="ac-news-top">
          <span className="ac-news-kicker">{workspace} 新功能</span>
          <button
            type="button"
            className="ac-news-close"
            aria-label="关闭"
            onClick={() => {
              if (count === 1) {
                const next = card.current?.closest(".ac-side, .ac-side-col")?.querySelector<HTMLElement>(".ac-steps, .ksb-account > button");
                window.setTimeout(() => next?.focus({ preventScroll: true }));
              }
              setCount((value) => value - 1);
            }}
          >
            <Icon name="close" size={13} />
          </button>
        </div>
        <b className="ac-news-title">{count > 1 ? "共享文件夹" : "定时对话"}</b>
        <button type="button" className="ac-news-more" onClick={onMore}>
          完整更新日志
          <Icon name="chevronRight" size={13} />
        </button>
      </div>
    </div>
  );
}

function SetupGuide({ groups, done, onToggle, onClose }: {
  groups: GuideGroup[];
  done: Set<string>;
  onToggle: (id: string) => void;
  onClose: () => void;
}) {
  const firstOpen = groups.find((group) => group.tasks.some((task) => !done.has(task.id)));
  const [open, setOpen] = useState<string | null>(firstOpen?.id ?? null);
  const total = groups.reduce((sum, group) => sum + group.tasks.length, 0);
  const finished = groups.reduce((sum, group) => sum + group.tasks.filter((task) => done.has(task.id)).length, 0);
  const share = total ? Math.min(1, finished / total) : 0;
  const toggle = (group: GuideGroup, id: string) => {
    const next = new Set(done);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onToggle(id);
    if (group.tasks.every((task) => next.has(task.id))) {
      const following = groups.find((item) => item.tasks.some((task) => !next.has(task.id)));
      window.setTimeout(() => setOpen(following?.id ?? null), 420);
    }
  };
  return (
    <section className="ac-sg" aria-label="入门指南">
      <header className="ac-sg-head">
        <h3 className="ac-sg-title">入门指南</h3>
        <div className="ac-sg-actions">
          <button type="button" className="ac-sg-icon" aria-label="关闭入门指南" onClick={onClose}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" /></svg>
          </button>
        </div>
      </header>
      <div className="ac-sg-progress">
        <span className="ac-sg-track" role="progressbar" aria-label="入门指南进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)}>
          <span className="ac-sg-fill" style={{ transform: `scaleX(${share})` }} />
        </span>
        <span className="ac-sg-count ac-num" aria-hidden="true">{finished}/{total}</span>
      </div>
      <div className="ac-sg-groups">
        {groups.map((group) => {
          const isOpen = open === group.id;
          const complete = group.tasks.every((task) => done.has(task.id));
          const current = group.tasks.findIndex((task) => !done.has(task.id));
          return (
            <div key={group.id} className="ac-sg-group" data-open={isOpen || undefined}>
              <button type="button" className="ac-sg-group-head" aria-expanded={isOpen} aria-controls={`ac-sg-${group.id}`} onClick={() => setOpen(isOpen ? null : group.id)}>
                <span className="ac-sg-group-title" data-done={complete || undefined}>{group.title}</span>
                <svg className="ac-sg-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4.5 6.25 3.5 3.5 3.5-3.5" /></svg>
              </button>
              <div className="ac-sg-panel" id={`ac-sg-${group.id}`} inert={!isOpen}>
                <ul className="ac-sg-tasks">
                  {group.tasks.map((task, index) => {
                    const checked = done.has(task.id);
                    const locked = !checked && current !== -1 && index > current;
                    const state = checked ? "done" : locked ? "locked" : "current";
                    return (
                      <li key={task.id}>
                        <button type="button" className="ac-sg-task" data-state={state} disabled={locked} aria-pressed={checked} onClick={() => toggle(group, task.id)}>
                          <span className="ac-sg-mark" aria-hidden="true">
                            {state === "done" ? (
                              <svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="currentColor" /><path d="m5.2 8.2 1.9 1.9 3.7-3.9" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                            ) : state === "locked" ? (
                              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.1"><circle cx="8" cy="8" r="6.5" strokeDasharray="2 2" /></svg>
                            ) : null}
                          </span>
                          <span className="ac-sg-task-label">{task.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** The getting-started summary in the sidebar; it grows into the full checklist in place. */
export function GettingStarted({ groups }: { groups: GuideGroup[] }) {
  const [state, setState] = useState<"closed" | "open" | "closing">("closed");
  const [done, setDone] = useState(() => new Set(groups.flatMap((group) => group.tasks.filter((task) => task.done).map((task) => task.id))));
  const inner = useRef<HTMLDivElement>(null);
  const restore = useRef(false);
  const [height, setHeight] = useState(0);
  const [closedHeight, setClosedHeight] = useState(0);
  const total = groups.reduce((sum, group) => sum + group.tasks.length, 0);
  const percent = total ? Math.round((done.size / total) * 100) : 0;

  const change = (open: boolean) => {
    const active = document.activeElement;
    restore.current = !!active && (active === document.body || !!inner.current?.contains(active));
    if (open) setState("open");
    else setState((value) => (value === "open" ? "closing" : value));
  };

  useEffect(() => {
    if (state !== "closing") return;
    const timer = window.setTimeout(() => setState("closed"), 420);
    return () => window.clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    const element = inner.current;
    if (!element) return;
    if (state === "open" && restore.current) focusables(element)?.focus({ preventScroll: true });
    if (state === "closed" && restore.current) element.querySelector<HTMLElement>(".ac-steps")?.focus({ preventScroll: true });
    if (state !== "closing") restore.current = false;
  }, [state]);

  useLayoutEffect(() => {
    const element = inner.current;
    if (!element) return;
    setHeight(element.offsetHeight);
    if (state === "closed") setClosedHeight(element.offsetHeight);
  }, [state]);

  useLayoutEffect(() => {
    const element = inner.current;
    if (!element) return;
    const measure = () => setHeight(element.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (state !== "open") return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && change(false);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [state]);

  if (!total) return null;
  return (
    <div className="ac-guide-slot" style={closedHeight ? { height: closedHeight } : undefined}>
      <div className="ac-guide" data-open={state !== "closed" || undefined} data-state={state} style={{ height: (state === "open" ? height : closedHeight) || undefined }}>
        <div ref={inner}>
          {state === "closed" ? (
            <button key="summary" type="button" className="ac-steps ac-guide-content" aria-expanded={false} onClick={() => change(true)}>
              <span className="ac-steps-title">入门指南<Icon name="chevronRight" size={13} /></span>
              <span className="ac-steps-sub">已完成 {percent}% · <span className="ac-steps-cheer">{cheer(percent)}</span></span>
              <span className="ac-steps-bar"><i style={{ width: `${Math.max(percent, 4)}%` }} /></span>
            </button>
          ) : (
            <div key="guide" className="ac-guide-content">
              <SetupGuide
                groups={groups}
                done={done}
                onToggle={(id) => setDone((value) => {
                  const next = new Set(value);
                  if (next.has(id)) next.delete(id);
                  else next.add(id);
                  return next;
                })}
                onClose={() => change(false)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
