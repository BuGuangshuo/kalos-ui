"use client";

import "../surface.css";
import { useEffect, useState } from "react";
import { BookOpen, CodeXml, Database, FlaskConical, Folder, Globe, SquareTerminal } from "lucide-react";
import { GithubIcon } from "@/components/demos/brand-icons";
import { StackBrandIcon } from "@/components/stack-brand-icons";
import { SlackMark, NotionMark } from "@/components/templates/dashboard-analytics/brand-icons";
import { KalosContextCompaction, type ContextEntry, type ContextApp } from "@/registry/kalos/kalos-context-compaction";

const apps: ContextApp[] = [
  { name: "GitHub", icon: <GithubIcon /> },
  { name: "Linear", icon: <StackBrandIcon name="Linear" /> },
  { name: "Vercel", tile: "#fff", color: "#000", icon: <StackBrandIcon name="Vercel" /> },
  { name: "终端", icon: <SquareTerminal /> },
  { name: "文件系统", icon: <Folder /> },
  { name: "代码搜索", icon: <CodeXml /> },
  { name: "测试运行器", icon: <FlaskConical /> },
  { name: "浏览器", icon: <Globe /> },
  { name: "Postgres", icon: <Database /> },
  {
    name: "Stripe",
    color: "#635bff",
    path: "M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.594-7.305h.003z",
  },
  { name: "Slack", icon: <SlackMark /> },
  { name: "Notion", tile: "#fff", icon: <NotionMark /> },
  { name: "Figma", icon: <StackBrandIcon name="Figma" /> },
  { name: "文档搜索", icon: <BookOpen /> },
];
const initial: ContextEntry[] = [
  { id: "system", kind: "system", label: "系统提示词", tokens: 3200 },
  { id: "tools", kind: "tools", label: "14 个工具", tokens: 9800, apps },
];
const script: ContextEntry[] = [
  { id: "request", kind: "user", label: "登录后不到一分钟就掉线了，帮我查一下", tokens: 400 },
  { id: "check", kind: "assistant", label: "我先对比登录和续期时的会话日志", tokens: 600 },
  { id: "search", kind: "tool", label: "search_logs · session.expired", tokens: 6200 },
  { id: "session", kind: "file", label: "src/auth/session.ts", tokens: 18400 },
  { id: "config", kind: "tool", label: "read_file · auth.config.ts", tokens: 14100 },
  { id: "reason", kind: "assistant", label: "配置是 8 小时，续期后却只剩 29 秒", tokens: 1200 },
  { id: "spec", kind: "file", label: "tests/auth/refresh.test.ts", tokens: 22600 },
  { id: "fail", kind: "tool", label: "run_tests · 会话续期超时", tokens: 26300 },
  { id: "ttl", kind: "assistant", label: "缓存接口要毫秒，续期时传的是秒", tokens: 900 },
  { id: "file", kind: "file", label: "src/cache/session-store.ts", tokens: 19800 },
  { id: "edit", kind: "tool", label: "edit_file · session-store.ts", tokens: 8700 },
  { id: "pass", kind: "tool", label: "run_tests · 16 项回归测试通过", tokens: 27400 },
  { id: "fixed", kind: "assistant", label: "已统一换算成毫秒，续期后能保持 8 小时", tokens: 1100 },
  { id: "next", kind: "user", label: "能加个测试，防止以后再出现吗？", tokens: 300 },
  { id: "clock", kind: "assistant", label: "我会模拟时间推进，检查第 8 小时前后的状态", tokens: 700 },
  { id: "expiry", kind: "file", label: "tests/auth/expiry.test.ts", tokens: 12200 },
];
type Playback = { entries: ContextEntry[]; step: number; pending: string[] };
const start: Playback = { entries: initial, step: 0, pending: [] };
function compact(state: Playback) {
  const pending = state.entries.slice(2, -2).map((e) => e.id);
  return pending.length && !state.pending.length ? { ...state, pending } : state;
}
function advance(state: Playback): Playback {
  const { entries, step, pending } = state;
  if (pending.length) {
    const before = entries.slice(2, -2).reduce((n, e) => n + e.tokens, 0);
    const summary: ContextEntry = {
      id: "summary-" + step,
      kind: "summary",
      label: step >= 13 ? "摘要 · 已修复会话续期后提前失效的问题" : "摘要 · 排查登录后会话提前失效的问题",
      tokens: Math.min(before, Math.max(1200, Math.round(before * 0.0003) * 100)),
      replaces: pending,
    };
    return { entries: [...initial, summary, ...entries.slice(-2)], step, pending: [] };
  }
  if (entries.reduce((n, e) => n + e.tokens, 0) >= 160000 && step >= 13) return compact(state);
  if (step === script.length) return start;
  return { entries: [...entries, script[step]], step: step + 1, pending: [] };
}
export function ContextCompactionDemo() {
  const [state, setState] = useState(start);
  useEffect(() => {
    const delay = state.pending.length ? 1700 : state.step === script.length ? 3500 : state.step === 0 ? 950 : 620;
    const timer = setTimeout(() => setState(advance), delay);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <KalosContextCompaction
      title="Context"
      model="Claude Sonnet"
      limit={200000}
      entries={state.entries}
      compacting={state.pending}
      onCompact={() => setState(compact)}
    />
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-context-compaction">
      <ContextCompactionDemo />
    </div>
  );
}
