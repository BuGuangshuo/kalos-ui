"use client";

import { useEffect, useEffectEvent, useState, type CSSProperties } from "react";
import { AppShell, ChatFrame, Skel, useFrame, type NavItem } from "../ai-chat-shell/app-shell";
import { ShellMenu } from "../ai-chat-shell/menu";
import { Icon } from "../ai-chat-shell/icons";
import { useTemplateMode } from "../template-mode-context";
import { cases, latest, model, versions } from "./data";
import { Metrics, Trend } from "./overview";
import { PromptReview, ReviewSkeleton } from "./review";
import { TestCases, type Filter } from "./cases";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "../ai-chat-shell/tokens.css";
import "../ai-chat-shell/shell.css";
import "../ai-chat-shell/menu.css";
import "../ai-chat-shell/command.css";
import "../ai-chat-shell/side-cards.css";
import "./tokens.css";
import "./screen.css";
import "./overview.css";
import "./review.css";
import "./cases.css";

const navigation: NavItem[] = [
  { label: "首页", icon: "home" },
  { label: "对话", icon: "chat" },
  { label: "评测", icon: "evalFlask", count: 3 },
  { label: "数据集", icon: "database" },
  { label: "数据分析", icon: "analytics" },
];
const prompts: NavItem[] = [
  { label: "客服回复", icon: "mail" },
  { label: "工单分流", icon: "ticket" },
  { label: "退款审核", icon: "refund" },
  { label: "新手引导", icon: "userAdd" },
];

export type DashboardMixBProps = {
  workspace?: string;
  user?: { name: string; initials: string; email?: string };
  mode?: "data" | "loading" | "empty";
  onNavigate?: (label: string) => void | false;
  onAddCase?: () => void;
};

function Evaluation({ workspace = "Acme", mode, onAddCase }: DashboardMixBProps) {
  const { notify } = useFrame();
  const empty = mode === "empty";
  const loading = mode === "loading";
  const [menuOpen, setMenuOpen] = useState(false);
  const [version, setVersion] = useState(empty ? 0 : latest);
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState<number | null>(1);
  const [completed, setCompleted] = useState<number | null>(null);
  const running = completed !== null && completed < cases.length;
  const count = completed ?? cases.length;
  const lastRun = empty ? "尚未运行" : completed === null ? "上次运行于 2 小时前" : "刚刚运行";
  const current = version === latest || empty;
  const options = empty ? [versions[0]] : versions.slice(-6).reverse();

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setCompleted(previous => Math.min(cases.length, (previous ?? 0) + 1));
    }, 208);
    return () => clearInterval(timer);
  }, [running]);

  const announce = useEffectEvent(() => notify(`评测完成 · ${cases.length} 条用例，通过率 ${versions[latest].rate}%`));
  useEffect(() => {
    if (completed === cases.length) announce();
  }, [completed]);

  return <div className="mb-screen" aria-busy={loading}>
    <header className="mb-head">
      <div className="mb-title">
        <h1><span>评测</span><i>/</i><b>客服回复提示词</b></h1>
        {loading ? (
          <span className="mb-chip mb-version-loading"><Skel width={56} height={8} /><Icon name="chevronDown" size={13} /></span>
        ) : (
          <ShellMenu title="版本" open={menuOpen} onOpenChange={setMenuOpen} className="mb-versions" trigger={
            <button type="button" className="mb-chip">
              {versions[version].label}{current && <span>当前</span>}
              <Icon name="chevronDown" size={13} />
            </button>
          } items={options.map(({ label, date, rate }, i) => {
            const index = empty ? 0 : latest - i;
            return {
              label, description: `${i === 0 ? "当前" : date} · 通过率 ${empty ? 0 : rate}%`, icon: "commit",
              checked: version === index, onSelect: () => { setVersion(index); setMenuOpen(false); },
            };
          })} />
        )}
        <span className="mb-chip"><Icon name="cpu" size={14} /><code>{model}</code></span>
      </div>
      <div className="mb-actions">
        {!loading && <span>{running ? `正在运行 ${count + 1} / ${cases.length}…` : lastRun}</span>}
        <button type="button" className="mb-primary mb-run" disabled={empty || loading || running} aria-busy={running}
          onClick={() => { setFilter("all"); setPage(null); setCompleted(0); }}>
          {!running && <Icon name="run" size={14} />}
          <span key={String(running)}>{running ? "运行中" : "运行评测"}</span>
        </button>
      </div>
      <div className="mb-progress" aria-hidden={!running} role="progressbar" aria-label="评测进度"
        aria-valuemin={0} aria-valuemax={cases.length} aria-valuenow={count}>
        <i style={{ "--progress": `${count * 100 / cases.length}%` } as CSSProperties} />
      </div>
    </header>
    <div className="mb-content" data-empty={empty || undefined}>
      {!empty && <>
        <Metrics version={version} completed={count} loading={loading} />
        <Trend version={version} loading={loading} />
        {loading ? <ReviewSkeleton /> : <PromptReview workspace={workspace} />}
      </>}
      <TestCases loading={loading} empty={empty} filter={filter} completed={count}
        page={page} onPageChange={setPage} onSelect={value => { setFilter(value); setPage(1); }}
        onAdd={onAddCase ?? (() => notify("已模拟添加测试用例"))} />
    </div>
  </div>;
}

function Dashboard({ user, workspace, onNavigate, ...props }: DashboardMixBProps) {
  const { notify } = useFrame();
  return <AppShell workspace={workspace} user={user} nav={navigation} navGroup={{ label: "提示词", items: prompts }}
    active="评测" onNavigate={label => {
      if (onNavigate && onNavigate(label) !== false) return;
      if (label !== "评测" && label !== "客服回复") notify(`当前预览未连接“${label}”`);
    }}>
    <Evaluation key={props.mode} workspace={workspace} {...props} />
  </AppShell>;
}

export function KalosDashboardMixB(props: DashboardMixBProps = {}) {
  const { mode } = useTemplateMode();
  return <ChatFrame className="mixb">
    <Dashboard {...props} mode={props.mode ?? (mode === "loading" || mode === "empty" ? mode : "data")} />
  </ChatFrame>;
}
