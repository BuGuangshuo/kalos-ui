"use client";

import "../surface.css";
import "./styles.css";
/* eslint-disable @next/next/no-img-element -- portable React example */
import { Globe, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import {
  KalosCostWaterfall,
  type CostStep,
} from "@/registry/kalos/kalos-cost-waterfall";

const claude = (
  <span
    style={{
      width: 12,
      height: 12,
      background: "#df7650",
      mask: "url(/decision-card/claude.svg) center/contain no-repeat",
    }}
  />
);
const astra = (
  <span
    style={{
      width: 12,
      height: 12,
      background: "var(--kcw-strong)",
      mask: "url(/decision-card/openai.svg) center/contain no-repeat",
    }}
  />
);
const search = <Search size={11} color="#13b3a0" />;
const globe = <Globe size={10} />;
type EventStep = Omit<CostStep, "status" | "children" | "duration"> & {
  start: number;
  duration: number;
  base?: number;
  children?: EventStep[];
};
const events: EventStep[] = [
  {
    id: "plan",
    name: "规划报告",
    kind: "llm",
    model: "Opus 5.5",
    icon: claude,
    start: 0,
    duration: 3000,
    tokensIn: 4120,
    tokensOut: 960,
    cost: 0.044,
    base: 0.0206,
    input: "对比五家主流大模型 API 在 2026 年的价格，包含批处理和缓存折扣。",
    output:
      "1. 调研价格和折扣\n2. 撰写报告\n3. 核对事实与链接\n4. 保存到 Notion",
  },
  {
    id: "research",
    name: "研究员",
    kind: "agent",
    model: "GPT-6.3 Astra",
    icon: astra,
    start: 3000,
    duration: 8500,
    input: "收集五家供应商的公开定价。",
    output: "已整理标准价格、缓存价格与批处理折扣。",
    children: [
      {
        id: "prices",
        name: "web_search",
        kind: "tool",
        icon: search,
        detail: "API 价格 2026",
        start: 3000,
        duration: 1300,
        cost: 0.01,
        input: '{ "query": "LLM API 价格 2026" }',
        output: "10 条搜索结果",
      },
      {
        id: "cache",
        name: "web_search",
        kind: "tool",
        icon: search,
        detail: "缓存折扣",
        start: 4300,
        duration: 1100,
        cost: 0.01,
        input: '{ "query": "API 缓存折扣" }',
        output: "8 条搜索结果",
      },
      {
        id: "pages",
        name: "fetch_pages",
        kind: "tool",
        icon: globe,
        detail: "9 个页面",
        start: 5400,
        duration: 2100,
        input: "读取供应商定价页",
        output: "已读取 9 个页面",
      },
      {
        id: "summary",
        name: "汇总来源",
        kind: "llm",
        model: "GPT-6.3 Astra",
        icon: astra,
        start: 7800,
        duration: 3600,
        tokensIn: 38400,
        tokensOut: 1260,
        cost: 0.014,
        base: 0.011,
        input: "统一按每百万 Token 计价。",
        output: "已汇总五家供应商的输入与输出单价。",
      },
    ],
  },
  {
    id: "write",
    name: "撰写报告",
    kind: "llm",
    model: "Opus 5.5",
    icon: claude,
    start: 11500,
    duration: 7500,
    tokensIn: 21800,
    tokensOut: 5600,
    cost: 0.249,
    base: 0.109,
    input: "按模型对比标准调用与批量调用的费用。",
    output: "已生成价格对照表、折扣说明和参考链接。",
  },
  {
    id: "review",
    name: "审核员",
    kind: "agent",
    icon: claude,
    model: "Haiku 5.5",
    start: 19000,
    duration: 3300,
    input: "核对报告数据与引用。",
    output: "价格已核对，部分链接需重试。",
    children: [
      {
        id: "facts",
        name: "核对事实",
        kind: "llm",
        icon: claude,
        model: "Haiku 5.5",
        start: 19000,
        duration: 2000,
        tokensIn: 26000,
        tokensOut: 700,
        cost: 0.029,
        base: 0.026,
        input: "逐行核对报告与原始价格。",
        output: "五家供应商的价格均一致。",
      },
      {
        id: "links",
        name: "check_links",
        kind: "tool",
        detail: "31 个链接",
        icon: globe,
        start: 21200,
        duration: 1100,
        input: '{ "links": 31, "timeout_ms": 5000 }',
        error: "31 个链接中有 2 个返回 404，OpenAI 和 Mistral 的定价页已迁移。",
      },
    ],
  },
  {
    id: "apply",
    name: "应用审核意见",
    kind: "llm",
    model: "Sonnet 5.5",
    icon: claude,
    start: 22300,
    duration: 2800,
    tokensIn: 24500,
    tokensOut: 1900,
    cost: 0.102,
    base: 0.0735,
    input: "将审核意见应用到正文中。",
    output: "已标注需要复核的链接。",
  },
  {
    id: "save",
    name: "保存报告",
    kind: "tool",
    detail: "Notion",
    icon: (
      <img
        width={12}
        height={12}
        alt=""
        src="/command-menu/notion.svg"
      />
    ),
    start: 25100,
    duration: 875,
    input: "2026 年大模型 API 价格报告",
    output: "已保存到 Notion。",
  },
];
function frame(time: number, items = events): CostStep[] {
  return items
    .filter((s) => time >= s.start)
    .map(
      ({
        start,
        duration,
        base,
        cost,
        tokensOut,
        children,
        error,
        output,
        ...s
      }) => {
        const elapsed = Math.min(duration, time - start),
          ratio = elapsed / duration,
          done = elapsed === duration;
        return {
          ...s,
          duration: elapsed,
          status: done ? (error ? "failed" : "done") : "running",
          cost: done
            ? cost
            : base && cost
              ? base + (cost - base) * ratio
              : undefined,
          tokensOut: tokensOut && Math.round(tokensOut * ratio),
          children: children && frame(time, children),
          error: done ? error : undefined,
          output: done ? output : undefined,
        };
      },
    );
}
export function CostWaterfallDemo() {
  const ref = useRef<HTMLDivElement>(null),
    visible = useInView(ref);
  const [ms, setMs] = useState(0);
  const [folds, setFolds] = useState<string[]>();
  const [mode, setMode] = useState<"cost" | "tokens">();
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    if (!visible) return;
    const timer = setInterval(
      () => setMs((t) => (t >= 17000 ? 0 : t + 80)),
      80,
    );
    return () => clearInterval(timer);
  }, [visible]);
  return (
    <div className="kcw-demo" ref={ref}>
      <KalosCostWaterfall
        steps={frame(ms * 2.5)}
        task="2026 年大模型 API 价格报告"
        mode={mode ?? (ms >= 12500 && ms < 16200 ? "tokens" : "cost")}
        onModeChange={setMode}
        collapsed={folds ?? (ms >= 5150 ? ["research"] : [])}
        onCollapsedChange={setFolds}
        openId={open}
        onOpenChange={setOpen}
      />
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-cost-waterfall">
      <CostWaterfallDemo />
    </div>
  );
}
