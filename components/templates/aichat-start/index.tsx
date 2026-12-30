"use client";

// Layout, states and interactions reference https://www.affectui.com/screens/assistant-home.
import { useEffect, useRef, useState, type ComponentProps, type ReactNode, type RefObject } from "react";
import { useTemplateMode } from "../template-mode-context";
import { ChatFrame } from "../ai-chat-shell/app-shell";
import { AssistantShell } from "../ai-chat-shell/assistant-shell";
import { Composer } from "../ai-chat-shell/composer";
import { ChatStart, type StartMessage } from "../ai-chat-shell/chat-start";
import { useWorkArea } from "../ai-chat-shell/workspace";
import { Thinking } from "./thinking";
import { ARTIFACTS, SOURCES, TOOLS, replyTo, type Reply } from "./data";
import "../ai-chat-shell/tokens.css";
import "../ai-chat-shell/shell.css";
import "../ai-chat-shell/menu.css";
import "../ai-chat-shell/command.css";
import "../ai-chat-shell/side-cards.css";
import "../ai-chat-shell/workspace.css";
import "../ai-chat-shell/composer.css";
import "./thinking.css";
import "./start.css";

type Message = { id: number; role: "user"; text: string; files: string[] } | { id: number; role: "assistant"; reply: Reply };

function useConversation() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  return {
    messages,
    busy,
    send: (text: string, files: string[] = []) => {
      if (busy || (!text.trim() && !files.length)) return;
      const id = Date.now();
      setMessages((list) => [...list, { id, role: "user", text, files }, { id: id + 1, role: "assistant", reply: replyTo(text || files.join("、")) }]);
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
          <div key={message.id} className="ac-msg-user">
            {message.files.length > 0 && <ul aria-label="附件">{message.files.map((name, i) => <li key={i}>{name}</li>)}</ul>}
            {message.text}
          </div>
        ) : (
          <Answer key={message.id} reply={message.reply} onGrow={follow} onDone={onDone} />
        ),
      )}
    </>
  );
}

export function Start({ history, ...startProps }: Omit<ComponentProps<typeof ChatStart>, "onSend"> & { history?: ReactNode }) {
  const [first, setFirst] = useState<Pick<StartMessage, "settings" | "composerTop"> | null>(null);
  const chat = useConversation();
  const scroller = useRef<HTMLDivElement>(null);
  if (!first && !history) {
    return <ChatStart {...startProps} onSend={({ text, files, settings, composerTop }) => {
      setFirst({ settings, composerTop });
      chat.send(text, files.map((file) => file.name));
    }} />;
  }
  return (
    <section className="ac-start" data-phase="chat">
      <div ref={scroller} className="ac-start-thread">
        <div className="ac-start-column">
          {history}
          <Thread messages={chat.messages} scroller={scroller} onDone={chat.finish} />
        </div>
      </div>
      <div className="ac-start-composer">
        <Composer placeholder="回复…" tray={false} defaultSettings={first?.settings ?? startProps.settings} startTop={first?.composerTop} sendDisabled={chat.busy} onSend={chat.send} />
      </div>
    </section>
  );
}

function AssistantHome({ loading }: { loading: boolean }) {
  const [session, setSession] = useState(0);
  const workArea = useWorkArea({ artifacts: ARTIFACTS, sources: SOURCES, tools: TOOLS });
  return (
    <AssistantShell workArea={workArea} onNewChat={() => setSession(value => value + 1)}>
      <Start key={session} loading={loading} />
    </AssistantShell>
  );
}

export function KalosAiChatStart() {
  const { mode } = useTemplateMode();
  return <ChatFrame><AssistantHome loading={mode === "loading"} /></ChatFrame>;
}
