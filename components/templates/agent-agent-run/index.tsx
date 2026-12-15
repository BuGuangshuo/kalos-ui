"use client";

import { useRef, useState } from "react";
import { AppShell, ChatFrame, useFrame, type NavItem } from "../ai-chat-shell/app-shell";
import type { Chat } from "../ai-chat-shell/chat-tree";
import { COMPOSER_FOLDERS } from "../ai-chat-shell/composer";
import { useTemplateMode } from "../template-mode-context";
import { useSize } from "./camera";
import { Canvas } from "./canvas";
import { decisions, example, title, useRun, type Choice, type Owner } from "./run";
import { Thread } from "./thread";
import "../ai-chat-shell/tokens.css";
import "../ai-chat-shell/shell.css";
import "../ai-chat-shell/menu.css";
import "../ai-chat-shell/command.css";
import "../ai-chat-shell/composer.css";
import "./screen.css";
import "./canvas.css";

const navigation: NavItem[] = [
  { label: "新对话", icon: "pencil" }, { label: "文件夹", icon: "folder" }, { label: "集成", icon: "apps" },
];
const history: Chat[] = [
  { id: "launch", title: "Q3 发布文案", pinned: true, folder: COMPOSER_FOLDERS[0] },
  { id: "report", title, folder: COMPOSER_FOLDERS[0] },
  { id: "linen", title: "亚麻衬衫的广告开场", unread: true, folder: COMPOSER_FOLDERS[0] },
  { id: "budget", title: "Q3 各渠道预算分配", folder: COMPOSER_FOLDERS[0] },
  { id: "welcome", title: "新手引导邮件草稿" }, { id: "august", title: "八月内容日历" },
];

export type AgentAgentRunProps = {
  mode?: "data" | "empty" | "loading";
  prompt?: string;
  workspace?: string;
  chats?: Chat[];
  className?: string;
  onNavigate?: (label: string) => void;
  onPrompt?: (text: string) => void;
  onResolve?: (agent: Owner, block: string, action: Choice["id"]) => void;
};

type SessionProps = Pick<AgentAgentRunProps, "onResolve" | "onPrompt"> & {
  prompt: string; loading: boolean; start: (prompt: string) => void; navigate: (label: string) => void;
};

function Session({ prompt, loading, start, navigate, onPrompt, onResolve }: SessionProps) {
  const root = useRef<HTMLDivElement>(null);
  const { width } = useSize(root);
  const phone = width > 0 && width < 760;
  const [agents, showAgents] = useState(false);
  const [selected, select] = useState<number | null>(null);
  const state = useRun(!!prompt && !loading);
  const run = {
    ...state,
    answer(owner: Owner, choice: Choice) {
      state.answer(owner, choice);
      onResolve?.(owner, decisions[owner].id, choice.id);
    },
  };
  const send = (text: string) => { onPrompt?.(text); start(text); };
  return <div ref={root} className="ar" data-phone={phone || undefined}>
    <h1 className="ac-sr">{prompt ? title : "新对话"}</h1>
    {phone && <div className="ar-switch">
      <button type="button" aria-pressed={!agents} onClick={() => showAgents(false)}>对话</button>
      <button type="button" aria-pressed={agents} onClick={() => showAgents(true)}>智能体{run.waiting && <i aria-label="待处理" />}</button>
    </div>}
    <section className="ar-chat" aria-label="助手" hidden={phone && agents}>
      <Thread {...{ run, prompt, loading, send, navigate }} open={index => { select(index); showAgents(true); }} />
    </section>
    <section className="ar-work" aria-label="智能体画布" hidden={phone && !agents}>
      <Canvas {...{ run, prompt, loading, selected, select }} replay={() => start(prompt || example)} />
    </section>
  </div>;
}

function Workspace({ workspace = "Northwind", chats = history, mode, prompt = example, ...props }: AgentAgentRunProps) {
  const { notify } = useFrame();
  const [session, setSession] = useState({ text: mode === "empty" ? "" : prompt, id: 0 });
  const start = (text: string) => setSession(prev => ({ text, id: prev.id + 1 }));
  function navigate(label: string) {
    props.onNavigate?.(label);
    if (label === "新对话") start("");
    else if (label === title) start(prompt || example);
    else if (!props.onNavigate) notify(label);
  }
  return <AppShell workspace={workspace} defaultCollapsed projects={COMPOSER_FOLDERS} chats={chats} nav={navigation}
    active={session.text ? title : "新对话"} sideCards={false} onNavigate={navigate}>
    <Session {...props} key={session.id} prompt={session.text} loading={mode === "loading"} start={start} navigate={navigate} />
  </AppShell>;
}

export function KalosAgentAgentRun(props: AgentAgentRunProps = {}) {
  const preview = useTemplateMode();
  const mode = props.mode ?? (preview.mode === "empty" || preview.mode === "loading" ? preview.mode : "data");
  return <ChatFrame className={["ar-frame", props.className].filter(Boolean).join(" ")}>
    <Workspace {...props} mode={mode} key={JSON.stringify([mode, props.prompt, preview.replay])} />
  </ChatFrame>;
}
