"use client";

// Layout, states and interactions reference https://www.affectui.com/screens/agent-chat-rail.
import { useState } from "react";
import { AppShell, ChatFrame, useFrame, type DemoMode } from "../ai-chat-shell/app-shell";
import { FileGlyph, useWorkArea } from "../ai-chat-shell/workspace";
import { AgentThread } from "./thread";
import { ARTIFACTS, CHATS, NAV, OPEN_ARTIFACTS, PROJECTS, RAIL, TITLE, conversation } from "./data";
import "../ai-chat-shell/tokens.css";
import "../ai-chat-shell/shell.css";
import "../ai-chat-shell/menu.css";
import "../ai-chat-shell/command.css";
import "../ai-chat-shell/side-cards.css";
import "../ai-chat-shell/workspace.css";
import "../ai-chat-shell/composer.css";
import "./thread.css";

const sources = Object.keys(ARTIFACTS).map((name) => ({ id: name, title: name, source: "文件", mark: <FileGlyph name={name} />, artifact: name }));

function AgentChat({ mode }: { mode: DemoMode }) {
  const { notify } = useFrame();
  const loading = mode === "loading";
  const empty = mode === "empty";
  const [rail, setRail] = useState(RAIL.active);
  const [active, setActive] = useState<string | undefined>(empty ? undefined : TITLE);
  const [initial] = useState(() => conversation(Date.now()));
  const workArea = useWorkArea({
    artifacts: empty ? {} : ARTIFACTS,
    initialTabs: empty ? undefined : OPEN_ARTIFACTS,
    sources: empty ? [] : sources,
    loading,
  });
  const navigate = (label: string) => {
    if (RAIL.items.some((item) => item.label === label) || RAIL.bottom?.some((item) => item.label === label)) setRail(label);
    else setActive(label);
    notify(`已打开“${label}”`);
  };
  return (
    <AppShell
      rail={{ ...RAIL, active: rail }}
      workspace="Fieldwork"
      workspaceMeta="专业版 · 个人"
      nav={NAV}
      projects={PROJECTS}
      chats={empty ? [] : CHATS}
      chatsLoading={loading}
      active={active}
      sideCards={false}
      workArea={workArea}
      panelTitle="文件"
      defaultPanelOpen={!empty}
      panelWidth={{ default: 420, min: 300, max: 640 }}
      onNavigate={navigate}
      onOpenChat={(chat) => setActive(chat.title)}
    >
      <AgentThread initial={empty ? [] : initial} title={empty ? "新对话" : TITLE} loading={loading} empty={empty && !loading} onNewChat={() => navigate("新对话")} />
    </AppShell>
  );
}

export function KalosAiChat02() {
  return <ChatFrame modes={["data", "loading", "empty"]}>{(mode) => <AgentChat key={mode === "empty" ? "empty" : "data"} mode={mode} />}</ChatFrame>;
}
