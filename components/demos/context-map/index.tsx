"use client";

import "../surface.css";
import "./styles.css";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useInView } from "motion/react";
import { File, Globe, Pencil, Search, SquareTerminal } from "lucide-react";
import { GithubIcon } from "@/components/demos/brand-icons";
import {
  KalosContextMap,
  type ContextBlock,
  type ContextCompaction,
} from "@/registry/kalos/kalos-context-map";

const logo = (path: string, color?: string) => {
  const image = `url(${path}) center / contain no-repeat`;
  return (
    <span
      aria-hidden="true"
      style={color ? { background: color, mask: image } : { background: image }}
    />
  );
};
const agents = [
  {
    id: "checkout",
    name: "结账修复助手",
    model: "Opus 5.5",
    limit: 200000,
    icon: logo("/decision-card/claude.svg", "#d97757"),
  },
  {
    id: "scout",
    name: "代码检索助手",
    model: "Gemini Pro",
    limit: 500000,
    icon: logo("/decision-card/gemini.svg", "#2675ff"),
  },
  {
    id: "support",
    name: "客服分流助手",
    model: "GPT-5",
    limit: 128000,
    icon: logo("/decision-card/openai.svg", "var(--kcm-strong)"),
  },
];
const stripe = logo("/permission-request/stripe.svg");
const tools: [string, ReactNode][] = [
  ["GitHub", <GithubIcon key="github" />],
  ["终端", <SquareTerminal key="terminal" />],
  ["搜索", <Search key="search" />],
  ["读取文件", <File key="file" />],
  ["编辑文件", <Pencil key="edit" />],
  ["浏览器", <Globe key="globe" />],
  [
    "Vercel",
    <svg key="vercel" viewBox="0 0 16 16">
      <path d="M8 1 16 15H0Z" fill="currentColor" />
    </svg>,
  ],
  ["Sentry", logo("/context-map/sentry.svg", "currentColor")],
  ["Stripe", stripe],
  ["Slack", logo("/command-menu/slack.svg")],
  ["Datadog", logo("/context-map/datadog.svg", "#774aa4")],
  ["PostHog", logo("/context-map/posthog.svg", "currentColor")],
];

type Step = [
  at: number,
  id: string,
  kind: ContextBlock["kind"],
  label: string,
  amount: number,
  detail?: string,
  icon?: ReactNode,
];
function scenario(
  base: number[],
  steps: Step[],
  drop: string[],
  summary: number,
  support = false,
) {
  const initial: ContextBlock[] = [
    {
      id: "system",
      kind: "system",
      tokens: base[0],
      label: "系统提示词",
      detail: support ? "客服分流规则与权限" : "编码助手指令与仓库规范",
    },
    {
      id: "tools",
      kind: "tools",
      tokens: base[1],
      label: "工具定义",
      items: (support ? tools.slice(5) : tools).map(([label, icon]) => ({
        label,
        icon,
      })),
    },
    {
      id: "memory",
      kind: "memory",
      tokens: base[2],
      label: support ? "客服手册" : "仓库记忆",
      detail: support ? "退款与工单升级流程" : "此前对话中记录的代码库笔记",
    },
  ];
  const before = initial.concat(
    steps.map(([, id, kind, label, tokens, detail, icon]) => ({
      id,
      kind,
      label,
      tokens,
      detail,
      icon,
    })),
  );
  const summarized = before
    .filter(
      (b) => (b.kind === "chat" || b.kind === "result") && !drop.includes(b.id),
    )
    .map((b) => b.id);
  const compaction: ContextCompaction = {
    before,
    summarized,
    dropped: drop,
    summary: "summary",
  };
  return { before, steps, compaction, summary };
}
const runs = [
  scenario(
    [6200, 14800, 9400],
    [
      [0.35, "spec", "file", "checkout.spec.ts", 8200, "读取于 0:09"],
      [1.85, "payment", "file", "payment.ts", 17600, "读取于 0:17"],
      [0.45, "chat", "chat", "对话", 42900, "与助手的 41 轮对话"],
      [3.9, "test", "result", "测试运行 · 20×", 22400, "18 次通过，2 次失败"],
      [
        5.25,
        "stripe",
        "file",
        "stripe.ts (mock)",
        11800,
        "支付接口模拟数据",
        stripe,
      ],
      [6.8, "search", "result", "搜索结果", 15600, "查找支付回调与重试逻辑"],
      [8.35, "receipt", "file", "receipt.tsx", 23800, "读取于 1:04"],
      [10.65, "retest", "result", "测试运行 · 20×", 21200, "20 次全部通过"],
    ],
    ["search"],
    8600,
  ),
  scenario(
    [5200, 9800, 7400],
    [
      [0.8, "api", "file", "src/api/", 62000, "读取 38 个文件 · 0:12"],
      [1.2, "chat", "chat", "对话", 34000, "梳理模块之间的依赖关系"],
      [2.4, "billing", "file", "src/billing/", 88000, "计费模块"],
      [3.8, "search", "result", "搜索结果", 38000, "入口与调用位置"],
      [5.4, "web", "file", "src/web/", 104000, "前端页面与路由"],
      [7.6, "ui", "file", "packages/ui/", 71000, "共享界面组件"],
      [9.8, "deps", "result", "依赖图谱", 46000, "跨包引用分析"],
    ],
    ["search"],
    9200,
  ),
  scenario(
    [4800, 11200, 6400],
    [
      [
        0.8,
        "refund",
        "file",
        "退款政策",
        12400,
        "来自 Notion · 0:06",
        logo("/command-menu/notion.svg"),
      ],
      [1.1, "chat", "chat", "对话", 28000, "核对重复扣款记录"],
      [
        2.4,
        "ticket",
        "result",
        "工单 #4821",
        9200,
        "重复扣款",
        logo("/context-map/zendesk.svg", "var(--kcm-ink)"),
      ],
      [4, "charges", "result", "Stripe 扣款", 14600, "最近 30 天", stripe],
      [
        5.9,
        "customer",
        "result",
        "HubSpot 联系人",
        8800,
        "客户资料",
        logo("/context-map/hubspot.svg", "#ff7a59"),
      ],
      [7.6, "history", "result", "订单历史", 10600, "最近 6 笔订单"],
      [
        9.6,
        "ticket2",
        "result",
        "工单 #4830",
        16400,
        "退款进度",
        logo("/context-map/zendesk.svg", "var(--kcm-ink)"),
      ],
    ],
    ["history"],
    6500,
    true,
  ),
];
function frame(run: (typeof runs)[number], t: number) {
  const squeeze = Math.min(1, Math.max(0, (t - 14) / 1.2));
  const factor = 1 - squeeze * squeeze * (3 - 2 * squeeze);
  const blocks = run.before.flatMap((b, i) => {
    const step = run.steps[i - 3];
    if (!step) return [b];
    const progress = Math.min(
      1,
      Math.max(0, (t - step[0]) / (b.kind === "chat" ? 14 - step[0] : 0.46)),
    );
    const tokens = Math.round(
      b.tokens * progress * (b.kind === "file" ? 1 : factor),
    );
    return tokens ? [{ ...b, tokens }] : [];
  });
  if (squeeze > 0)
    blocks.push({
      id: "summary",
      label: "摘要",
      kind: "summary",
      tokens: Math.round(run.summary * (1 - factor)),
      detail: "此前的对话与工具结果",
    });
  if (t >= 15.7)
    blocks.push({
      id: "next",
      label: "对话",
      kind: "chat",
      tokens: Math.round((t - 15.7) * 1400 + 800),
    });
  return blocks;
}
export function ContextMapDemo() {
  const root = useRef<HTMLDivElement>(null);
  const visible = useInView(root);
  const [index, setIndex] = useState(0);
  const [time, setTime] = useState(0);
  const [view, setView] = useState<"before" | "after">();
  useEffect(() => {
    if (!visible) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const delta = Math.min(0.2, (now - last) / 1000);
      last = now;
      setTime((t) => (t + delta) % 24);
    }, 60);
    return () => clearInterval(timer);
  }, [visible]);
  const run = runs[index];
  if (time < 15.7 && view) setView(undefined);
  return (
    <div ref={root} className="kcm-demo">
      <KalosContextMap
        agents={agents}
        agent={agents[index].id}
        limit={agents[index].limit}
        onAgentChange={(id) => {
          setIndex(agents.findIndex((a) => a.id === id));
          setTime(0);
        }}
        blocks={frame(run, time)}
        status={time >= 13.9 && time < 15.7 ? "正在压缩" : undefined}
        compaction={time >= 15.7 ? run.compaction : null}
        view={view ?? (time >= 17 && time < 20.6 ? "before" : "after")}
        onViewChange={setView}
      />
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-context-map">
      <ContextMapDemo />
    </div>
  );
}
