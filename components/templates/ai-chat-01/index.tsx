"use client";

// Layout, states and interactions reference https://www.affectui.com/screens/assistant-home.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { AppShell, ChatFrame, Loading, Skel, useFrame } from "../ai-chat-shell/app-shell";
import { FolderGlyph } from "../ai-chat-shell/brand";
import { COMPOSER_APPS, COMPOSER_FOLDERS, Composer } from "../ai-chat-shell/composer";
import { Icon } from "../ai-chat-shell/icons";
import { ShellMenu } from "../ai-chat-shell/menu";
import { useWorkArea } from "../ai-chat-shell/workspace";
import { Thinking } from "./thinking";
import { ARTIFACTS, CHATS, CHIPS, CHIP_SKELETONS, NAV, PROJECTS, SOURCES, TOOLS, greeting, replyTo, type Reply } from "./data";
import "../ai-chat-shell/tokens.css";
import "../ai-chat-shell/shell.css";
import "../ai-chat-shell/menu.css";
import "../ai-chat-shell/command.css";
import "../ai-chat-shell/side-cards.css";
import "../ai-chat-shell/workspace.css";
import "../ai-chat-shell/composer.css";
import "./thinking.css";
import "./start.css";

type Message = { id: number; role: "user"; text: string } | { id: number; role: "assistant"; reply: Reply };

const noSubscribe = () => () => {};

function useConversation() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  return {
    messages,
    busy,
    send: (text: string) => {
      if (busy || !text.trim()) return;
      const id = Date.now();
      setMessages((list) => [...list, { id, role: "user", text }, { id: id + 1, role: "assistant", reply: replyTo(text) }]);
      setBusy(true);
    },
    finish: () => setBusy(false),
  };
}

/** The answer appears a few characters at a time once the steps are done. */
function Answer({ reply, onGrow, onDone }: { reply: Reply; onGrow: () => void; onDone: () => void }) {
  const [ready, setReady] = useState(false);
  const [count, setCount] = useState(0);
  const pieces = reply.paragraphs.map((text) => Array.from(text));
  const total = pieces.reduce((sum, piece) => sum + piece.length, 0);
  const grow = useRef(onGrow);
  const done = useRef(onDone);
  useEffect(() => {
    grow.current = onGrow;
    done.current = onDone;
  });
  useEffect(() => {
    if (!ready) return;
    const timer = window.setInterval(() => setCount((value) => Math.min(value + 3, total)), 45);
    return () => window.clearInterval(timer);
  }, [ready, total]);
  useEffect(() => {
    if (!ready) return;
    grow.current();
    if (count >= total) done.current();
  }, [count, ready, total]);
  let left = count;
  return (
    <div className="ac-msg">
      <Thinking
        className="ac-msg-thinking"
        steps={reply.steps}
        stepMs={700}
        doneLabel="准备就绪"
        collapseOnDone
        onDone={() => {
          setReady(true);
          grow.current();
        }}
      />
      {ready
        ? pieces.map((piece, index) => {
            const shown = Math.max(0, Math.min(piece.length, left));
            left -= piece.length;
            return shown > 0 ? <p key={index} className="ac-msg-p">{piece.slice(0, shown).join("")}</p> : null;
          })
        : null}
    </div>
  );
}

function Thread({ messages, scroller, onDone }: { messages: Message[]; scroller: RefObject<HTMLDivElement | null>; onDone: () => void }) {
  // Follows the answer while the reader stays near the bottom.
  const follow = () => {
    const box = scroller.current;
    if (box && box.scrollHeight - box.scrollTop - box.clientHeight < 160) box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  };
  const followRef = useRef(follow);
  useEffect(() => {
    followRef.current = follow;
  });
  useEffect(() => followRef.current(), [messages.length]);
  return (
    <>
      {messages.map((message) =>
        message.role === "user" ? (
          <p key={message.id} className="ac-msg-user">{message.text}</p>
        ) : (
          <Answer key={message.id} reply={message.reply} onGrow={follow} onDone={onDone} />
        ),
      )}
    </>
  );
}

/** The tray under the composer: a folder to work in and the connected apps. */
function Tray({ loading }: { loading: boolean }) {
  const [folder, setFolder] = useState<string | null>(null);
  const [connected, setConnected] = useState(["gmail"]);
  return (
    <div className="ac-tray">
      <ShellMenu
        className="ac-menu-tray"
        title="在文件夹中工作"
        items={COMPOSER_FOLDERS.map((name) => ({ label: name, icon: "folderOpen", checked: folder === name, onSelect: () => setFolder(folder === name ? null : name) }))}
        trigger={
          <button type="button" className="ac-tray-link">
            <FolderGlyph className="ac-tray-folder" />
            <span title={folder ?? undefined}>{folder ?? "在文件夹中工作"}</span>
          </button>
        }
      />
      {loading ? (
        <span className="ac-tray-link ac-tray-apps ac-tray-skel" data-skel="" role="status" aria-busy="true" aria-label="正在加载应用">
          连接应用
          <span className="ac-apps">
            {[0, 1, 2].map((index) => <Skel key={index} width={13} height={13} radius="50%" />)}
          </span>
        </span>
      ) : (
        <ShellMenu
          align="end"
          className="ac-menu-tray"
          title="应用"
          items={COMPOSER_APPS.map((app) => ({
            label: app.name,
            logo: <app.Logo />,
            checked: connected.includes(app.id),
            onSelect: () => setConnected((list) => (list.includes(app.id) ? list.filter((item) => item !== app.id) : [...list, app.id])),
          }))}
          trigger={
            <button type="button" className="ac-tray-link ac-tray-apps">
              连接应用
              <span className="ac-apps" aria-hidden="true">
                {COMPOSER_APPS.map((app) => <app.Logo key={app.id} />)}
              </span>
            </button>
          }
        />
      )}
    </div>
  );
}

function Start({ loading }: { loading: boolean }) {
  const [phase, setPhase] = useState<"start" | "leaving" | "chat">("start");
  const chat = useConversation();
  const composer = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const from = useRef<DOMRect | null>(null);
  const timer = useRef(0);
  const hello = useSyncExternalStore(noSubscribe, greeting, () => "你好！");
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const send = (text: string) => {
    if (loading) return;
    if (phase !== "start") return chat.send(text);
    from.current = composer.current?.getBoundingClientRect() ?? null;
    setPhase("leaving");
    timer.current = window.setTimeout(() => {
      setPhase("chat");
      chat.send(text);
    }, 180);
  };

  // The composer glides from the middle of the page down to the bottom.
  useLayoutEffect(() => {
    const element = composer.current;
    if (phase !== "chat" || !element || !from.current) return;
    const box = element.getBoundingClientRect();
    const scale = box.width / element.offsetWidth || 1;
    const offset = (from.current.top - box.top) / scale;
    from.current = null;
    element.animate([{ transform: `translateY(${offset}px)` }, { transform: "none" }], { duration: 720, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }, [phase]);

  let index = 0;
  return (
    <section className="ac-start" data-phase={phase}>
      {phase === "chat" ? (
        <div ref={scroller} className="ac-start-thread">
          <div className="ac-start-column">
            <Thread messages={chat.messages} scroller={scroller} onDone={chat.finish} />
          </div>
        </div>
      ) : (
        <h1 className="ac-start-title">{hello}接下来要做什么？</h1>
      )}
      <div ref={composer} className="ac-start-composer">
        <Composer
          placeholder={phase === "chat" ? "回复…" : "帮我想想关于……的点子"}
          tray={phase !== "chat"}
          foot={phase === "chat" ? undefined : <Tray loading={loading} />}
          onSend={(text) => !chat.busy && send(text)}
        />
      </div>
      {phase !== "chat" && loading ? (
        <Loading label="正在加载推荐" className="ac-chips">
          {CHIP_SKELETONS.map((row, rowIndex) => (
            <div key={rowIndex} className="ac-chips-row">
              {row.map((width, column) => (
                <span key={column} className="ac-chip" data-skel="" data-n={index++}>
                  <Skel width={15} height={15} radius={4} />
                  <Skel width={width} height={8} />
                </span>
              ))}
            </div>
          ))}
        </Loading>
      ) : null}
      {phase !== "chat" && !loading ? (
        <div className="ac-chips">
          {CHIPS.map((row, rowIndex) => (
            <div key={rowIndex} className="ac-chips-row">
              {row.map((chip) => (
                <button key={chip.label} type="button" className="ac-chip" data-n={index++} title={chip.label} onClick={() => send(chip.label)}>
                  <Icon name={chip.icon} size={15} />
                  <span>{chip.label}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function AssistantHome({ loading }: { loading: boolean }) {
  const { notify } = useFrame();
  const [active, setActive] = useState("新对话");
  const [session, setSession] = useState(0);
  const workArea = useWorkArea({ artifacts: ARTIFACTS, sources: SOURCES, tools: TOOLS });
  return (
    <AppShell
      active={active}
      nav={NAV}
      projects={PROJECTS}
      chats={CHATS}
      workArea={workArea}
      defaultPanelOpen={false}
      onNavigate={(label) => {
        setActive(label);
        if (label === "新对话") setSession((value) => value + 1);
        else notify(`已打开“${label}”`);
      }}
      onOpenChat={(chat) => setActive(chat.title)}
    >
      <Start key={session} loading={loading} />
    </AppShell>
  );
}

export function KalosAiChat01() {
  return <ChatFrame modes={["data", "loading"]}>{(mode) => <AssistantHome loading={mode === "loading"} />}</ChatFrame>;
}
