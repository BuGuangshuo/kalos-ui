"use client";

import { useState } from "react";
import { AppShell, ChatFrame, type NavItem } from "../ai-chat-shell/app-shell";
import { useTemplateMode } from "../template-mode-context";
import type { FlowComment } from "./comments";
import type { Graph } from "./data";
import { Workflow } from "./workflow";
import type { StepResults } from "./run-panel";
import "../ai-chat-shell/tokens.css";
import "../ai-chat-shell/shell.css";
import "../ai-chat-shell/menu.css";
import "../ai-chat-shell/command.css";
import "./screen.css";
import "./controls.css";

const nav: NavItem[] = [
  { label: "工作流", icon: "workflow" }, { label: "运行记录", icon: "playCircle", count: 3 },
  { label: "模版", icon: "layoutTemplate" }, { label: "集成", icon: "plug" },
  { label: "变量", icon: "brackets" }, { label: "数据表", icon: "tableGrid" },
];
const group = {
  label: "工作区",
  items: [{ label: "知识库", icon: "book" }, { label: "设置", icon: "settings" }] satisfies NavItem[],
};

export type WorkflowProps = Partial<Graph> & {
  mode?: "data" | "loading" | "empty";
  workspace?: string;
  project?: string;
  branch?: string;
  user?: { name: string; initials?: string; email?: string };
  comments?: FlowComment[];
  stepResults?: StepResults;
  className?: string;
  onNavigate?: (label: string) => void;
  onChange?: (graph: Graph) => void;
  onPublish?: (branch: string, graph: Graph) => void;
};

export function KalosAgentWorkflowBuilder({ workspace = "Northwind", user, className, ...props }: WorkflowProps = {}) {
  const preview = useTemplateMode();
  const mode = props.mode ?? (preview.mode === "loading" || preview.mode === "empty" ? preview.mode : "data");
  const [navigation, setNavigation] = useState({ page: "工作流", revision: 0 });
  const navigate = (page: string) => {
    if (props.onNavigate) props.onNavigate(page);
    else setNavigation(prev => ({ page, revision: prev.revision + 1 }));
  };
  const account = user && {
    ...user, initials: user.initials || user.name.split(/\s+/).map(word => word[0]).join("").slice(0, 2).toUpperCase(),
  };
  return <ChatFrame className={["wf-frame", className].filter(Boolean).join(" ")}>
    <AppShell workspace={workspace} workspaceMeta="团队 · 12 位成员" user={account}
      nav={nav} navGroup={group} active={navigation.page} onNavigate={navigate} sideCards={false}>
      <Workflow key={mode} {...props} mode={mode} user={account} workspace={workspace}
        navigation={navigation} onNavigate={navigate} />
    </AppShell>
  </ChatFrame>;
}
