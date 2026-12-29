"use client";

import "../surface.css";
import "./styles.css";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { GithubIcon } from "@/components/demos/brand-icons";
import {
  KalosMemoryGraph,
  type Memory,
  type MemoryTool,
} from "@/registry/kalos/kalos-memory-graph";
const github = {
  name: "GitHub",
  logo: (
    <span style={{ color: "var(--kmg-strong)" }}>
      <GithubIcon />
    </span>
  ),
};
const vercel = {
  name: "Vercel",
  logo: (
    <svg viewBox="0 0 16 16">
      <path fill="var(--kmg-strong)" d="M8 1 16 15H0Z" />
    </svg>
  ),
};
const linear = {
  name: "Linear",
  logo: (
    <svg viewBox="0 0 16 16">
      <circle cx="8" cy="8" r="7.8" fill="#5e6ad2" />
      <path
        d="M1 2l13 13M0 5l10 10M0 9l6 6"
        stroke="var(--kmg-card)"
        strokeWidth="1.1"
      />
    </svg>
  ),
};
const notion = {
  name: "Notion",
  logo: (
    <svg viewBox="0 0 16 16" fill="var(--kmg-strong)">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        d="M1 1.8 11.8 1 15 3v11l-11 .8-3-2ZM1 2l3 2 11-1M4 4v11"
      />
      <path d="M5 5h2.6l4 5V5.7h-1V5l3-.4v.7l-.9.3v7h-1.5L7 7v5h1v.7l-3 .2v-.7l1-.2V6l-1-.3Z" />
    </svg>
  ),
};
const logo = (file: string) => (
  <span style={{ background: `url(${file}) center/contain no-repeat` }} />
);
const figma = logo("/collaboration-stream/figma.svg");
const now = Date.UTC(2026, 10, 15, 12),
  hour = 3600000,
  day = 24 * hour;
const initial: MemoryTool[] = [
  {
    ...github,
    id: "github",
    access: "读写",
    scope: "lumen/web",
    note: "已创建 PR #482",
    used: now - 42 * 60000,
    calls: 318,
  },
  {
    ...linear,
    id: "linear",
    access: "读取",
    scope: "改版",
    note: "已列出改版任务",
    used: now - 3 * hour,
    calls: 72,
  },
  {
    ...notion,
    id: "notion",
    access: "读取",
    scope: "设计知识库",
    note: "已阅读站会记录",
    used: now - day,
    calls: 96,
  },
  {
    id: "figma",
    name: "Figma",
    logo: figma,
    access: "读取",
    scope: "Lumen 文件",
    note: "已查看最新设计稿",
    used: now - 5 * hour,
    calls: 24,
  },
  {
    ...vercel,
    id: "vercel",
    access: "部署",
    scope: "预览环境",
    note: "已部署预览版本",
    used: now - day * 2,
    calls: 18,
  },
];
const catalog: MemoryTool[] = [
  {
    id: "slack",
    name: "Slack",
    logo: logo("/command-menu/slack.svg"),
    access: "读取",
    scope: "#redesign",
  },
  {
    id: "gmail",
    name: "Gmail",
    logo: logo("/permission-request/gmail.svg"),
    access: "读取",
    scope: "收件箱",
  },
  {
    id: "drive",
    name: "Google Drive",
    logo: (
      <svg viewBox="0 0 16 14">
        <path fill="#00ac47" d="M5.5 0h5L3 13H2L0 9Z" />
        <path fill="#ffba00" d="M5.5 0h5L16 9l-2 4h-1Z" />
        <path fill="#2684fc" d="M0 9h16l-2.5 4.5h-11Z" />
        <path fill="#0066da" d="M0 9h5l-2.5 4.5Z" />
        <path fill="#ea4335" d="M11 9h5l-2.5 4.5Z" />
      </svg>
    ),
    access: "读取",
    scope: "Lumen",
  },
];
const samples: Memory[] = [
  {
    id: "short",
    text: "偏好简短回答",
    tag: "偏好",
    source: "曾两次提出这一要求",
    artifact: { name: "对话 · 反馈", kind: "chat" },
    learned: now - day * 71,
    uses: 63,
  },
  {
    id: "role",
    text: "Lumen 产品设计师",
    tag: "个人资料",
    source: "来自个人资料",
    artifact: { name: "maya-cv.pdf" },
    learned: now - day * 55,
    uses: 34,
  },
  {
    id: "date",
    text: "12月14日上线",
    tag: "日程",
    source: "来自启动会记录",
    via: "notion",
    artifact: { name: "kickoff-notes.docx" },
    related: ["budget"],
    learned: now - day * 40,
    uses: 17,
  },
  {
    id: "budget",
    text: "第四季度设计预算 €48k",
    tag: "预算",
    source: "来自预算表",
    artifact: { name: "budget-q4.xlsx" },
    learned: now - day * 19,
    uses: 8,
  },
  {
    id: "dark",
    text: "偏好深色设计稿",
    tag: "偏好",
    source: "最近三次都选了深色方案",
    artifact: { name: "redesign-drafts.fig", kind: "Figma", logo: figma },
    via: "figma",
    learned: now,
    uses: 0,
  },
  {
    id: "new-date",
    text: "12月11日上线",
    tag: "日程",
    source: "Lea 在今天的站会上调整了日期",
    artifact: { name: "standup-nov-14.md" },
    via: "notion",
    replaces: "date",
    related: ["budget"],
    learned: now,
    uses: 0,
  },
];
const beats = [0, 900, 2900, 3600, 4700, 5300, 7200, 8300, 9300, 11400, 14200];
export function MemoryGraphDemo() {
  const ref = useRef<HTMLDivElement>(null),
    visible = useInView(ref);
  const [played, setPlayed] = useState(false);
  const [step, setStep] = useState(0),
    [tools, setTools] = useState(initial),
    [memories, setMemories] = useState(samples);
  useEffect(() => {
    if (!visible) return;
    const wait = beats[step + 1] ?? 21000;
    const timer = setTimeout(() => {
      if (step === beats.length - 1) setPlayed(true);
      setStep(step === beats.length - 1 ? 3 : step + 1);
    }, wait - beats[step]);
    return () => clearTimeout(timer);
  }, [step, visible]);
  const using =
    step === 1
      ? ["linear"]
      : step === 3 || step === 4
        ? ["figma"]
        : step === 6 || step === 7
          ? ["notion"]
          : step === 9
            ? ["github"]
            : [];
  return (
    <div ref={ref} className="kmg-demo">
      <KalosMemoryGraph
        title="Agent智能体的记忆与工具"
        agent={{ id: "assistant", name: "Agent智能体", subtitle: "个人助理" }}
        now={now}
        memories={
          played
            ? memories
            : memories.filter(
                (m) =>
                  (m.id !== "dark" || step >= 4) &&
                  (m.id !== "new-date" || step >= 7),
              )
        }
        tools={tools}
        catalog={catalog}
        using={using}
        recalling={
          step === 1 ? ["short"] : step === 9 ? ["budget", "new-date"] : []
        }
        onToggle={(kind, id, enabled) => {
          if (kind === "tool")
            setTools((ts) =>
              ts.map((t) => (t.id === id ? { ...t, disabled: !enabled } : t)),
            );
          else
            setMemories((ms) =>
              ms.map((m) => (m.id === id ? { ...m, disabled: !enabled } : m)),
            );
        }}
        onForget={(m) => setMemories((ms) => ms.filter((v) => v.id !== m.id))}
        onAddTool={(t) => setTools((ts) => [...ts, { ...t, calls: 0 }])}
        onAddFiles={(files) => {
          const added = files.map((file) => ({
            id: crypto.randomUUID(),
            text: file.name,
            source: "手动添加",
            artifact: { name: file.name },
            learned: now,
            uses: 0,
          }));
          setMemories((ms) => [...ms, ...added]);
        }}
      />
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-memory-graph">
      <MemoryGraphDemo />
    </div>
  );
}
