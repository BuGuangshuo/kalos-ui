"use client";

import "../surface.css";
import "./styles.css";

import { useEffect, useState } from "react";
import {
  KalosRateLimitPlanner,
  type PlannedRun,
} from "@/registry/kalos/kalos-rate-limit-planner";

const initial: PlannedRun[] = [
  {
    id: "inbox",
    name: "收件箱分类",
    at: 480,
    peak: 46000,
    rise: 45,
    halfLife: 70,
  },
  {
    id: "leads",
    name: "客户调研",
    at: 660,
    peak: 82000,
    rise: 60,
    halfLife: 90,
  },
  {
    id: "report",
    name: "撰写报告",
    at: 930,
    peak: 74000,
    rise: 55,
    halfLife: 100,
  },
  {
    id: "review",
    name: "代码审查",
    at: 1110,
    peak: 36000,
    rise: 30,
    halfLife: 60,
  },
];

const actual = Array.from({ length: 271 }, (_, minute) => {
  const t = Math.max(0, minute - 120);
  const x = t / 45;
  const tail = t - 45;
  const fraction =
    x < 1 ? x * x * (3 - 2 * x) : 2 ** ((28 - Math.hypot(tail, 28)) / 70);
  return (
    fraction * 51320 * (1 + 0.04 * Math.sin(t / 7) + 0.02 * Math.sin(t / 3))
  );
});

export function RateLimitPlannerDemo() {
  const [runs, setRuns] = useState(initial);
  const [manual, setManual] = useState(false);
  const [selected, setSelected] = useState("leads");
  useEffect(() => {
    if (manual) return;
    const start = performance.now();
    const timer = setInterval(() => {
      const phase = (performance.now() - start) % 13200;
      const progress = Math.min(
        1,
        Math.max(0, (Math.min(phase, 13200 - phase) - 800) / 5000),
      );
      const at = 660 + Math.round(progress * 46) * 5;
      setRuns((prev) =>
        prev[1].at === at
          ? prev
          : prev.map((r) => (r.id === "leads" ? { ...r, at } : r)),
      );
    }, 100);
    return () => clearInterval(timer);
  }, [manual]);
  return (
    <div
      className="krp-demo"
      onPointerDownCapture={() => setManual(true)}
      onKeyDownCapture={() => setManual(true)}
    >
      <KalosRateLimitPlanner
        runs={runs}
        onRunsChange={setRuns}
        selected={selected}
        onSelectedChange={setSelected}
        limit={120000}
        now={630}
        actual={actual}
        checkpoint={{ at: 1380, label: "夜间批处理" }}
      />
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-rate-limit-planner">
      <RateLimitPlannerDemo />
    </div>
  );
}
