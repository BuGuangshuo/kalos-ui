"use client";

import { useEffect, useState } from "react";
import { AppShell, ChatFrame, type NavItem } from "../ai-chat-shell/app-shell";
import { useWorkArea } from "../ai-chat-shell/workspace";
import { useTemplateMode } from "../template-mode-context";
import { CreateAgent } from "./create";
import { initialAgents, type Agent } from "./data";
import { AgentDetail } from "./detail";
import { AgentRoster } from "./roster";
import { Icon } from "../ai-chat-shell/icons";
import "../ai-chat-shell/tokens.css";
import "../ai-chat-shell/shell.css";
import "../ai-chat-shell/menu.css";
import "../ai-chat-shell/command.css";
import "../ai-chat-shell/workspace.css";
import "./screen.css";

const pageNames: Record<string, string> = {
  "智能体": "Agents",
  "权限": "Permissions",
  "对话": "Thread",
  "收件箱": "Inbox",
  "任务": "Tasks",
  "记忆": "Memory",
  "计划任务": "Schedules",
  "动态": "Activity",
  "用量": "Usage",
  "设置": "Settings",
};

const navigation: NavItem[] = [
  { label: "对话", icon: "chat" },
  { label: "收件箱", icon: "inbox" },
  { label: "智能体", icon: "users" },
  { label: "任务", icon: "checklist" },
  { label: "记忆", icon: "brain" },
  { label: "Skills", icon: "sparkles" },
];
const workspace = {
  label: "工作区",
  items: [
    { label: "计划任务", icon: "calendar" },
    { label: "动态", icon: "note" },
    { label: "用量", icon: "chartColumn" },
    { label: "权限", icon: "shield" },
    { label: "设置", icon: "settings" },
  ] satisfies NavItem[],
};

const liveUpdates: Record<string, { offset: number; steps: string[] }> = {
  builder: { offset: 2, steps: ["正在核对 48,210 行数据", "正在撰写迁移摘要"] },
  reviewer: { offset: 1, steps: ["正在运行测试", "正在批准 PR #482"] },
  writer: { offset: 0, steps: ["正在调整品牌文风", "正在将草稿发给 Priya"] },
};

const emptyMessages: Record<string, string> = {
  对话: "暂无消息",
  收件箱: "收件箱为空",
  任务: "暂无任务",
  记忆: "暂无记忆",
  Skills: "尚未添加技能",
  计划任务: "暂无计划任务",
  动态: "暂无近期动态",
  用量: "暂无用量数据",
  权限: "尚未配置权限",
  设置: "尚未配置工作区",
};

type Mode = "data" | "loading" | "empty";
type AgentScreenProps = {
  mode?: Mode;
  agents?: Agent[];
  onNavigate?: (page: string) => void;
  onMessage?: (agent: Agent) => void;
  onPause?: (agent: Agent, paused: boolean) => void;
  onCreate?: (agent: Agent) => void;
};

function AgentsScreen({ mode, agents: seed = initialAgents, onNavigate, onMessage, onPause, onCreate }: AgentScreenProps) {
  const [created, setCreated] = useState<Agent[]>([]);
  const [statusChanges, setStatusChanges] = useState<Record<string, Pick<Agent, "status" | "lastRun">>>({});
  const [selectedId, setSelectedId] = useState<string | null>(mode === "empty" ? null : seed[0]?.id ?? null);
  const [page, setPage] = useState("智能体");
  const [creating, setCreating] = useState(false);
  const [tick, setTick] = useState(0);
  const live = page === "智能体" && seed === initialAgents && mode === "data";
  useEffect(() => {
    if (!live) return;
    const timer = window.setInterval(() => setTick(previous => previous + 1), 2600);
    return () => window.clearInterval(timer);
  }, [live]);
  const agents = [...created, ...(mode === "empty" ? [] : seed)].map(agent => {
    if (statusChanges[agent.id]) return { ...agent, ...statusChanges[agent.id] };
    const sequence = live && liveUpdates[agent.id];
    if (!sequence || agent.status !== "working") return agent;
    const step = Math.floor((tick + sequence.offset) / 3) % 3;
    return step ? { ...agent, doing: sequence.steps[step - 1] } : agent;
  });
  const selected = agents.find(agent => agent.id === selectedId) ?? null;
  const navigate = (label: string) => {
    if (onNavigate) onNavigate(pageNames[label] ?? label);
    else setPage(label);
  };
  const area = useWorkArea({
    pages: [{
      id: "agent",
      title: mode === "loading" ? "加载中" : selected?.name ?? "智能体",
      icon: "users",
      content: <AgentDetail agent={selected} loading={mode === "loading"} onNavigate={navigate}
        onMessage={agent => onMessage ? onMessage(agent) : navigate("对话")}
        onPause={agent => {
          const paused = agent.status !== "paused";
          setStatusChanges(changes => ({ ...changes, [agent.id]: { status: paused ? "paused" : "idle", lastRun: "刚刚" } }));
          onPause?.(agent, paused);
        }}
      />,
    }],
    initialTabs: ["agent"],
  });
  const select = (agent: Agent) => {
    setSelectedId(agent.id);
    setPage("智能体");
    area.show("agent");
  };
  return <>
    <AppShell workspace="Fieldwork" nav={navigation} navGroup={workspace} active={page}
      onNavigate={navigate} sideCards={false} workArea={page === "智能体" ? { ...area, reset: () => area.show("agent") } : undefined}
      panelTitle="智能体详情">
      {page === "智能体" ? (
        <AgentRoster agents={agents} selectedId={area.tabs.length ? selected?.id ?? null : null} newId={created[0]?.id ?? null}
          loading={mode === "loading"} onSelect={select} onCreate={() => setCreating(true)} />
      ) : (
        <div className="agr-empty ag-nav-empty" aria-label={page}>
          <span className="agr-empty-icon"><Icon name={navigation.find(item => item.label === page)?.icon ?? workspace.items.find(item => item.label === page)?.icon ?? "inbox"} size={22} /></span>
          <b>{emptyMessages[page] ?? "暂无内容"}</b>
          <button type="button" onClick={() => navigate("智能体")}><Icon name="back" size={14} />返回智能体列表</button>
        </div>
      )}
    </AppShell>
    <CreateAgent open={creating} onClose={() => setCreating(false)} onCreate={agent => {
      setCreated(previous => [agent, ...previous]);
      setCreating(false);
      select(agent);
      onCreate?.(agent);
    }} />
  </>;
}

export function KalosDashboardCard(props: AgentScreenProps = {}) {
  const preview = useTemplateMode();
  const mode = props.mode ?? (preview.mode === "loading" || preview.mode === "empty" ? preview.mode : "data");
  return <ChatFrame className="ag-screen">
    <AgentsScreen key={mode} {...props} mode={mode} />
  </ChatFrame>;
}
