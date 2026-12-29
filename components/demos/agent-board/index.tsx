"use client";

import "../surface.css";
import "./styles.css";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { AIToolIcon } from "@/components/ai-tool-icons";
import { GithubIcon } from "@/components/demos/brand-icons";
import {
  KalosAgentBoard,
  type BoardUpdate,
} from "@/registry/kalos/kalos-agent-board";

function Bot({ red = false }: { red?: boolean }) {
  return (
    <svg viewBox="0 0 20 20">
      <circle
        cx="10"
        cy="10"
        r={red ? 7.5 : 8.8}
        fill={red ? "#ff2549" : "#995aff"}
      />
      <path
        d="M6 8l1.6 2.5M9.5 6.5l1.5 3"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
const agents = [
  {
    id: "claude",
    name: "Claude Code",
    tone: "var(--kab-orange)",
    logo: (
      <span style={{ color: "#e87550" }}>
        <AIToolIcon tool="claude" />
      </span>
    ),
  },
  { id: "kenny", name: "Kenny", tone: "var(--kab-purple)", logo: <Bot /> },
  {
    id: "codex",
    name: "Codex",
    tone: "var(--kab-blue)",
    logo: <AIToolIcon tool="codex" />,
  },
  { id: "keith", name: "Keith", tone: "var(--kab-pink)", logo: <Bot red /> },
];
const projects = [
  {
    id: "support",
    name: "客服收件箱",
    source: "Intercom",
    logo: (
      <svg viewBox="0 0 20 20">
        <rect width="20" height="20" rx="5" fill="#1f8fff" />
        <path
          stroke="white"
          fill="none"
          strokeLinecap="round"
          d="M5 7v4m2.5-5v6M10 5v7.5M12.5 6v6M15 7v4M5 13q5 4 10 0"
        />
      </svg>
    ),
  },
  {
    id: "billing",
    name: "billing-api",
    source: "GitHub",
    logo: <GithubIcon />,
  },
  {
    id: "welcome",
    name: "新手引导",
    source: "Linear",
    logo: (
      <svg viewBox="0 0 20 20" fill="#5e6ad2">
        <path d="M.05 9a10 10 0 0 1 .72-2.85l13.08 13.08A10 10 0 0 1 11 20ZM1.4 4.9A10 10 0 0 1 3 2.9l14.1 14.1a10 10 0 0 1-2 1.6ZM4 2A10 10 0 0 1 18 16ZM0 11l9 9a10 10 0 0 1-9-9" />
      </svg>
    ),
  },
  {
    id: "design",
    name: "设计系统",
    source: "Figma",
    logo: (
      <svg viewBox="0 0 20 20">
        <image href="/collaboration-stream/figma.svg" width="20" height="20" />
      </svg>
    ),
  },
];
const outputs = [
  { id: "replies", name: "回复" },
  { id: "prs", name: "合并请求" },
  { id: "tickets", name: "工单" },
  { id: "docs", name: "文档" },
];
const events: [number, string, string, string, string, string][] = [
  [0, "codex", "billing", "补充付款接口测试", "prs", "#599"],
  [0, "kenny", "welcome", "整理新手引导反馈", "tickets", "ENG-212"],
  [0, "keith", "design", "记录按钮的新设计变量", "docs", "Button"],
  [0, "keith", "welcome", "重写欢迎页清单", "docs", "Welcome"],
  [0, "claude", "support", "回复了 14 条账单咨询", "replies", "#4812"],
  [0, "claude", "billing", "编写 Stripe v2 迁移脚本", "prs", "#601"],
  [
    1800,
    "kenny",
    "welcome",
    "将 ENG-212 拆分为 3 个子任务",
    "tickets",
    "ENG-215",
  ],
  [3500, "claude", "support", "解答了 6 个退款问题", "replies", "#4830"],
  [5200, "claude", "billing", "回填 2,184 张发票", "prs", "#603"],
  [6900, "codex", "support", "修复退款快捷回复", "prs", "#602"],
  [8600, "keith", "design", "为卡片文档添加深色模式", "docs", "Card"],
  [10300, "codex", "design", "提交 #604，重命名颜色变量", "prs", "#604"],
  [12000, "claude", "billing", "合并已确认的 #603", "prs", "#603"],
  [
    13700,
    "kenny",
    "support",
    "为 9 条工单添加新手引导标签",
    "tickets",
    "ENG-219",
  ],
  [15400, "codex", "welcome", "修复邀请邮件中的链接", "prs", "#606"],
  [17100, "keith", "billing", "撰写 v3.2 更新日志", "docs", "v3.2"],
];
const timeline = Array.from(
  new Set([
    0,
    6300,
    ...events
      .filter(([at]) => at)
      .flatMap(([at]) => [at, at + 4300])
      .filter((t) => t < 18700),
  ]),
).sort((a, b) => a - b);

export function AgentBoardDemo() {
  const root = useRef<HTMLDivElement>(null);
  const visible = useInView(root);
  const [cycle, setCycle] = useState(0);
  const [tick, setTick] = useState(0);
  const [reviewed, setReviewed] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  useEffect(() => {
    if (!visible) return;
    let timer: number;
    function advance(i: number) {
      if (i === 0) {
        setReviewed(false);
        setCycle((n) => n + 1);
      }
      setTick(timeline[i]);
      timer = window.setTimeout(
        () => advance((i + 1) % timeline.length),
        (timeline[i + 1] ?? 18700) - timeline[i],
      );
    }
    advance(0);
    return () => window.clearTimeout(timer);
  }, [visible]);
  const updates: BoardUpdate[] = events.flatMap(
    ([at, agent, project, text, output, ref], i) =>
      at && tick < at
        ? []
        : [
            {
              id: at ? cycle + "-" + i : String(i),
              agent,
              project,
              text,
              output,
              ref,
            },
          ],
  );
  const needs = tick >= 6300 && tick < 12000 && !reviewed;
  return (
    <div
      ref={root}
      className="kab-demo"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setSelected(null);
          setHover(null);
        }
      }}
      onClick={(e) => {
        if (!(e.target as Element).closest("button")) setSelected(null);
      }}
    >
      <KalosAgentBoard
        agents={agents.map((a) => ({
          ...a,
          status: events.some(
            ([at, id]) =>
              at > 0 && id === a.id && tick >= at && tick < at + 4300,
          )
            ? "working"
            : "idle",
        }))}
        projects={projects.map((p) =>
          needs && p.id === "billing"
            ? { ...p, needs: { agent: "claude", text: "确认 Stripe v2 迁移" } }
            : p,
        )}
        outputs={outputs}
        updates={updates}
        highlight={hover}
        selected={selected}
        onHighlight={setHover}
        onOpen={({ id }) => {
          setHover(null);
          setSelected((prev) => (prev === id ? null : id));
        }}
        onReview={() => {
          setReviewed(true);
          setHover(null);
        }}
      />
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-agent-board">
      <AgentBoardDemo />
    </div>
  );
}
