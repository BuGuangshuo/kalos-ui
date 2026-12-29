"use client";

import "../surface.css";
import "./styles.css";

import { useEffect, useRef, useState } from "react";
import { KalosAgentSteering, type SteerNote, type SteerStep } from "@/registry/kalos/kalos-agent-steering";

const titles = [
  "读取表结构和 14 条迁移记录",
  "规划拆分账户表和用户资料表",
  "编写迁移脚本 0042_split_users",
  "在预发布环境试运行",
  "创建拉取请求以供审核",
];
const durations = [1400, 4600, 5200, 2600, 1800];
const suggestion = "使用 Postgres 16 语法，生产环境还没升级到 17";
const correction = "保留旧的 users 视图一周";

function initialRun() {
  return {
    index: 1,
    elapsed: 0,
    total: 126000,
    paused: false,
    manual: false,
    draft: "",
    queue: [] as SteerNote[],
    notes: titles.map(() => [] as SteerNote[]),
    times: [1.4],
    interrupted: false,
  };
}
type Run = ReturnType<typeof initialRun>;

function interrupt(run: Run, note: SteerNote): Run {
  return {
    ...run,
    elapsed: 0,
    interrupted: true,
    queue: run.queue.filter((item) => item.id !== note.id),
    notes: run.notes.map((items, i) => (i === run.index ? [...items, { ...note, picked: "now" }] : items)),
  };
}

function tick(run: Run, delta: number): Run {
  if (run.paused) return run;
  const elapsed = run.elapsed + delta;
  if (run.index === titles.length) return elapsed > 3500 ? initialRun() : { ...run, elapsed };
  const next = { ...run, elapsed, total: run.total + delta };
  if (!run.manual) {
    if (run.index === 1) {
      next.draft = elapsed >= 2550 ? "" : suggestion.slice(0, Math.max(0, Math.floor((elapsed - 650) / 60)));
      if (run.elapsed < 2550 && elapsed >= 2550) next.queue = [{ id: "version", text: suggestion }];
    }
    if (run.index === 2 && !run.interrupted) {
      next.draft = correction.slice(0, Math.max(0, Math.floor((elapsed - 1050) / 85)));
      if (elapsed >= 2850) return interrupt({ ...next, draft: "" }, { id: "view", text: correction });
    }
  }
  if (elapsed < durations[run.index]) return next;
  const index = run.index + 1;
  return {
    ...next,
    index,
    elapsed: 0,
    interrupted: false,
    times: [...run.times, durations[run.index] / 1000],
    notes: next.notes.map((items, i) =>
      i === index ? next.queue.map((note) => ({ ...note, picked: "next" })) : items,
    ),
    queue: index === titles.length ? next.queue : [],
  };
}

export function AgentSteeringDemo() {
  const host = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(initialRun);
  const [time, setTime] = useState(0);
  const seq = useRef(0);
  const done = run.index === titles.length;
  useEffect(() => {
    if (run.paused) return;
    let timer: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (!entry.isIntersecting) return;
      let last = Date.now();
      timer = window.setInterval(() => {
        const now = Date.now(),
          delta = now - last;
        last = now;
        setTime(now);
        setRun((prev) => tick(prev, delta));
      }, 50);
    });
    observer.observe(host.current!);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [run.paused]);
  const steps: SteerStep[] = titles.map((title, i) => ({
    id: "step-" + i,
    title:
      i === 2 && run.notes[i].some((note) => note.text.includes("Postgres 16"))
        ? "为 Postgres 16 编写迁移脚本 0042"
        : title,
    status: i < run.index ? "done" : i === run.index ? "active" : "pending",
    startedAt: i === run.index && time ? time - run.elapsed : undefined,
    duration: run.times[i],
    notes: run.notes[i],
  }));
  function manual(update: Partial<Run>) {
    setRun((prev) => ({ ...prev, manual: true, ...update }));
  }
  return (
    <div
      ref={host}
      className="kas-demo"
      onFocusCapture={(event) => {
        if (!run.manual) manual({ draft: event.target instanceof HTMLTextAreaElement ? "" : run.draft });
      }}
    >
      <KalosAgentSteering
        title="迁移 users 表"
        agent="Opus 5.5"
        steps={steps}
        status={done ? "done" : run.paused ? "paused" : "running"}
        startedAt={time ? time - run.total - (done ? run.elapsed : 0) : undefined}
        queue={run.queue}
        draft={run.draft}
        onDraftChange={(draft) => manual({ draft })}
        onQueue={(text) => {
          const note = { id: String(++seq.current), text };
          setRun((prev) => ({ ...prev, manual: true, queue: [...prev.queue, note] }));
        }}
        onInterrupt={(text, id) => {
          const note = { id: id ?? String(++seq.current), text };
          setRun((prev) => interrupt({ ...prev, manual: true }, note));
        }}
        onRemove={(id) => manual({ queue: run.queue.filter((item) => item.id !== id) })}
        onPause={() => manual({ paused: true })}
        onResume={() => manual({ paused: false })}
      />
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-agent-steering">
      <AgentSteeringDemo />
    </div>
  );
}
