import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUp, ChevronDown, Paperclip, Send, X } from "lucide-react";
import { useFrame } from "../ai-chat-shell/app-shell";
import { ClaudeLogo } from "../ai-chat-shell/brand";
import { MenuRows, useShellTheme } from "../ai-chat-shell/menu";
import { Menu } from "@base-ui/react/menu";
import { Addresses, type Contact } from "./addresses";
import type { Mail } from "./data";

const models = ["Opus 5.5", "Sonnet 5.5", "Haiku 5.5"];
const variable = "{名字}";
export type SendMail = (name: string, email: string, subject: string, body: string, file?: File) => void;
export function Pixel() {
  return (
    <span className="mi-pixel" aria-hidden>
      {[0, 1, 2, 1, 2, 3, 3].map((d, i) => (
        <i key={i} style={{ animationDelay: d * 120 + "ms" }} />
      ))}
    </span>
  );
}
export function FileButton({ file, change }: { file?: File; change: (file?: File) => void }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        hidden
        type="file"
        ref={input}
        onChange={(e) => {
          if (e.target.files?.[0]) change(e.target.files[0]);
          e.target.value = "";
        }}
      />
      <button
        className="ac-icon-btn"
        aria-label={file ? "移除 " + file.name : "添加附件"}
        data-tip={file ? "移除 " + file.name : "添加附件"}
        onClick={() => (file ? change() : input.current?.click())}
      >
        {file ? <X size={15} /> : <Paperclip size={14} strokeWidth={1.6} />}
      </button>
    </>
  );
}
function makeDraft(request: string) {
  const clean =
    request
      .trim()
      .replace(/^(请|帮我|写一封邮件|关于)\s*/g, "")
      .replace(/[。！？]$/, "") || request.trim();
  const call = /电话|通话|会议|开会|call|meeting/i.test(clean);
  const topic = clean.replace(/^(ask for a call about|约个?会讨论|安排会议讨论)\s*/i, "");
  const title = Array.from(call ? topic + "沟通安排" : clean)
    .slice(0, 36)
    .join("");
  const paragraph = call
    ? "下周方便抽出 20 分钟聊聊「" + topic + "」吗？我可以配合你的时间，请告诉我哪天比较合适。"
    : clean + "。想听听你的想法，如果还需要其他资料，我很乐意补充。";
  return { title, body: variable + "，你好！\n\n" + paragraph + "\n\n祝好，\n顾远" };
}
function highlightName(text: string) {
  const [first, ...rest] = text.split(variable);
  return (
    <>
      {first}
      {rest.map((part, i) => (
        <span key={i}>
          <mark>{variable}</mark>
          {part}
        </span>
      ))}
    </>
  );
}
function Stream({
  text,
  writing,
  prefix,
  body = false,
}: {
  text: string;
  writing: boolean;
  prefix?: ReactNode;
  body?: boolean;
}) {
  const node = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (writing && node.current) {
      node.current.scrollTop = node.current.scrollHeight;
      node.current.scrollLeft = node.current.scrollWidth;
    }
  }, [writing, text]);
  const chars = Array.from(text);
  return (
    <div ref={node} className={body ? "mi-output" : "mi-stream"} data-writing={writing || undefined}>
      {prefix}
      {writing && chars.length ? (
        <>
          {chars.slice(0, -1).join("")}
          <span key={text} className="mi-char">
            {chars.at(-1)}
          </span>
        </>
      ) : (
        text
      )}
    </div>
  );
}
export function Compose({ account, send, forward }: { account: string; send: SendMail; forward?: Mail }) {
  const { notify } = useFrame();
  const [people, setPeople] = useState<Contact[]>([]);
  const [subject, setSubject] = useState(forward ? "转发：" + forward.subject : "");
  const [body, setBody] = useState(
    forward
      ? "\n\n—— 转发邮件 ——\n" +
          "发件人：" +
          forward.name +
          " <" +
          forward.email +
          ">\n主题：" +
          forward.subject +
          "\n\n" +
          forward.body
      : "",
  );
  const [file, setFile] = useState<File>();
  const [model, setModel] = useState(0);
  const [prompt, ask] = useState<string>();
  const [draft, start] = useState<ReturnType<typeof makeDraft>>();
  const [editing, edit] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const modelsAnchor = useRef<HTMLDivElement>(null);
  const theme = useShellTheme();

  const busy = !!draft;
  const ready = !!people.length && !!body.trim() && !!subject.trim() && !busy;
  const name = people[0]?.name.split(" ")[0];
  const text = name ? body.replaceAll(variable, name) : body;
  function submit() {
    if (ready) send(people.map((c) => c.name).join("、"), people.map((c) => c.email).join(", "), subject, text, file);
  }
  function generate() {
    if (!prompt?.trim() || busy) return;
    if (!people.length) {
      notify("请先添加收件人", "alert");
      return;
    }
    start(makeDraft(prompt));
    ask(undefined);
    setBody("");
    setSubject("");
  }
  useEffect(() => {
    if (!draft) return;
    // Pause at the subject and paragraph boundaries. Treat the name chip as one character.
    const title = Array.from(draft.title);
    const tokens = [variable, ...Array.from(draft.body.slice(variable.length))];
    let index = 0;
    let timeout = window.setTimeout(step, 150);
    function step() {
      index++;
      if (index <= title.length) setSubject(title.slice(0, index).join(""));
      else setBody(tokens.slice(0, index - title.length).join(""));
      const last = index === title.length + tokens.length;
      const pause = index === title.length || tokens[index - title.length - 1] === "\n";
      timeout = window.setTimeout(last ? () => start(undefined) : step, pause ? 155 : index <= title.length ? 49 : 65);
    }
    return () => window.clearTimeout(timeout);
  }, [draft]);
  const chip = body.includes(variable) && !name;
  return (
    <section
      className="mi-editor mi-compose"
      aria-label="撰写邮件"
      onKeyDown={(e) => {
        if (e.key === "Escape" && prompt !== undefined) {
          e.preventDefault();
          e.stopPropagation();
          ask(undefined);
          trigger.current?.focus();
        }
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && !e.nativeEvent.isComposing) {
          e.preventDefault();
          submit();
        }
      }}
    >
      <Addresses account={account} people={people} change={setPeople} />
      <div className="mi-field mi-subject">
        <span>主题</span>
        {busy ? (
          <Stream text={subject} writing={!body} />
        ) : (
          <input aria-label="主题" placeholder="主题" value={subject} onChange={(e) => setSubject(e.target.value)} />
        )}
      </div>
      <div className="mi-body" aria-busy={busy}>
        {busy ? (
          <Stream
            body
            writing={!!body}
            prefix={body && (chip ? <mark>{variable}</mark> : name)}
            text={body.slice(variable.length)}
          />
        ) : (
          <>
            {chip && !editing && (
              <div className="mi-mirror" aria-hidden>
                {highlightName(text)}
              </div>
            )}
            <textarea
              aria-label="邮件正文"
              placeholder="撰写邮件…"
              value={text}
              data-mirror={(chip && !editing) || undefined}
              onChange={(e) => setBody(e.target.value)}
              onFocus={() => edit(true)}
              onBlur={(e) => {
                edit(false);
                e.target.scrollTop = 0;
              }}
            />
          </>
        )}
      </div>
      {file && (
        <button className="mi-upload" onClick={() => setFile(undefined)}>
          {file.name}
          <X size={13} />
        </button>
      )}
      {prompt !== undefined && (
        <div className="mi-prompt">
          <Pixel />
          <input
            autoFocus
            aria-label="起草要求"
            placeholder="想写些什么？例如，约个时间聊聊报价"
            value={prompt}
            onChange={(e) => ask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                e.stopPropagation();
                generate();
              }
            }}
          />
          <button aria-label="生成草稿" disabled={!prompt.trim()} onClick={generate}>
            <ArrowUp size={14} />
          </button>
        </div>
      )}
      <footer>
        <FileButton file={file} change={setFile} />
        <div ref={modelsAnchor} className="mi-ai" data-busy={busy || undefined}>
          <button
            ref={trigger}
            aria-label={busy ? "正在撰写邮件" : "AI 起草"}
            aria-expanded={prompt !== undefined}
            disabled={busy}
            onClick={() => ask(prompt === undefined ? "" : undefined)}
          >
            <Pixel />
            <span key={String(busy)} role="status">
              {busy ? "正在撰写邮件…" : "AI 起草"}
            </span>
          </button>
          <Menu.Root modal={false}>
            <Menu.Trigger aria-label={"选择模型，当前为 " + models[model]}>
              <ClaudeLogo />
              <ChevronDown size={11} />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner
                anchor={modelsAnchor}
                className="ac-menu-positioner"
                side="top"
                align="start"
                sideOffset={6}
              >
                <Menu.Popup className="ac-layer ac-menu mi-models" data-theme={theme}>
                  <MenuRows
                    theme={theme}
                    items={models.map((label, i) => ({
                      label,
                      logo: <ClaudeLogo />,
                      checked: i === model,
                      onSelect: () => setModel(i),
                    }))}
                  />
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        </div>
        <button className="mi-btn mi-primary" aria-label="发送" disabled={!ready} onClick={submit}>
          <Send size={14} strokeWidth={1.6} />
          <span>发送</span>
        </button>
      </footer>
    </section>
  );
}
