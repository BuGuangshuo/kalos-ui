"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import {
  BulbGlyph,
  CheckCircleGlyph,
  CheckGlyph,
  ChevronGlyph,
  ClaudeLogo,
  ClickUpLogo,
  ClipGlyph,
  CrossGlyph,
  DrawGlyph,
  FolderGlyph,
  FolderLineGlyph,
  GmailLogo,
  GoalGlyph,
  HandGlyph,
  MicGlyph,
  OpenAILogo,
  PlusGlyph,
  PluginDoc,
  RecordGlyph,
  SendGlyph,
  ShieldGlyph,
  SlackLogo,
  SparkGlyph,
} from "./brand";

export type ComposerApp = { id: string; name: string; Logo: () => ReactNode };
export type ComposerSettings = {
  model: string;
  approval: string;
  plan: boolean;
  folder: string | null;
  linked: string[];
};
export const DEFAULT_COMPOSER_SETTINGS: ComposerSettings = {
  model: "claude-fable-5-1", approval: "ask", plan: false, folder: null, linked: ["gmail"],
};

type Model = { id: string; name: string; description?: string; Logo?: () => ReactNode };
type Row = { id: string; label: string; description?: string; icon?: ReactNode; tone?: "alert"; checked?: boolean };
type Section = { title?: string; rows: Row[] };

export const COMPOSER_FOLDERS = ["Q3 营销活动", "品牌素材", "招聘", "市场调研"];
export const COMPOSER_APPS: ComposerApp[] = [
  { id: "gmail", name: "Gmail", Logo: GmailLogo },
  { id: "slack", name: "Slack", Logo: SlackLogo },
  { id: "clickup", name: "ClickUp", Logo: ClickUpLogo },
];
const MODELS: Model[] = [
  { id: "auto", name: "自动", Logo: SparkGlyph },
  { id: "claude-fable-5-1", name: "Claude Fable 5.1", Logo: ClaudeLogo },
  { id: "claude-opus-5-5", name: "Claude Opus 5.5", Logo: ClaudeLogo },
  { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", Logo: ClaudeLogo },
  { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", Logo: ClaudeLogo },
  { id: "gpt-5", name: "GPT-5", Logo: OpenAILogo },
  { id: "gpt-5-mini", name: "GPT-5 mini", Logo: OpenAILogo },
];
const APPROVALS = [
  { id: "ask", label: "请求批准", description: "编辑外部文件或联网前始终先询问", Icon: HandGlyph },
  { id: "auto", label: "替我批准", description: "仅在操作可能不安全时询问", Icon: CheckCircleGlyph },
  { id: "full", label: "完全访问", description: "可不受限制地访问互联网和电脑上的所有文件", Icon: ShieldGlyph, tone: "alert" as const },
];
const ADD: { title: string; rows: { id: string; label: string; description?: string; Icon: () => ReactNode }[] }[] = [
  {
    title: "添加",
    rows: [
      { id: "files", label: "文件和文件夹", Icon: ClipGlyph },
      { id: "claude", label: "附加 Claude", Icon: ClaudeLogo },
      { id: "folder", label: "在文件夹中工作", description: "为这个对话选择文件夹", Icon: FolderLineGlyph },
      { id: "goal", label: "目标", description: "设定一个持续推进的目标", Icon: GoalGlyph },
      { id: "plan", label: "计划模式", description: "开启计划模式", Icon: BulbGlyph },
      { id: "skill", label: "录制技能", Icon: RecordGlyph },
      { id: "draw", label: "绘图", description: "画一张草图", Icon: DrawGlyph },
    ],
  },
  {
    title: "插件",
    rows: [
      { id: "documents", label: "文档", description: "创建和编辑文档", Icon: () => <PluginDoc color="#3e7bfa" /> },
      { id: "pdf", label: "PDF", description: "读取、创建和校验 PDF", Icon: () => <PluginDoc color="#e5484d" /> },
    ],
  },
];
const BARS = 16;
const silence = () => Array.from({ length: BARS }, () => 0);
const MIN_LINES = 2;
const MAX_LINES = 4;
const MIRROR: CSSProperties = { position: "absolute", visibility: "hidden", height: 0, minHeight: 0, transition: "none", pointerEvents: "none", overflow: "hidden" };

type MenuId = "add" | "approval" | "model" | "folder" | "apps";

/** The message composer: approval mode, model, dictation, a folder and connected apps in the tray. */
export function Composer({
  placeholder = "输入消息…",
  dictation = "帮我起草一份本周进展的简短团队更新",
  onSend,
  folders = COMPOSER_FOLDERS,
  apps = COMPOSER_APPS,
  connected,
  defaultSettings = DEFAULT_COMPOSER_SETTINGS,
  startTop,
  settings,
  onSettingsChange,
  foot,
  tray = true,
  onAttach,
  value,
  onValueChange,
  onVoiceInput,
  hasAttachment = false,
  sendDisabled = false,
  maxLines = MAX_LINES,
}: {
  placeholder?: string;
  dictation?: string;
  onSend?: (text: string) => void;
  folders?: string[];
  apps?: ComposerApp[];
  connected?: string[];
  defaultSettings?: ComposerSettings;
  /** Viewport position of the welcome composer before the first message was sent. */
  startTop?: number;
  settings?: ComposerSettings;
  onSettingsChange?: (settings: ComposerSettings) => void;
  /** Replaces the tray's folder and apps row. */
  foot?: ReactNode;
  tray?: boolean;
  /** A choice from the + menu, e.g. "files". */
  onAttach?: (id: string) => void;
  value?: string;
  onValueChange?: (value: string) => void;
  onVoiceInput?: () => void;
  hasAttachment?: boolean;
  sendDisabled?: boolean;
  maxLines?: number;
}) {
  const [localSettings, setLocalSettings] = useState(() => ({ ...defaultSettings, linked: connected ?? defaultSettings.linked }));
  const currentSettings = settings ?? localSettings;
  const { approval, plan, folder, linked } = currentSettings;
  const model = MODELS.find((item) => item.id === currentSettings.model) ?? MODELS[0];
  function changeSettings(change: Partial<ComposerSettings>) {
    const next = { ...currentSettings, ...change };
    if (!settings) setLocalSettings(next);
    onSettingsChange?.(next);
  }
  const [approvalMorph, setApprovalMorph] = useState(false);
  const [draftText, setDraftText] = useState("");
  const text = value ?? draftText;
  function setText(next: string) {
    if (value === undefined) setDraftText(next);
    onValueChange?.(next);
  }
  const [modelMorph, setModelMorph] = useState(false);
  const [menu, setMenu] = useState<MenuId | null>(null);
  const [recording, setRecording] = useState(false);
  const [heard, setHeard] = useState("");
  const [levels, setLevels] = useState(silence);
  const [status, setStatus] = useState("");
  const [lines, setLines] = useState(MIN_LINES);
  const body = useRef<HTMLElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const mirror = useRef<HTMLTextAreaElement>(null);
  const draft = useRef<HTMLDivElement>(null);
  const modelButton = useRef<HTMLButtonElement>(null);
  const approvalButton = useRef<HTMLButtonElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const folderButton = useRef<HTMLButtonElement>(null);
  const appsButton = useRef<HTMLButtonElement>(null);
  const modelWidth = useRef(0);

  useLayoutEffect(() => {
    const card = body.current?.parentElement;
    if (startTop === undefined || !card || !card.offsetWidth) return;
    const box = card.getBoundingClientRect();
    const scale = box.width / card.offsetWidth || 1;
    const motion = card.animate(
      [{ transform: `translateY(${(startTop - box.top) / scale}px)` }, { transform: "none" }],
      { duration: 720, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    field.current?.focus({ preventScroll: true });
    return () => motion.cancel();
  }, [startTop]);

  const toggle = (id: MenuId) => setMenu((current) => (current === id ? null : id));
  const arrowOpens = (id: MenuId) => (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setMenu(id);
    }
  };

  // The field grows from two to four lines with what's written (or heard).
  useLayoutEffect(() => {
    const element = field.current;
    const copy = mirror.current;
    if (!element || !copy) return;
    copy.style.width = `${element.offsetWidth}px`;
    const height = Math.max(copy.scrollHeight, heard ? (draft.current?.scrollHeight ?? 0) : 0);
    const line = parseFloat(getComputedStyle(element).lineHeight) || 1;
    setLines(Math.min(maxLines, Math.max(MIN_LINES, Math.round(height / line))));
  }, [text, heard, maxLines]);

  // A new model's name slides in and the button eases to its new width.
  useLayoutEffect(() => {
    const button = modelButton.current;
    if (!button) return;
    const width = button.offsetWidth;
    const before = modelWidth.current;
    modelWidth.current = width;
    if (!modelMorph || !before || Math.abs(before - width) < 0.5) return;
    button.animate([{ width: `${before}px` }, { width: `${width}px` }], { duration: 460, easing: "cubic-bezier(0.25, 1, 0.5, 1)" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model.id]);

  // Dictation: words arrive one by one while the trace moves.
  useEffect(() => {
    if (!recording) return;
    const words = [...dictation];
    let count = 0;
    const write = window.setInterval(() => {
      count = Math.min(words.length, count + 2);
      setHeard(words.slice(0, count).join(""));
    }, 320);
    const trace = window.setInterval(() => {
      const level = count < words.length && Math.random() > 0.3 ? 0.3 + Math.random() * 0.7 : 0;
      setLevels((list) => [...list.slice(1), level]);
    }, 120);
    return () => {
      window.clearInterval(write);
      window.clearInterval(trace);
    };
  }, [recording, dictation]);

  const pickFolder = (name: string) => {
    const next = folder === name ? null : name;
    changeSettings({ folder: next });
    setMenu(null);
    setStatus(next ? `正在 ${next} 中工作。` : "未选择文件夹。");
    folderButton.current?.focus();
  };
  const toggleApp = (id: string) => {
    const on = !linked.includes(id);
    changeSettings({ linked: on ? [...linked, id] : linked.filter((item) => item !== id) });
    setMenu(null);
    setStatus(`${apps.find((app) => app.id === id)?.name} ${on ? "已连接" : "已断开"}。`);
    (tray ? appsButton : addButton).current?.focus();
  };
  const pickApproval = (id: string) => {
    if (id !== approval) setApprovalMorph(true);
    changeSettings({ approval: id });
    setMenu(null);
    setStatus(`已选择“${APPROVALS.find((item) => item.id === id)?.label}”。`);
    approvalButton.current?.focus();
  };
  const pickAdd = (id: string) => {
    if (id === "apps") return setMenu("apps");
    setMenu(null);
    onAttach?.(id);
    if (id === "plan") {
      setStatus(plan ? "计划模式已关闭。" : "计划模式已开启。");
      changeSettings({ plan: !plan });
    }
    if (id === "folder" && folders.length > 0 && !foot) return setMenu("folder");
    addButton.current?.focus();
  };
  const pickModel = (next: Model) => {
    if (next.id !== model.id) setModelMorph(true);
    changeSettings({ model: next.id });
    setMenu(null);
    setStatus(`已选择 ${next.name}。`);
    modelButton.current?.focus();
  };
  const record = () => {
    setMenu(null);
    setHeard("");
    setLevels(silence());
    setRecording(true);
    setStatus("正在录音，按 Esc 放弃。");
  };
  const stopRecording = (keep: boolean) => {
    setRecording(false);
    if (keep && heard) {
      setText(text.trim() ? `${text.trimEnd()}${heard}` : heard);
      setStatus("录音已添加到消息中。");
    } else setStatus("录音已放弃。");
    setHeard("");
    field.current?.focus();
  };
  const ready = !sendDisabled && (hasAttachment || text.trim().length > 0);
  const send = () => {
    if (!ready) return;
    onSend?.(text.trim());
    setText("");
    setStatus("消息已发送。");
    field.current?.focus();
  };
  const current = APPROVALS.find((item) => item.id === approval) ?? APPROVALS[0];
  const closeMenu = () => setMenu(null);
  const ApprovalIcon = current.Icon;
  const ModelLogo = model.Logo;

  return (
    <div className="ac-cc" data-tray={tray ? undefined : "off"}>
      <section
        ref={body}
        className="ac-cc-body"
        data-recording={recording}
        style={{ "--ac-cc-lines": lines } as CSSProperties}
        aria-label="消息编辑器"
        onKeyDown={(event) => {
          if (event.key === "Escape" && recording) {
            event.preventDefault();
            stopRecording(false);
          }
        }}
      >
        <div
          className="ac-cc-write"
          onPointerDown={(event) => {
            if ((event.target as HTMLElement).closest("button, textarea, input")) return;
            event.preventDefault();
            field.current?.focus();
          }}
        >
          <div className="ac-cc-field">
            <textarea ref={mirror} className="ac-cc-message" value={text} readOnly tabIndex={-1} aria-hidden="true" inert dir="auto" style={MIRROR} />
            <textarea
              ref={field}
              className="ac-cc-message"
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  send();
                }
              }}
              placeholder={placeholder}
              aria-label="消息"
              spellCheck={false}
              readOnly={recording}
              dir="auto"
            />
            <div ref={draft} className="ac-cc-draft" aria-hidden="true" dir="auto">
              {text}
              <span className="ac-cc-heard">{heard}</span>
            </div>
          </div>
          <div className="ac-cc-tools">
            <div className="ac-cc-group">
              <button
                ref={addButton}
                type="button"
                className="ac-cc-icon-btn"
                aria-label="添加"
                aria-haspopup="menu"
                aria-expanded={menu === "add"}
                onClick={() => toggle("add")}
                onKeyDown={arrowOpens("add")}
              >
                <PlusGlyph />
              </button>
              <button
                ref={approvalButton}
                type="button"
                className="ac-cc-approval"
                data-tone={current.tone}
                aria-haspopup="listbox"
                aria-expanded={menu === "approval"}
                onClick={() => toggle("approval")}
                onKeyDown={arrowOpens("approval")}
              >
                <span key={current.id} className="ac-cc-approval-face" data-morph={approvalMorph || undefined}>
                  <span className="ac-cc-approval-icon" aria-hidden="true"><ApprovalIcon /></span>
                  <span className="ac-cc-approval-text">{current.label}</span>
                </span>
              </button>
            </div>
            <div className="ac-cc-swap">
              <div className="ac-cc-group ac-cc-end" inert={recording}>
                <button
                  ref={modelButton}
                  type="button"
                  className="ac-cc-model"
                  aria-haspopup="listbox"
                  aria-expanded={menu === "model"}
                  onClick={() => toggle("model")}
                  onKeyDown={arrowOpens("model")}
                >
                  <span key={model.id} className="ac-cc-model-face" data-morph={modelMorph || undefined}>
                    {ModelLogo && model.id !== "auto" ? (
                      <span className="ac-cc-model-logo" aria-hidden="true"><ModelLogo /></span>
                    ) : null}
                    <span className="ac-cc-model-name" title={model.name} dir="auto">{model.name}</span>
                  </span>
                  <span className="ac-cc-chevron" aria-hidden="true"><ChevronGlyph /></span>
                </button>
                <button type="button" className="ac-cc-icon-btn" aria-label="语音输入" onClick={onVoiceInput ?? record}>
                  <MicGlyph />
                </button>
                <button type="button" className="ac-cc-send" aria-label="发送消息" disabled={!ready} onClick={send}>
                  <SendGlyph />
                </button>
              </div>
              <div className="ac-cc-group ac-cc-end ac-cc-voice" inert={!recording}>
                <span className="ac-cc-trace" aria-hidden="true">
                  {levels.map((level, index) => (
                    <span key={index} style={{ height: Math.max(2, level * 16) }} />
                  ))}
                </span>
                <button type="button" className="ac-cc-button" aria-label="放弃录音" onClick={() => stopRecording(false)}>
                  <CrossGlyph />
                </button>
                <button type="button" className="ac-cc-send" aria-label="使用录音" onClick={() => stopRecording(true)}>
                  <CheckGlyph />
                </button>
              </div>
            </div>
          </div>
        </div>
        {tray ? (
          foot ? (
            <div className="ac-cc-foot" data-custom="">
              {foot}
            </div>
          ) : (
            <div className="ac-cc-foot">
              {folders.length > 0 ? (
                <button
                  ref={folderButton}
                  type="button"
                  className="ac-cc-row ac-cc-row--folder"
                  aria-haspopup="listbox"
                  aria-expanded={menu === "folder"}
                  onClick={() => toggle("folder")}
                  onKeyDown={arrowOpens("folder")}
                >
                  <span className="ac-cc-folder" aria-hidden="true"><FolderGlyph /></span>
                  <span className="ac-cc-row-label" title={folder ?? undefined} dir="auto">{folder ?? "在文件夹中工作"}</span>
                </button>
              ) : null}
              {apps.length > 0 ? (
                <button
                  ref={appsButton}
                  type="button"
                  className="ac-cc-row ac-cc-row--apps"
                  aria-haspopup="menu"
                  aria-expanded={menu === "apps"}
                  onClick={() => toggle("apps")}
                  onKeyDown={arrowOpens("apps")}
                >
                  连接应用
                  <span className="ac-cc-logos" aria-hidden="true">
                    {apps.slice(0, 3).map((app) => (
                      <span key={app.id} className="ac-cc-logo"><app.Logo /></span>
                    ))}
                  </span>
                </button>
              ) : null}
            </div>
          )
        ) : null}
        <MorphMenu
          open={menu === "add"}
          role="menu"
          label="添加到对话"
          inline
          wide
          sections={ADD.map((section) => ({
            title: section.title,
            rows: section.rows.flatMap((row): Row[] => {
              if (!tray && row.id === "folder") {
                if (!apps.length) return [];
                const Logo = apps[0].Logo;
                return [{ id: "apps", label: "连接应用", description: linked.length ? `已连接 ${linked.length} 个` : undefined, icon: <Logo /> }];
              }
              return [
                {
                  id: row.id,
                  label: row.label,
                  description: row.id === "plan" && plan ? "关闭计划模式" : row.description,
                  icon: <row.Icon />,
                  checked: row.id === "plan" ? plan : undefined,
                },
              ];
            }),
          }))}
          anchor={addButton}
          container={body}
          onPick={pickAdd}
          onClose={closeMenu}
        />
        <MorphMenu
          open={menu === "approval"}
          label="如何批准操作？"
          head={
            <>
              <span>如何批准操作？</span>
              <button type="button" className="ac-cc-menu-link">了解更多</button>
            </>
          }
          width={468}
          align="start"
          sections={[{ rows: APPROVALS.map((item) => ({ id: item.id, label: item.label, description: item.description, icon: <item.Icon />, tone: item.tone, checked: item.id === approval })) }]}
          anchor={approvalButton}
          container={body}
          onPick={pickApproval}
          onClose={closeMenu}
        />
        <MorphMenu
          open={menu === "model"}
          label="选择模型"
          sections={[{ rows: MODELS.map((item) => ({ id: item.id, label: item.name, description: item.description, icon: item.Logo ? <item.Logo /> : undefined, checked: item.id === model.id })) }]}
          anchor={modelButton}
          container={body}
          onPick={(id) => pickModel(MODELS.find((item) => item.id === id) ?? model)}
          onClose={closeMenu}
        />
        {tray && !foot && folders.length > 0 ? (
          <MorphMenu
            open={menu === "folder"}
            label="在文件夹中工作"
            align="start"
            sections={[{ title: "在文件夹中工作", rows: folders.map((name) => ({ id: name, label: name, icon: <FolderLineGlyph />, checked: name === folder })) }]}
            anchor={folderButton}
            container={body}
            onPick={pickFolder}
            onClose={closeMenu}
          />
        ) : null}
        {(!tray || !foot) && apps.length > 0 ? (
          <MorphMenu
            open={menu === "apps"}
            role="menu"
            label="应用"
            align={tray ? undefined : "start"}
            sections={[{ title: "应用", rows: apps.map((app) => ({ id: app.id, label: app.name, icon: <app.Logo />, checked: linked.includes(app.id) })) }]}
            anchor={tray ? appsButton : addButton}
            container={body}
            onPick={toggleApp}
            onClose={closeMenu}
          />
        ) : null}
      </section>
      <p className="ac-sr" aria-live="polite">{status}</p>
    </div>
  );
}

/** The nearest clipping ancestor's box: the menu stays inside it. */
function bounds(element: HTMLElement) {
  for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(parent);
    if (overflowX !== "visible" || overflowY !== "visible") {
      const box = parent.getBoundingClientRect();
      return { top: Math.max(box.top, 0), left: Math.max(box.left, 0), right: Math.min(box.right, window.innerWidth), bottom: Math.min(box.bottom, window.innerHeight) };
    }
  }
  return { top: 0, left: 0, right: window.innerWidth, bottom: window.innerHeight };
}

type Place = { top: number; left: number; width: number; up: boolean; fromTop: number; fromLeft: number; fromRadius: number };

/** A listbox or menu that opens out of its button, placed above or below inside the composer. */
function MorphMenu({
  open,
  role = "listbox",
  label,
  head,
  sections,
  anchor,
  container,
  align = "end",
  width = 260,
  wide = false,
  inline = false,
  onPick,
  onClose,
}: {
  open: boolean;
  role?: "listbox" | "menu";
  label: string;
  head?: ReactNode;
  sections: Section[];
  anchor: RefObject<HTMLElement | null>;
  container: RefObject<HTMLElement | null>;
  align?: "start" | "end";
  width?: number;
  /** As wide as the composer, over it. */
  wide?: boolean;
  inline?: boolean;
  onPick: (id: string) => void;
  /** Escape hands the focus back to the button first. */
  onClose: () => void;
}) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const rows = sections.flatMap((section) => section.rows);
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState<Place>({ top: 0, left: 0, width, up: true, fromTop: 0, fromLeft: 0, fromRadius: 0 });
  const [fill, setFill] = useState({ y: 0, h: 0, glide: false });
  const [lit, setLit] = useState(false);
  const litBefore = useRef(false);
  const [shown, setShown] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [more, setMore] = useState(false);
  const [hidden, setHidden] = useState(true);
  const checkMore = () => {
    const element = panel.current;
    if (element) setMore(element.scrollTop + element.clientHeight < element.scrollHeight - 2);
  };

  /* eslint-disable react-hooks/set-state-in-effect -- the menu measures itself before it shows */
  useLayoutEffect(() => {
    if (!open) {
      setShown(false);
      const timer = window.setTimeout(() => setHidden(true), 320);
      return () => window.clearTimeout(timer);
    }
    if (hidden) {
      setHidden(false);
      return;
    }
    const button = anchor.current;
    const box = container.current;
    const element = panel.current;
    if (!button || !box || !element) return;
    const at = button.getBoundingClientRect();
    const frame = box.getBoundingClientRect();
    const room = bounds(box);
    const scale = frame.width / (box.offsetWidth || frame.width) || 1;
    const size = Math.min(wide ? box.offsetWidth : width, (room.right - room.left) / scale - 16);
    element.style.width = `${size}px`;
    element.style.maxHeight = "";
    const sizeOnScreen = size * scale;
    const height = element.offsetHeight * scale;
    const gap = 8 * scale;
    const lift = wide ? -6 * scale : 0;
    const margin = 8 * scale;
    const from = wide ? frame : at;
    const above = from.top + lift - (room.top + margin);
    const below = room.bottom - margin - (from.bottom + gap);
    const up = wide ? above >= Math.min(height, 160 * scale) || above >= below : above >= height || above >= below;
    const fit = Math.min(height, Math.max(0, up ? above : below));
    const clampTo = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));
    const top = clampTo(up ? from.top + lift - fit : from.bottom + gap, room.top + margin, room.bottom - margin - fit);
    const left = clampTo(wide ? frame.left : align === "start" ? at.left : at.right - sizeOnScreen, room.left + margin, room.right - margin - sizeOnScreen);
    const fromLeft = clampTo(at.left - left, 0, sizeOnScreen - 1) / scale;
    const fromTop = (up ? clampTo(fit - at.height, 0, fit - 1) : 0) / scale;
    element.style.maxHeight = `${fit / scale}px`;
    setPlace({ top: (top - frame.top) / scale, left: (left - frame.left) / scale, width: size, up, fromTop, fromLeft, fromRadius: 6 });
    setActive(Math.max(0, rows.findIndex((row) => row.checked)));
    setLit(false);
    setPlacing(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, hidden]);

  // Placed while closed (clipped to the button), then opened on the next frame so the clip animates.
  useLayoutEffect(() => {
    if (!open || shown || !panel.current) return;
    void getComputedStyle(panel.current).clipPath;
    setPlacing(false);
    setShown(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (shown) {
      panel.current?.focus({ preventScroll: true });
      if (panel.current?.matches(":focus-visible")) setLit(true);
    }
    checkMore();
  }, [shown]);

  useLayoutEffect(() => {
    const row = items.current[active];
    if (row) setFill({ y: row.offsetTop, h: row.offsetHeight, glide: litBefore.current && lit });
    const element = panel.current;
    if (row && element && open) {
      if (row.offsetTop < element.scrollTop) element.scrollTop = row.offsetTop - 4;
      else if (row.offsetTop + row.offsetHeight > element.scrollTop + element.clientHeight) element.scrollTop = row.offsetTop + row.offsetHeight - element.clientHeight + 4;
    }
    litBefore.current = lit;
  }, [active, open, lit]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!panel.current?.contains(target) && !anchor.current?.contains(target)) onClose();
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open, onClose, anchor]);

  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    const onPanel = event.target === panel.current;
    const link = panel.current?.querySelector<HTMLElement>(".ac-cc-menu-head :is(a, button)");
    if (event.key === "Tab" && link && onPanel !== event.shiftKey) {
      event.preventDefault();
      (onPanel ? link : panel.current)?.focus({ preventScroll: true });
      return;
    }
    if (!onPanel && event.key !== "Tab" && event.key !== "Escape") return;
    const last = rows.length - 1;
    const moves: Record<string, number> = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last };
    if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key]);
      setLit(true);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onPick(rows[active].id);
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      anchor.current?.focus();
      onClose();
    } else if (event.key === "Tab") {
      anchor.current?.focus({ preventScroll: true });
      onClose();
    }
  };

  let index = -1;
  return (
    <div
      className="ac-cc-menu"
      data-open={shown}
      data-placing={placing}
      data-up={place.up}
      data-inline={inline || undefined}
      data-above={(wide && place.up) || undefined}
      style={
        {
          display: hidden ? "none" : undefined,
          top: place.top,
          left: place.left,
          width: place.width,
          "--from-top": `${place.fromTop}px`,
          "--from-left": `${place.fromLeft}px`,
          "--from-bottom": place.up ? "0px" : `calc(100% - ${place.fromRadius * 2}px)`,
          "--from-radius": `${place.fromRadius}px`,
        } as CSSProperties
      }
      inert={!shown}
    >
      <div
        ref={panel}
        className="ac-cc-menu-panel"
        role={role}
        tabIndex={-1}
        aria-label={label}
        aria-activedescendant={`${id}-${active}`}
        onKeyDown={keys}
        onPointerLeave={() => setLit(false)}
        onScroll={checkMore}
        data-more={more || undefined}
      >
        <span className="ac-cc-menu-fill" aria-hidden="true" data-glide={fill.glide} style={{ transform: `translateY(${fill.y}px)`, height: fill.h, opacity: lit ? 1 : 0 }} />
        {head ? <div className="ac-cc-menu-head">{head}</div> : null}
        {sections.map((section, sectionIndex) => (
          <div key={sectionIndex} className="ac-cc-menu-section" role="group" aria-label={section.title}>
            {section.title ? <div className="ac-cc-menu-title" aria-hidden="true">{section.title}</div> : null}
            {section.rows.map((row) => {
              const at = ++index;
              return (
                <div
                  key={row.id}
                  ref={(element) => {
                    items.current[at] = element;
                  }}
                  id={`${id}-${at}`}
                  role={role === "listbox" ? "option" : row.checked === undefined ? "menuitem" : "menuitemcheckbox"}
                  aria-selected={role === "listbox" ? !!row.checked : undefined}
                  aria-checked={role === "menu" && row.checked !== undefined ? row.checked : undefined}
                  data-checked={row.checked || undefined}
                  data-tone={row.tone}
                  className="ac-cc-option"
                  onPointerEnter={() => {
                    setActive(at);
                    setLit(true);
                  }}
                  onClick={() => onPick(row.id)}
                >
                  <span className="ac-cc-option-logo" aria-hidden="true">{row.icon}</span>
                  <span className="ac-cc-option-text">
                    <span className="ac-cc-option-name" title={row.label} dir="auto">{row.label}</span>
                    {row.description ? <span className="ac-cc-option-desc" dir="auto">{row.description}</span> : null}
                  </span>
                  <span className="ac-cc-option-check" aria-hidden="true"><CheckGlyph /></span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
