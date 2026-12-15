"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { threadPreviewModes, type ThreadPreviewMode } from "@/lib/template-preview-modes";
import { useTemplateMode } from "../template-mode-context";
import { ChatFrame, useFrame } from "../ai-chat-shell/app-shell";
import { AssistantShell } from "../ai-chat-shell/assistant-shell";
import { ChatStart, type StartMessage } from "../ai-chat-shell/chat-start";
import { Icon } from "../ai-chat-shell/icons";
import { FileGlyph, useWorkArea, type Tool } from "../ai-chat-shell/workspace";
import { ConnectionBanner, useConnection } from "./connection";
import { DecisionDock, LAYOUT_DECISION, THREAD_DECISIONS, type DecisionDockHandle, type ThreadDecision } from "./decision-dock";
import { CHATS, PROJECTS, TASKS, THREAD_TITLE, decisionReply, taskProgress, type TaskId } from "./story";
import { ARTIFACTS, TaskPanel } from "./task-panel";
import { Conversation } from "./thread";
import { ThreadComposer } from "./thread-composer";
import type { ThreadEntry } from "./thread-types";
import "../ai-chat-shell/tokens.css";
import "../ai-chat-shell/shell.css";
import "../ai-chat-shell/menu.css";
import "../ai-chat-shell/command.css";
import "../ai-chat-shell/side-cards.css";
import "../ai-chat-shell/workspace.css";
import "../ai-chat-shell/composer.css";
import "./thread.css";
import "./workspace.css";

const tools: Tool[] = [
  { id: "terminal", label: "终端", icon: "terminal", shortcut: "⌃`" },
  { id: "browser", label: "浏览器", icon: "globe", shortcut: "⌘⇧B" },
  { id: "notes", label: "笔记", icon: "notes", shortcut: "⌘⇧N" },
];
const sources = ["deploy.yaml", "load-test-results.csv", "ingest-design.md"].map((name) => ({
  id: name,
  title: name,
  source: TASKS.ingest.title,
  mark: <FileGlyph name={name} />,
  artifact: name,
}));
const awayDecisions = [LAYOUT_DECISION, THREAD_DECISIONS[1]];
const queueDecision = THREAD_DECISIONS.slice(0, 1);
const allDecisions = [...awayDecisions, ...queueDecision];
const sampleAnswer = "收到。我会跟进 Northwind 的预发布部署，用压测数据核对运行情况，再把结果汇总到这里。";

type ScreenProps = { mode: ThreadPreviewMode; onNavigate?: (label: string) => void };
function ThreadScreen({ mode, onNavigate }: ScreenProps) {
  const { notify, preference, setPreference } = useFrame();
  const [page, setPage] = useState("会话");
  const [newChat, setNewChat] = useState(0);
  const [firstComposer, setFirstComposer] = useState<Pick<StartMessage, "settings" | "composerTop">>();
  const [taskId, setTaskId] = useState<TaskId>("ingest");
  const [entries, setEntries] = useState<ThreadEntry[]>([]);
  const atStart = newChat > 0 && entries.length === 0;
  const [story, setStory] = useState({
    ready: mode === "decision" || mode === "away" || mode === "scrolled" || mode === "uploading" || mode === "dictating",
    queueAsked: false,
    writing: mode === "offline",
  });
  const [stopped, setStopped] = useState(false);
  const [collapsed, setCollapsed] = useState(["uploading", "dictating", "scrolled"].includes(mode));
  const [reply, setReply] = useState<{ id: string; text: string } | null>(null);
  const connection = useConnection(mode === "offline");
  const dock = useRef<DecisionDockHandle>(null);
  const root = useRef<HTMLDivElement>(null);
  const requestedDecision = useRef<string | undefined>(undefined);
  const awaitingFocus = useRef(false);
  const answerCount = entries.filter((e) => e.answerTo).length;
  const needs = Math.max(0, 5 - answerCount);
  const preset =
    mode === "decision"
      ? THREAD_DECISIONS
      : story.queueAsked
        ? allDecisions
        : mode === "away" || mode === "scrolled"
          ? awayDecisions
          : queueDecision;
  const decisions = story.ready ? preset.filter((d) => !entries.some((e) => e.answerTo === d.id)) : [];
  const busy = story.writing || reply !== null;
  const focusComposer = () => root.current?.querySelector<HTMLTextAreaElement>("textarea:not([inert])")?.focus({ preventScroll: true });

  function openDecision(id?: string) {
    if (page !== "会话") {
      requestedDecision.current = id;
      awaitingFocus.current = true;
      setPage("会话");
    } else dock.current?.show(id);
  }
  useEffect(() => {
    if (page === "会话" && awaitingFocus.current) {
      awaitingFocus.current = false;
      dock.current?.show(requestedDecision.current);
    }
  }, [page]);

  useEffect(() => {
    if (story.queueAsked) dock.current?.show("queue", false);
  }, [story.queueAsked]);

  function navigate(label: string) {
    if (onNavigate) {
      onNavigate(label);
      return;
    }
    if (["会话", "收件箱", "任务", "记忆", "设置"].includes(label)) setPage(label);
    else notify(`已打开“${label}”`);
  }

  const workArea = useWorkArea({
    pages: [
      {
        id: "task",
        title: TASKS[taskId].title,
        icon: "checklist",
        content: (
          <TaskPanel
            id={taskId}
            entries={entries}
            decisions={decisions}
            onDecide={openDecision}
            onFile={openFile}
            onTasks={() => navigate("任务")}
          />
        ),
      },
    ],
    artifacts: ARTIFACTS,
    tools,
    sources,
    initialTabs: [],
    loading: !newChat && mode === "loading",
  });
  function openTask(id: string) {
    if (!(id in TASKS)) return;
    setTaskId(id as TaskId);
    workArea.show("task");
  }
  function openFile(name: string) {
    workArea.open(name, "会话");
  }

  function startReply(text: string) {
    const id = crypto.randomUUID();
    setEntries((list) => [...list, { id, role: "agent", text: "" }]);
    setReply({ id, text });
  }
  const resumeAt = useEffectEvent((id: string) => entries.find((entry) => entry.id === id)?.text.length ?? 0);
  useEffect(() => {
    if (!reply || !connection.online) return;
    let count = resumeAt(reply.id);
    const timer = window.setInterval(() => {
      count = Math.min(reply.text.length, count + 2);
      const text = reply.text.slice(0, count);
      setEntries((list) => list.map((entry) => (entry.id === reply.id ? { ...entry, text } : entry)));
      if (count === reply.text.length) {
        window.clearInterval(timer);
        setReply(null);
      }
    }, 64);
    return () => window.clearInterval(timer);
  }, [reply, connection.online]);

  const queued = entries.find((entry) => entry.status === "queued")?.id;
  useEffect(() => {
    if (!connection.online || !queued || reply) return;
    const delivery = window.setTimeout(() => {
      setEntries((list) => list.map((entry) => (entry.id === queued ? { ...entry, status: "sent" } : entry)));
      startReply(sampleAnswer);
    }, 180);
    return () => window.clearTimeout(delivery);
  }, [connection.online, queued, reply]);

  function stopReply() {
    setStopped(true);
    if (reply) setEntries((list) => list.map((e) => (e.id === reply.id ? { ...e, status: "stopped" } : e)));
    setReply(null);
  }
  function send(text: string, attachments: string[]) {
    if (busy) stopReply();
    setEntries((list) => [
      ...list,
      { id: crypto.randomUUID(), role: "user", text, attachments, status: connection.online ? "sent" : "queued" },
    ]);
    if (connection.online) startReply(sampleAnswer);
  }
  function answer(decision: ThreadDecision, text: string, keyboard: boolean) {
    if (entries.some((entry) => entry.answerTo === decision.id)) return;
    if (reply) setEntries((list) => list.map((entry) => (entry.id === reply.id ? { ...entry, text: reply.text } : entry)));
    setEntries((list) => [...list, { id: crypto.randomUUID(), role: "user", text, answerTo: decision.id }]);
    startReply(decisionReply(decision.id, text));
    notify(`已回答：${text}`);
    if (keyboard) focusComposer();
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (e.key !== "/" || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.isComposing || page !== "会话") return;
      if (
        (e.target as Element)?.closest?.("input,textarea,[contenteditable=true],[role=menu],[role=listbox],[role=dialog]") ||
        root.current?.closest("[inert]")
      )
        return;
      e.preventDefault();
      focusComposer();
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [page]);
  function resetConversation(newSession: number) {
    setNewChat(newSession);
    setFirstComposer(undefined);
    setPage("会话");
    setEntries([]);
    setReply(null);
    setStopped(false);
    setStory({ ready: false, writing: false, queueAsked: false });
    setCollapsed(!newSession && ["uploading", "dictating", "scrolled"].includes(mode));
    setTaskId("ingest");
    workArea.tabs.forEach((tab) => workArea.close(tab.key));
  }

  function startNewChat() {
    if (onNavigate) return onNavigate("新对话");
    resetConversation(newChat + 1);
  }

  function openHistory(title: string) {
    if (onNavigate) return onNavigate(title);
    if (newChat) resetConversation(0);
    else setPage("会话");
  }

  function handleFirstSend(message: StartMessage) {
    setFirstComposer({ settings: message.settings, composerTop: message.composerTop });
    send(
      message.text,
      message.files.map((file) => file.name),
    );
  }

  return (
    <AssistantShell
      projects={PROJECTS}
      chats={CHATS}
      defaultActive={THREAD_TITLE}
      onNewChat={startNewChat}
      onNavigate={navigate}
      onOpenChat={(chat) => openHistory(chat.title)}
      workArea={workArea}
      panelTitle="工作面板"
      panelWidth={{ default: 420, min: 300, max: 640 }}
    >
      <div ref={root} className="ac-th at-screen" hidden={page !== "会话"}>
        {atStart ? (
          <ChatStart key={newChat} onSend={handleFirstSend} />
        ) : (
          <>
            <header className="ac-th-head at-head">
              <h1 className="ac-sr">今天的会话</h1>
              {!newChat && mode !== "loading" && (
                <div className="ac-th-summary at-summary">
                  <button className="ac-th-summary__item" onClick={() => navigate("任务")}>
                    <i className="at-running" />
                    <span className="ac-num">9</span> 运行中
                  </button>
                  <span aria-hidden="true">·</span>
                  <button className="ac-th-summary__item" onClick={() => (decisions.length ? openDecision() : navigate("收件箱"))}>
                    <i className="at-pending" />
                    <span className="ac-num">{needs}</span> 待你决定
                  </button>
                </div>
              )}
            </header>
            <ConnectionBanner connection={connection} />
            <Conversation
              key={`thread-${newChat}`}
              mode={newChat ? "empty" : mode}
              entries={entries}
              streaming={reply !== null}
              stopped={stopped}
              online={connection.online}
              onStoryState={(ready, writing, queueAsked) =>
                setStory((s) =>
                  s.ready === ready && s.writing === writing && s.queueAsked === queueAsked ? s : { ready, writing, queueAsked },
                )
              }
              onOpenTask={openTask}
              onOpenArtifact={openFile}
              onShowDecision={openDecision}
              onNewChat={startNewChat}
              onOpenInbox={() => navigate("收件箱")}
              onOpenTasks={() => navigate("任务")}
            />
            <ThreadComposer
              key={`composer-${newChat}`}
              defaultSettings={firstComposer?.settings}
              startTop={firstComposer?.composerTop}
              mode={newChat ? "live" : mode}
              online={connection.online}
              streaming={busy}
              onStop={stopReply}
              onSend={send}
            >
              <DecisionDock ref={dock} decisions={decisions} collapsed={collapsed} onCollapsedChange={setCollapsed} onAnswer={answer} />
            </ThreadComposer>
          </>
        )}
      </div>
      {page !== "会话" && (
        <div className="at-section">
          <h1>{page}</h1>
          {page === "任务" && (
            <ul>
              {(Object.keys(TASKS) as TaskId[]).map((id) => {
                const task = taskProgress(id, entries);
                return (
                  <li key={id}>
                    <button onClick={() => openTask(id)}>
                      <Icon name="checklist" size={16} />
                      {task.title}
                      <small>
                        {task.status} · {task.step}/{task.total}
                      </small>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {page === "收件箱" &&
            (decisions.length ? (
              <ul>
                {decisions.map((d) => (
                  <li key={d.id}>
                    <button onClick={() => openDecision(d.id)}>
                      <Icon name="inbox" size={16} />
                      {d.question}
                      <small>{d.task}</small>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p>当前会话暂无待处理事项。</p>
            ))}
          {page === "记忆" && (
            <ul>
              {[
                "本周优先处理 Northwind 的数据接入、仪表盘和每周简报。",
                "压测目标为每分钟 2 万条事件，P95 延迟低于 100 毫秒。",
                "事件采用带版本字段的 JSON，保留一天用于回放。",
              ].map((item) => (
                <li key={item}>
                  <p>{item}</p>
                </li>
              ))}
            </ul>
          )}
          {page === "设置" && (
            <>
              <h2>外观</h2>
              <ul>
                {(["system", "light", "dark"] as const).map((value, index) => (
                  <li key={value}>
                    <button onClick={(e) => setPreference(value, e.currentTarget)}>
                      {["跟随系统", "浅色", "深色"][index]}
                      {preference === value && <Icon name="tick" size={14} />}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </AssistantShell>
  );
}

/** Interactive agent thread. The host may supply its own sidebar navigation. */
export function KalosAgentThread({ mode, onNavigate }: Partial<ScreenProps> = {}) {
  const preview = useTemplateMode();
  const active = mode ?? threadPreviewModes.find((value) => value === preview.mode) ?? "live";
  return (
    <ChatFrame className="at-frame">
      <ThreadScreen key={active} mode={active} onNavigate={onNavigate} />
    </ChatFrame>
  );
}
