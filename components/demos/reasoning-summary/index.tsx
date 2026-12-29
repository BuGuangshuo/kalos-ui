"use client";

import "../surface.css";
import "./styles.css";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { GithubIcon } from "@/components/demos/brand-icons";
import {
  KalosReasoningSummary,
  type ReasonModel,
} from "@/registry/kalos/kalos-reasoning-summary";

function logo(name: string, color = "currentColor") {
  return (
    <span
      style={{
        background: color,
        mask: `url(${name}) center / contain no-repeat`,
      }}
    />
  );
}
const models: ReasonModel[] = [
  {
    id: "opus",
    name: "Claude Opus 5.5",
    logo: logo("/decision-card/claude.svg", "#cf7152"),
    role: "Researching",
    effort: "medium",
    provider: "Anthropic",
    tokens: { input: 19000, output: 1500 },
    cost: 0.06,
    note: "负责阅读长文档和 GitHub 问题讨论。",
  },
  {
    id: "grok",
    name: "Grok 5",
    logo: logo("/decision-card/grok.svg"),
    role: "Analyzing",
    effort: "high",
    provider: "xAI",
    tokens: { input: 9800, output: 1000 },
    cost: 0.03,
    note: "对照不同来源的限额数据。",
  },
  {
    id: "gpt",
    name: "GPT-5.5",
    logo: logo("/decision-card/openai.svg"),
    role: "Solving",
    effort: "max",
    provider: "OpenAI",
    tokens: { input: 24000, output: 4000 },
    cost: 0.09,
    note: "编写重试逻辑并运行测试。",
  },
];
const sources = [
  { name: "GitHub", logo: <GithubIcon />, detail: "11 个问题 · 3 个拉取请求" },
  {
    name: "Notion",
    logo: (
      <span
        style={{
          background: "url(/command-menu/notion.svg) center/contain no-repeat",
        }}
      />
    ),
    detail: "API 限额",
  },
  {
    name: "Linear",
    logo: (
      <svg viewBox="0 0 20 20" fill="#5e6ad2">
        <path d="M.05 9a10 10 0 0 1 .72-2.85l13.08 13.08A10 10 0 0 1 11 20ZM1.4 4.9A10 10 0 0 1 3 2.9l14.1 14.1a10 10 0 0 1-2 1.6ZM4 2A10 10 0 0 1 18 16ZM0 11l9 9a10 10 0 0 1-9-9" />
      </svg>
    ),
    detail: "6 张工单",
  },
  {
    name: "Figma",
    logo: (
      <span
        style={{
          background:
            "url(/collaboration-stream/figma.svg) center/contain no-repeat",
        }}
      />
    ),
    detail: "限流提示横幅",
  },
];
const steps = [
  {
    id: "docs",
    kind: "search",
    model: "opus",
    label: "查阅文档中的请求频率限制",
    ms: 1800,
  },
  {
    id: "issues",
    kind: "search",
    model: "opus",
    label: "在 GitHub 中搜索 429 错误",
    ms: 1500,
  },
  {
    id: "limits",
    kind: "analyze",
    model: "grok",
    label: "对比三种套餐的请求限额",
    ms: 2200,
  },
  {
    id: "retry",
    kind: "code",
    model: "gpt",
    label: "编写带退避机制的重试逻辑",
    ms: 1600,
  },
  {
    id: "sandbox",
    kind: "test",
    model: "gpt",
    label: "在沙箱中运行测试",
    ms: 2600,
  },
  {
    id: "verify",
    kind: "test",
    model: "gpt",
    label: "确认请求频率未超限",
    ms: 1100,
  },
];
const total = steps.reduce((sum, s) => sum + s.ms, 0);
export function ReasoningSummaryDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!visible) return;
    let previous = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const delta = now - previous;
      previous = now;
      const interacting = ref.current?.matches(":hover,:focus-within");
      setElapsed((time) =>
        time >= total + 4500 ? (interacting ? time : 0) : time + delta,
      );
    }, 50);
    return () => clearInterval(timer);
  }, [visible]);
  let remaining = elapsed;
  const visibleSteps = [];
  for (const step of steps) {
    const ms = Math.min(remaining, step.ms);
    visibleSteps.push({ ...step, ms, running: ms < step.ms });
    remaining -= step.ms;
    if (remaining < 0) break;
  }
  return (
    <div ref={ref} className="krs-demo">
      <KalosReasoningSummary
        steps={visibleSteps}
        running={elapsed < total}
        estimate={11000}
        models={models}
        sources={sources}
        sourceCount={24}
      />
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-reasoning-summary">
      <ReasoningSummaryDemo />
    </div>
  );
}
