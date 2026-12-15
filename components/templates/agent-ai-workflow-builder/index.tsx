"use client";

import { useRef, useState } from "react";
import { AppShell, ChatFrame, useFrame, type NavItem } from "../ai-chat-shell/app-shell";
import type { Chat } from "../ai-chat-shell/chat-tree";
import { COMPOSER_FOLDERS } from "../ai-chat-shell/composer";
import { useTemplateMode } from "../template-mode-context";
import { example, title } from "./data";
import { clamp, Divider, useSize } from "./elements";
import { useRun, type RunMode } from "./run";
import { Canvas } from "./canvas";
import { Logs, Calendar } from "./logs";
import { Thread } from "./thread";
import "../ai-chat-shell/tokens.css";
import "../ai-chat-shell/shell.css";
import "../ai-chat-shell/menu.css";
import "../ai-chat-shell/command.css";
import "../ai-chat-shell/composer.css";
import "./screen.css";
import "./canvas.css";
import "./logs.css";

const navigation: NavItem[] = [
  { label: "新对话", icon: "pencil" }, { label: "文件夹", icon: "folder" }, { label: "集成", icon: "apps" },
];
const history: Chat[] = [
  { id: "launch", title: "Q3 发布文案", pinned: true, folder: COMPOSER_FOLDERS[0] },
  { id: "calendar", title, folder: COMPOSER_FOLDERS[0] },
  { id: "linen", title: "亚麻衬衫的广告开场", unread: true, folder: COMPOSER_FOLDERS[0] },
  { id: "budget", title: "Q3 各渠道预算分配", folder: COMPOSER_FOLDERS[0] },
  { id: "welcome", title: "新手引导邮件草稿" }, { id: "august", title: "八月内容日历" },
];

export type AgentAiWorkflowBuilderProps = {
  mode?: "data" | "empty" | "loading";
  prompt?: string;
  workspace?: string;
  chats?: Chat[];
  className?: string;
  onNavigate?: (label: string) => void;
  onPrompt?: (text: string) => void;
  onRun?: (mode: RunMode) => void;
  onPublish?: () => void;
  onResolve?: (block: string, action: string) => void;
};

type SessionProps = AgentAiWorkflowBuilderProps & { prompt: string; start: (prompt: string) => void };

function Session({ mode, prompt, start, onRun, onPrompt, onResolve, onPublish, onNavigate }: SessionProps) {
  const frame = useRef<HTMLDivElement>(null);
  const size = useSize(frame);
  const width = size.width || 1382, height = size.height || 882;
  const [chatSize, setChatSize] = useState<number | null>(null);
  const [logSize, setLogSize] = useState<number | null>(null);
  const [workflow, showWorkflow] = useState(false);
  const [sheet, showSheet] = useState(false);
  const phone = width < 760;
  const maxChat = Math.max(300, Math.min(width - 360, 560));
  const chat = clamp(chatSize ?? (width < 1060 ? 330 : 380), 300, maxChat);
  const workWidth = phone ? width : width - chat;
  const maxLogs = Math.max(120, height - (phone ? 52 : 0) - 180);
  const logs = clamp(logSize ?? (phone ? Math.round((height - 52) * .44) : 252), 120, maxLogs);
  const loading = mode === "loading";
  const run = useRun(!!prompt && !loading, onRun);
  const open = () => showSheet(true);
  return <div className="cw" ref={frame} data-phone={phone || undefined}>
    <h1 className="ac-sr">{prompt ? title : "新工作流"}</h1>
    {phone && <div className="cw-switch">
      <button type="button" aria-pressed={!workflow} onClick={() => showWorkflow(false)}>对话{run.waiting && <i aria-label="待确认" />}</button>
      <button type="button" aria-pressed={workflow} onClick={() => showWorkflow(true)}>工作流</button>
    </div>}
    <section className="cw-chat" aria-label="助手" style={{ width: phone ? "100%" : chat }} hidden={phone && workflow}>
      <Thread {...{ run, prompt, loading, start, open, onNavigate, onPrompt, onResolve }} />
      {!phone && <Divider label="调整对话宽度" min={300} max={maxChat} value={chat} onChange={setChatSize} />}
    </section>
    <section aria-label="工作流" className="cw-work" inert={phone && !workflow}
      style={{ gridTemplateRows: `minmax(0, 1fr) ${run.collapsed ? 40 : logs}px` }}>
      <Canvas {...{ run, loading, onPublish }} />
      <div className="cw-dock">
        {!run.collapsed && <Divider horizontal label="调整日志高度" min={120} max={maxLogs} value={logs} onChange={setLogSize} />}
        <Logs {...{ run, loading, open }} visible={!phone || workflow} narrow={workWidth < 620} />
      </div>
    </section>
    {sheet && <Calendar updated={run.updated} close={() => showSheet(false)} />}
  </div>;
}

function Builder({ workspace = "Northwind", chats = history, ...props }: AgentAiWorkflowBuilderProps) {
  const { notify } = useFrame();
  const [session, setSession] = useState({ prompt: props.mode === "empty" ? "" : props.prompt ?? example, key: 0 });
  const start = (prompt: string) => setSession(prev => ({ prompt, key: prev.key + 1 }));
  function navigate(label: string) {
    props.onNavigate?.(label);
    if (label === "新对话") start("");
    else if (label === title) start(example);
    else if (!props.onNavigate) notify(label);
  }
  return <AppShell workspace={workspace} defaultCollapsed projects={COMPOSER_FOLDERS} chats={chats} nav={navigation}
    active={session.prompt ? title : "新对话"} sideCards={false} onNavigate={navigate}>
    <Session {...props} key={session.key} prompt={session.prompt} start={start} onNavigate={navigate} />
  </AppShell>;
}

export function KalosAgentAiWorkflowBuilder(props: AgentAiWorkflowBuilderProps = {}) {
  const preview = useTemplateMode();
  const mode = props.mode ?? (preview.mode === "empty" || preview.mode === "loading" ? preview.mode : "data");
  return <ChatFrame className={["cw-frame", props.className].filter(Boolean).join(" ")}>
    <Builder key={`${mode}-${props.prompt ?? example}`} {...props} mode={mode} />
  </ChatFrame>;
}
