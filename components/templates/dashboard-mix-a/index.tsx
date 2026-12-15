"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import { AppShell, ChatFrame, useFrame, type NavItem } from "../ai-chat-shell/app-shell";
import { ShellMenu } from "../ai-chat-shell/menu";
import { Icon } from "../ai-chat-shell/icons";
import { useTemplateMode } from "../template-mode-context";
import { downloadUsage, periods, sampleUsage, type Period, type UsageModel } from "./data";
import { Usage } from "./usage";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "../ai-chat-shell/tokens.css";
import "../ai-chat-shell/shell.css";
import "../ai-chat-shell/menu.css";
import "../ai-chat-shell/command.css";
import "../ai-chat-shell/side-cards.css";
import "./tokens.css";
import "./screen.css";
import "./trend.css";

const navigation: NavItem[] = [
  { label: "概览", icon: "apps" },
  { label: "智能体", icon: "users" },
  { label: "模型用量", icon: "analytics" },
  { label: "运行记录", icon: "play" },
  { label: "工具", icon: "tools" },
];
const tabs = ["概览", "智能体", "模型", "运行记录", "工具"];
const projects = [
  { label: "Support Copilot", description: "6 个智能体 · 生产环境" },
  { label: "Research Desk", description: "4 个智能体 · 生产环境" },
  { label: "Sales Assistant", description: "3 个智能体 · 预发布环境" },
];

export type DashboardMixAProps = {
  workspace?: string;
  project?: string;
  mode?: "data" | "loading" | "empty";
  endDate?: string;
  /** Return daily token counts in chronological order, one entry per day. */
  models?: (days: Period, project: string) => UsageModel[];
  onNavigate?: (label: string) => void | false;
  onExport?: (days: Period, project: string) => void;
};

function Choices({ label, items, selected, onSelect, className, tabs = false }: {
  label: string;
  items: string[];
  selected: number;
  onSelect: (index: number) => void;
  className: string;
  tabs?: boolean;
}) {
  function move(event: KeyboardEvent<HTMLDivElement>) {
    const choices: Record<string, number> = {
      ArrowLeft: (selected - 1 + items.length) % items.length,
      ArrowRight: (selected + 1) % items.length,
      Home: 0, End: items.length - 1,
    };
    const next = choices[event.key];
    if (next === undefined) return;
    event.preventDefault();
    event.currentTarget.querySelectorAll("button")[next].focus();
    onSelect(next);
  }
  return <div className={className} role={tabs ? "tablist" : "radiogroup"} aria-label={label} onKeyDown={move}>
    {items.map((item, i) => <button type="button" key={item} role={tabs ? "tab" : "radio"}
      aria-checked={tabs ? undefined : selected === i} aria-selected={tabs ? selected === i : undefined}
      tabIndex={selected === i ? 0 : -1} onClick={() => onSelect(i)}>{item}</button>)}
  </div>;
}

function Analytics({ workspace = "Northwind", project = projects[0].label, models = sampleUsage, mode, onNavigate, onExport, endDate = "2026-11-25" }: DashboardMixAProps) {
  const { notify } = useFrame();
  const [current, setCurrent] = useState(project);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState(2);
  const [period, setPeriod] = useState(0);
  const days = periods[period].days;
  const rows = useMemo(() => mode === "data" ? models(days, current) : [], [models, days, current, mode]);
  const options = projects.some(item => item.label === project) ? projects : [{ label: project, description: "" }, ...projects];
  function navigate(label: string) {
    if (label === "模型用量") setTab(2);
    if (onNavigate && onNavigate(label) !== false) return;
    if (label !== "模型用量") notify(`当前预览仅包含模型用量，未连接“${label}”`);
  }
  function exportRows() {
    if (onExport) return onExport(days, current);
    if (!rows.length) return notify("暂无可导出的数据");
    downloadUsage(rows);
    notify("已下载 model-usage.csv");
  }

  return <AppShell workspace={workspace} nav={navigation} active="模型用量" onNavigate={navigate}>
    <div className="d02-content">
      <header>
        <h1>
          <ShellMenu open={open} onOpenChange={setOpen} className="d02-project-menu" trigger={
            <button type="button" className="d02-project">{current}<Icon name="chevronDown" size={14} /></button>
          } items={[
            ...options.map(item => ({ ...item, icon: "apps" as const, checked: current === item.label, onSelect: () => { setCurrent(item.label); setOpen(false); } })),
            { label: "新建项目", icon: "plus", divider: true, onSelect: () => navigate("新建项目") },
          ]} />
        </h1>
        <div className="d02-nav">
          <Choices tabs label={current + " 数据分析"} items={tabs} selected={tab} className="d02-tabs" onSelect={i => {
            setTab(i);
            if (i !== 2) notify(`“${tabs[i]}”为示例标签页，当前展示模型用量`);
          }} />
          <button type="button" className="d02-settings" onClick={() => navigate("项目设置")}><Icon name="settings" size={15} />设置</button>
        </div>
      </header>
      <div className="d02-bar">
        <Choices label="统计周期" items={periods.map(item => item.label)} selected={period} onSelect={setPeriod} className="d02-period" />
        <button type="button" className="d02-btn" onClick={exportRows}><Icon name="download" size={15} />导出</button>
        <button type="button" className="d02-btn" onClick={() => navigate("运行记录")}>运行记录<Icon name="arrowUpRight" size={14} /></button>
      </div>
      <Usage sample={models === sampleUsage} models={rows} loading={mode === "loading"} endDate={endDate} />
    </div>
  </AppShell>;
}

export function KalosDashboardMixA(props: DashboardMixAProps = {}) {
  const { mode } = useTemplateMode();
  return <ChatFrame className="d02">
    <Analytics {...props} mode={props.mode ?? (mode === "loading" || mode === "empty" ? mode : "data")} />
  </ChatFrame>;
}
