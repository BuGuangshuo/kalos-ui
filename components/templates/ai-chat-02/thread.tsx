"use client";

import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Loading, Skel } from "../ai-chat-shell/app-shell";
import { Composer } from "../ai-chat-shell/composer";
import { Icon } from "../ai-chat-shell/icons";
import { FileChips, FileGlyph, useWorkAreaContext } from "../ai-chat-shell/workspace";
import { ANSWER, searchLabel, type Attachment, type Message, type ToolRun } from "./data";

type Upload = Attachment & { progress: number; state: "uploading" | "done" };

const LINE = 22;
const BYTES_PER_SECOND = 3_000_000;
const PIXELS = [true, false, true, false, true, false, true, false, true];
const PIXEL_DELAYS = [0, 90, 180, 90, 180, 270, 180, 270, 360];
const time = new Intl.DateTimeFormat("zh-CN", { hour: "numeric", minute: "2-digit" });
const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} 秒`;
const bytes = (size: number) => (size >= 1e6 ? `${(size / 1e6).toFixed(size >= 1e7 ? 0 : 1)} MB` : size >= 1e3 ? `${Math.round(size / 1e3)} KB` : `${size} B`);
const randomId = () => Math.random().toString(36).slice(2, 9);
const isTyping = (element: Element | null) =>
  !!element && (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || (element as HTMLElement).isContentEditable);

function Spinner({ size = 14 }: { size?: number }) {
  return (
    <svg className="ac-spin" viewBox="0 0 16 16" width={size} height={size} aria-hidden="true">
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.8" />
      <path d="M8 2a6 6 0 0 1 6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** A run of tools: one line that opens into the list, a shimmer while they run. */
function ToolGroup({ tools, now }: { tools: ToolRun[]; now: number }) {
  const running = tools.filter((tool) => tool.status === "running").length;
  const failed = tools.filter((tool) => tool.status === "failed").length;
  const stopped = tools.some((tool) => tool.status === "stopped");
  const finished = running === 0;
  const [picked, setPicked] = useState<boolean | null>(null);
  // Opens while the tools run and stays open a moment after they finish.
  const [settling, setSettling] = useState(false);
  const [wasRunning, setWasRunning] = useState(!finished);
  if (!finished && !wasRunning) setWasRunning(true);
  if (finished && wasRunning) {
    setWasRunning(false);
    setSettling(true);
  }
  useEffect(() => {
    if (!settling) return;
    const timer = window.setTimeout(() => setSettling(false), 650);
    return () => window.clearTimeout(timer);
  }, [settling]);
  const open = picked ?? (!finished || settling || failed > 0);
  const longest = Math.max(0, ...tools.map((tool) => tool.ms ?? 0));
  const title = finished
    ? stopped
      ? `已停止 · 已运行 ${tools.filter((tool) => tool.status === "done").length}/${tools.length} 个`
      : `已运行 ${tools.length} 个工具${failed ? ` · ${failed} 个失败` : ` · ${seconds(longest)}`}`
    : tools.length === 1
      ? "正在运行工具"
      : `正在并行运行 ${tools.length} 个工具`;
  const id = `ac-th-tools-${useId().replace(/:/g, "")}`;
  return (
    <div className="ac-th-tools" data-open={open} data-state={finished ? (failed ? "failed" : "done") : "running"}>
      <button type="button" className="ac-th-tools__head" aria-expanded={open} aria-controls={id} onClick={() => setPicked(!open)}>
        <span className="ac-th-tools__glyph" aria-hidden="true">
          {finished ? failed ? <Icon name="alert" size={14} /> : <Icon name="wrench" size={14} /> : <Spinner />}
        </span>
        <span key={finished ? "done" : "run"} className="ac-th-tools__title" data-shimmer={!finished || undefined} data-text={title}>
          {title}
        </span>
        <span className="ac-th-tools__chev" aria-hidden="true"><Icon name="chevronRight" size={12} /></span>
      </button>
      <div className="ac-th-tools__wrap" id={id} inert={!open}>
        <ul className="ac-th-tools__list">
          {tools.map((tool) => (
            <li key={tool.id} className="ac-th-tool" data-status={tool.status}>
              <span className="ac-th-tool__mark" aria-hidden="true">
                {tool.status === "running" ? (
                  <Spinner size={12} />
                ) : tool.status === "failed" ? (
                  <Icon name="alert" size={12} />
                ) : tool.status === "stopped" ? (
                  <span className="ac-th-tool__stop" />
                ) : tool.icon ? (
                  <Icon name={tool.icon} size={13} />
                ) : null}
              </span>
              <span className="ac-th-tool__label" dir="auto" title={tool.label}>{tool.label}</span>
              <span className="ac-th-tool__time ac-th-num">
                {tool.status === "running" ? seconds(Math.max(0, now - (tool.startedAt ?? now))) : tool.ms === undefined ? "" : seconds(tool.ms)}
              </span>
              <span className="ac-th-sr">{tool.status === "running" ? "，运行中" : tool.status === "failed" ? "，失败" : tool.status === "stopped" ? "，已停止" : "，已完成"}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function AgentMessage({ message, first, now, title }: { message: Extract<Message, { role: "agent" }>; first: boolean; now: number; title: string }) {
  const area = useWorkAreaContext();
  const last = message.parts.length - 1;
  const lastKind = message.parts[last]?.kind;
  return (
    <div className="ac-th-agent" data-streaming={message.streaming || undefined}>
      {first ? (
        <span className="ac-th-who">
          <span className="ac-th-avatar" data-busy={message.streaming || undefined} aria-hidden="true">
            {PIXELS.map((on, index) => (
              <i key={index} data-on={on || undefined} style={{ animationDelay: `${PIXEL_DELAYS[index]}ms` }} />
            ))}
          </span>
          助手
          <time className="ac-th-who__time ac-th-num" dateTime={new Date(message.at).toISOString()} suppressHydrationWarning>
            {time.format(message.at)}
          </time>
        </span>
      ) : (
        <span className="ac-th-sr">助手：</span>
      )}
      {message.parts.map((part, index) => {
        if (part.kind === "text") {
          const paragraphs = part.text.split(/\n{2,}/);
          return (
            <div key={`text-${index}`} className="ac-th-text" dir="auto">
              {paragraphs.map((text, at) => (
                <p key={at}>
                  {text}
                  {message.streaming && index === last && at === paragraphs.length - 1 ? <span className="ac-th-caret" aria-hidden="true" /> : null}
                </p>
              ))}
            </div>
          );
        }
        if (part.kind === "tools") return <ToolGroup key={part.id} tools={part.tools} now={now} />;
        return (
          <div key={`files-${index}`} className="ac-th-files">
            <FileChips
              names={part.names}
              onOpen={(name) => {
                if (!area) return;
                if (area.tabs.length === 0) area.reset();
                area.open(name, title);
              }}
            />
          </div>
        );
      })}
      {message.streaming && lastKind !== "text" && lastKind !== "tools" ? <span className="ac-th-caret ac-th-caret--alone" aria-hidden="true" /> : null}
      {message.stopped ? (
        <span className="ac-th-stopped">
          <span className="ac-th-stopped__mark" aria-hidden="true" />
          已停止
        </span>
      ) : null}
    </div>
  );
}

function UserMessage({ message }: { message: Extract<Message, { role: "user" }> }) {
  return (
    <div className="ac-th-user" data-status="sent">
      <span className="ac-th-sr">你说：</span>
      {message.attachments?.length ? (
        <ul className="ac-th-user__files" aria-label="附件">
          {message.attachments.map((file) => (
            <li key={file.id} className="ac-th-file">
              <span className="ac-th-file__mark" aria-hidden="true"><FileGlyph name={file.name} /></span>
              <span className="ac-th-file__text">
                <span className="ac-th-file__name" title={file.name}>{file.name}</span>
                <span className="ac-th-file__meta ac-th-num">{bytes(file.size)}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {message.text ? <p className="ac-th-user__bubble" dir="auto">{message.text}</p> : null}
    </div>
  );
}

function UploadRing({ value }: { value: number }) {
  const length = 2 * Math.PI * 5;
  return (
    <svg className="ac-th-upring" viewBox="0 0 14 14" width="12" height="12" aria-hidden="true">
      <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="2" />
      <circle cx="7" cy="7" r="5" fill="none" stroke="var(--th-c-blue)" strokeWidth="2" strokeLinecap="round" strokeDasharray={`${length * Math.max(0.02, value)} ${length}`} transform="rotate(-90 7 7)" />
    </svg>
  );
}

function ThreadSkeleton() {
  const line = (width: number | string, height = 10, lineHeight?: number) => (
    <span className="ac-th-skel-line" style={lineHeight ? { height: lineHeight } : undefined}><Skel width={width} height={height} /></span>
  );
  const who = (
    <span className="ac-th-who">
      <Skel width={16} height={16} radius={4} />
      <Skel width={84} height={10} />
      <Skel width={36} height={8} />
    </span>
  );
  const tools = (
    <div className="ac-th-tools" data-skel="">
      <span className="ac-th-tools__head">
        <span className="ac-th-tools__glyph"><Skel width={14} height={14} radius="50%" /></span>
        <Skel width={112} height={10} />
      </span>
    </div>
  );
  const text = (widths: string[]) => (
    <div className="ac-th-text" data-skel="">
      <p>{widths.map((width, index) => <Fragment key={index}>{line(width)}</Fragment>)}</p>
    </div>
  );
  const task = (title: number, status: number) => (
    <div className="ac-th-card ac-th-task" data-skel="">
      <Skel className="ac-th-ring" width={14} height={14} radius="50%" />
      <span className="ac-th-task__main">
        {line(title, 10, 20)}
        {line(status, 8, 16)}
      </span>
      <Skel className="ac-th-task__steps" width={22} height={8} />
      <span className="ac-th-skel-open"><Skel width={30} height={10} /></span>
    </div>
  );
  const user = (width: number) => (
    <div className="ac-th-user" data-skel="">
      <p className="ac-th-user__bubble">{line(width)}</p>
    </div>
  );
  return (
    <Loading label="正在加载对话" className="ac-th-skel">
      {user(248)}
      <div className="ac-th-agent" data-skel="">
        {who}
        {tools}
        {text(["100%", "94%", "52%"])}
        {task(168, 120)}
        {task(136, 152)}
      </div>
      {user(176)}
      <div className="ac-th-agent" data-skel="">
        {who}
        {tools}
        {text(["100%", "68%"])}
      </div>
    </Loading>
  );
}

/** The agent's conversation: tool runs, answers that stream in, files that open in the work area. */
export function AgentThread({ initial, title, loading, empty, onNewChat }: {
  initial: Message[];
  title: string;
  loading: boolean;
  empty: boolean;
  onNewChat: () => void;
}) {
  const [messages, setMessages] = useState(initial);
  const [now, setNow] = useState(0);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [status, setStatus] = useState("");
  const [stick, setStick] = useState(true);
  const [distance, setDistance] = useState(0);
  const [fresh, setFresh] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);
  const sticky = useRef(true);
  const lastInput = useRef(0);
  const baseHeight = useRef(0);
  const loadingRef = useRef(loading);
  useEffect(() => {
    loadingRef.current = loading;
  });

  const announce = (text: string) => {
    setStatus("");
    timers.current.push(window.setTimeout(() => setStatus(text), 30));
  };
  const later = (ms: number, run: () => void) => timers.current.push(window.setTimeout(run, ms));
  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);

  const streaming = !loading && messages.some((message) => message.role === "agent" && message.streaming);
  const toolsRunning = !loading && messages.some((message) => message.role === "agent" && message.parts.some((part) => part.kind === "tools" && part.tools.some((tool) => tool.status === "running")));
  useEffect(() => {
    if (!toolsRunning) return;
    const timer = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(timer);
  }, [toolsRunning]);

  // Uploads move on their own; a finished one stays as a chip until it's sent.
  const uploading = uploads.some((upload) => upload.state === "uploading");
  useEffect(() => {
    if (!uploading) return;
    const timer = window.setInterval(() => {
      setUploads((list) =>
        list.map((upload) => {
          if (upload.state !== "uploading") return upload;
          const progress = Math.min(1, upload.progress + ((BYTES_PER_SECOND * 0.2) / Math.max(upload.size, 1)) * (0.6 + Math.random() * 0.8));
          return progress >= 1 ? { ...upload, progress: 1, state: "done" } : { ...upload, progress };
        }),
      );
    }, 200);
    return () => window.clearInterval(timer);
  }, [uploading]);

  const follow = (on: boolean) => {
    sticky.current = on;
    setStick(on);
    if (on) setFresh(0);
    else baseHeight.current = scroller.current?.scrollHeight ?? 0;
  };
  const jump = () => {
    follow(true);
    const box = scroller.current;
    box?.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  };

  // New content keeps the view at the bottom while it follows; otherwise it counts the new lines.
  useLayoutEffect(() => {
    const box = scroller.current;
    const content = column.current;
    if (!box || !content) return;
    const observer = new ResizeObserver(() => {
      if (loadingRef.current) return;
      if (sticky.current) box.scrollTop = box.scrollHeight;
      else setFresh(Math.max(0, Math.round((box.scrollHeight - baseHeight.current) / LINE)));
      setDistance(box.scrollHeight - box.scrollTop - box.clientHeight);
    });
    observer.observe(content);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  // "/" writes a message, End jumps to the latest.
  const jumpRef = useRef(jump);
  useEffect(() => {
    jumpRef.current = jump;
  });
  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
      const active = document.activeElement;
      if (active && active !== document.body && !root.current?.contains(active)) return;
      if (active?.closest(".ac-menu, .ac-cc-menu") || isTyping(active)) return;
      if (event.key === "/") {
        event.preventDefault();
        foot.current?.querySelector("textarea")?.focus();
      } else if (event.key === "End") {
        event.preventDefault();
        if (!loadingRef.current) jumpRef.current();
      }
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, []);

  const updateAgent = (id: string, change: (message: Extract<Message, { role: "agent" }>) => Message) =>
    setMessages((list) => list.map((message) => (message.id === id && message.role === "agent" ? change(message) : message)));

  const reply = (text: string) => {
    const id = `m-${randomId()}`;
    later(700, () => {
      setMessages((list) => [
        ...list,
        { id, role: "agent", at: Date.now(), streaming: true, parts: [{ kind: "tools", id: `${id}-t`, tools: [{ id: `${id}-s`, label: searchLabel(text), icon: "search", status: "running", startedAt: Date.now() }] }] },
      ]);
      setNow(Date.now());
    });
    later(2000, () =>
      updateAgent(id, (message) => ({
        ...message,
        parts: message.parts.map((part) => (part.kind === "tools" ? { ...part, tools: part.tools.map((tool) => ({ ...tool, status: "done" as const, ms: 1300 })) } : part)),
      })),
    );
    const pieces = Array.from(ANSWER);
    let at = 0;
    for (let step = 0; at < pieces.length; step++) {
      const size = step % 4 === 0 ? 3 : 2;
      const chunk = pieces.slice(at, at + size).join("");
      const first = at === 0;
      at += size;
      later(2300 + step * 60, () =>
        updateAgent(id, (message) => {
          const tail = message.parts.at(-1);
          return first || tail?.kind !== "text"
            ? { ...message, parts: [...message.parts, { kind: "text", text: chunk }] }
            : { ...message, parts: [...message.parts.slice(0, -1), { kind: "text", text: tail.text + chunk }] };
        }),
      );
    }
    const end = 2300 + Math.ceil(pieces.length / 2.25) * 60 + 120;
    later(end, () => updateAgent(id, (message) => ({ ...message, streaming: false })));
  };

  const stop = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
    setMessages((list) =>
      list.map((message) =>
        message.role === "agent" && message.streaming
          ? {
              ...message,
              streaming: false,
              stopped: true,
              parts: message.parts.map((part) =>
                part.kind === "tools"
                  ? { ...part, tools: part.tools.map((tool) => (tool.status === "running" ? { ...tool, status: "stopped" as const, ms: Date.now() - (tool.startedAt ?? Date.now()) } : tool)) }
                  : part,
              ),
            }
          : message,
      ),
    );
    announce("已停止");
  };

  const send = (input: string) => {
    if (loading || empty) return;
    if (uploading) return announce("请等待上传完成");
    const text = input.trim();
    const files = uploads.filter((upload) => upload.state === "done").map(({ id, name, size }) => ({ id, name, size }));
    if (!text && !files.length) return;
    setMessages((list) => [...list, { id: `u-${randomId()}`, role: "user", at: Date.now(), text, attachments: files.length ? files : undefined }]);
    setUploads([]);
    jump();
    reply(text || files[0].name);
  };

  const attach = (files: FileList | null) => {
    if (!files?.length) return;
    setUploads((list) => [...list, ...[...files].map((file) => ({ id: randomId(), name: file.name, size: file.size, progress: 0, state: "uploading" as const }))]);
  };

  const showJump = !loading && !stick && distance > 120;
  return (
    <div ref={root} className="ac-th">
      <header className="ac-th-head">
        <h1 className="ac-th-sr" dir="auto">{empty ? "新对话" : title}</h1>
      </header>
      <div className="ac-th-body">
        <div
          ref={scroller}
          className="ac-th-scroll"
          onScroll={() => {
            const box = scroller.current;
            if (!box) return;
            const away = box.scrollHeight - box.scrollTop - box.clientHeight;
            setDistance(away);
            if (away < 40) {
              if (!sticky.current) follow(true);
            } else if (sticky.current && Date.now() - lastInput.current < 700) follow(false);
          }}
          onWheel={() => (lastInput.current = Date.now())}
          onTouchMove={() => (lastInput.current = Date.now())}
          onPointerDown={() => (lastInput.current = Date.now())}
          onKeyDown={() => (lastInput.current = Date.now())}
        >
          <div ref={column} className="ac-th-col" role="log" aria-live="polite" aria-busy={streaming || loading} aria-label="对话">
            {loading ? (
              <ThreadSkeleton />
            ) : empty ? (
              <div className="ac-th-empty">
                <div className="ac-empty-state">
                  <span className="ac-empty-icon" aria-hidden="true"><Icon name="chatAdd" size={18} /></span>
                  <p className="ac-empty-title">还没有对话</p>
                  <p className="ac-empty-text">和助手开始对话，它的工作过程和产出会随时显示在这里。</p>
                  <div className="ac-empty-action">
                    <button type="button" className="ac-button" onClick={onNewChat}>
                      <Icon name="pencil" size={14} />
                      开始对话
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              messages.map((message, index) =>
                message.role === "user" ? (
                  <UserMessage key={message.id} message={message} />
                ) : (
                  <AgentMessage key={message.id} message={message} first={messages[index - 1]?.role !== "agent"} now={now} title={title} />
                ),
              )
            )}
          </div>
        </div>
        {showJump ? (
          <button
            type="button"
            className="ac-th-jump"
            aria-label={["跳到最新", fresh > 0 ? `${fresh} 行新内容` : "", streaming ? "仍在输出" : ""].filter(Boolean).join("，")}
            aria-keyshortcuts="End"
            onClick={jump}
          >
            {streaming ? <span className="ac-th-jump__live" aria-hidden="true" /> : null}
            <span>跳到最新</span>
            {fresh > 0 ? <span className="ac-th-jump__count ac-th-num">· {fresh} 行新内容</span> : null}
            <Icon name="arrowDown" size={14} />
          </button>
        ) : null}
      </div>
      <div
        ref={foot}
        className="ac-th-foot"
        data-loading={loading || undefined}
        onKeyDownCapture={(event) => {
          if (loading && event.key === "Enter" && !event.shiftKey && (event.target as HTMLElement).matches("textarea")) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        onClickCapture={(event) => {
          if (loading && (event.target as HTMLElement).closest(".ac-cc-send")) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && (event.target as HTMLElement).matches("textarea") && streaming) {
            event.preventDefault();
            stop();
          }
        }}
      >
        <div className="ac-th-foot__col">
          {uploads.length > 0 || streaming ? (
            <div className="ac-th-above">
              {uploads.length > 0 ? (
                <ul className="ac-th-uploads" aria-label="附件">
                  {uploads.map((upload) => (
                    <li key={upload.id} className="ac-th-file ac-th-file--up" data-state={upload.state}>
                      <span className="ac-th-file__mark" aria-hidden="true"><FileGlyph name={upload.name} /></span>
                      <span className="ac-th-file__text">
                        <span className="ac-th-file__name ac-th-num" title={upload.name}>{upload.name}</span>
                        <span className="ac-th-file__meta ac-th-num">
                          {upload.state === "uploading" ? (
                            <>
                              <UploadRing value={upload.progress} />
                              {Math.round(upload.progress * 100)}% · {bytes(upload.size)}
                            </>
                          ) : (
                            bytes(upload.size)
                          )}
                        </span>
                      </span>
                      <button
                        type="button"
                        className="ac-th-file__x"
                        aria-label={`${upload.state === "uploading" ? "取消上传" : "移除"} ${upload.name}`}
                        title={upload.state === "uploading" ? "取消" : "移除"}
                        onClick={() => setUploads((list) => list.filter((item) => item.id !== upload.id))}
                      >
                        <Icon name="close" size={12} />
                      </button>
                      {upload.state === "uploading" ? (
                        <span className="ac-th-file__bar" aria-hidden="true"><span style={{ transform: `scaleX(${upload.progress})` }} /></span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : null}
              {streaming ? (
                <button type="button" className="ac-th-stop-pill" aria-keyshortcuts="Escape" onClick={stop}>
                  <span className="ac-th-stop__square" aria-hidden="true" />
                  停止
                </button>
              ) : null}
            </div>
          ) : null}
          <Composer placeholder="可以问任何问题——会自动联网搜索" tray={false} onSend={send} onAttach={(id) => id === "files" && fileInput.current?.click()} />
          <input
            ref={fileInput}
            type="file"
            multiple
            hidden
            tabIndex={-1}
            onChange={(event) => {
              attach(event.target.files);
              event.target.value = "";
            }}
          />
        </div>
      </div>
      <p className="ac-th-sr" role="status" aria-live="polite">{status}</p>
    </div>
  );
}
