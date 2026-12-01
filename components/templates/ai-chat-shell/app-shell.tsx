"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useThemeReveal } from "@/components/use-theme-reveal";
import { ChatTree, type Chat } from "./chat-tree";
import { CommandDialog, baseCommands, goCommands } from "./command";
import { Icon, type IconName } from "./icons";
import { Flag, ShellMenu, ShellThemeContext, type MenuEntry, type ShellTheme } from "./menu";
import { GettingStarted, NewsCards, type GuideGroup } from "./side-cards";
import { WorkAreaProvider, WorkPanes, WorkTabs, type WorkArea } from "./workspace";

export type NavItem = { label: string; icon: IconName; count?: number };
export type Rail = { items: NavItem[]; bottom?: NavItem[]; active?: string };
export type ThemePreference = "system" | "light" | "dark";
export type DemoMode = "data" | "loading" | "empty";

const NARROW = 900;
const WIDE = 1440;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const firstLetter = (text: string) => {
  const value = text.trim();
  if (!value) return "";
  const Segmenter = Intl.Segmenter;
  if (Segmenter) for (const part of new Segmenter().segment(value)) return part.segment;
  return Array.from(value)[0];
};
const countLabel = (count: number) => (count > 999 ? "999+" : String(Math.max(0, Math.round(count))));
const focusable = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>("button, [href], input, select, textarea, [tabindex]")].find(
    (element) => element.tabIndex >= 0 && !(element as HTMLButtonElement).disabled && element.getClientRects().length > 0 && getComputedStyle(element).visibility !== "hidden",
  );

export const SETUP: GuideGroup[] = [
  {
    id: "workspace",
    title: "设置工作区",
    tasks: [
      { id: "name", label: "为工作区命名", done: true },
      { id: "invite", label: "邀请团队成员" },
      { id: "connect", label: "连接第一个应用" },
    ],
  },
  {
    id: "work",
    title: "开始工作",
    tasks: [
      { id: "folder", label: "创建文件夹" },
      { id: "chat", label: "开始第一个对话" },
      { id: "upload", label: "上传文件" },
    ],
  },
  {
    id: "profile",
    title: "个性化设置",
    tasks: [
      { id: "avatar", label: "添加头像" },
      { id: "notify", label: "选择通知方式" },
    ],
  },
];

const LANGUAGES = [
  { label: "简体中文", flag: "cn" as const },
  { label: "English", flag: "gb" as const },
  { label: "Deutsch", flag: "de" as const },
  { label: "Français", flag: "fr" as const },
  { label: "Español", flag: "es" as const },
];

/* ---------- The frame: theme, the toast and the preview-state switcher ---------- */

type Frame = {
  theme: ShellTheme;
  preference: ThemePreference;
  setPreference: (next: ThemePreference, origin?: Element | null) => void;
  notify: (message: string) => void;
};
const FrameContext = createContext<Frame>({ theme: "light", preference: "system", setPreference: () => {}, notify: () => {} });
export const useFrame = () => useContext(FrameContext);

function hostPreference(): ThemePreference {
  const classes = document.documentElement.classList;
  if (classes.contains("dark")) return "dark";
  if (classes.contains("light")) return "light";
  return "system";
}
function subscribeHost(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}
const systemQuery = "(prefers-color-scheme: dark)";
function subscribeSystem(onChange: () => void) {
  const media = window.matchMedia(systemQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

const MODE_LABELS: Record<DemoMode, string> = { data: "Data", loading: "Loading", empty: "Empty" };

/** The template's root: follows the site theme, offers Data / Loading (/ Empty) states under the app. */
export function ChatFrame({ modes = ["data", "loading"], className, children }: {
  modes?: DemoMode[];
  className?: string;
  children: (mode: DemoMode) => ReactNode;
}) {
  const host = useSyncExternalStore(subscribeHost, hostPreference, () => "system" as const);
  const systemDark = useSyncExternalStore(subscribeSystem, () => window.matchMedia(systemQuery).matches, () => false);
  const [selection, setSelection] = useState({ host, preference: host });
  if (selection.host !== host) setSelection({ host, preference: host });
  const preference = selection.host === host ? selection.preference : host;
  const theme: ShellTheme = preference === "system" ? (systemDark ? "dark" : "light") : preference;
  const reveal = useThemeReveal();
  const [mode, setMode] = useState<DemoMode>("data");
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const switcher = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // The switcher sits under the middle of the main sheet.
  useLayoutEffect(() => {
    const frame = root.current;
    const main = frame?.querySelector<HTMLElement>(".ac-main");
    const pill = switcher.current;
    if (!frame || !main || !pill) return;
    const place = () => {
      const box = main.getBoundingClientRect();
      pill.style.left = box.width ? `${Math.round(box.left - frame.getBoundingClientRect().left + box.width / 2)}px` : "50%";
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(main);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [mode]);

  const frame: Frame = {
    theme,
    preference,
    setPreference: (next, origin) => {
      const dark = next === "system" ? systemDark : next === "dark";
      const apply = () => setSelection({ host, preference: next });
      if (dark === (theme === "dark") || !origin) apply();
      else void reveal(origin, apply);
    },
    notify: (text) => setToast({ id: Date.now(), text }),
  };

  return (
    <FrameContext.Provider value={frame}>
      <ShellThemeContext.Provider value={theme}>
        <div ref={root} className={["ac ac-frame", className].filter(Boolean).join(" ")} data-theme={theme} lang="zh-CN">
          <div className="ac-stage">
            {children(mode)}
            {toast ? (
              <div key={toast.id} className="ac-toast" role="status">
                <Icon name="tick" size={14} />
                <span>{toast.text}</span>
              </div>
            ) : null}
          </div>
          <div ref={switcher} className="ac-demo" role="radiogroup" aria-label="预览状态" lang="en">
            {modes.map((item) => (
              <button key={item} type="button" role="radio" aria-checked={mode === item} onClick={() => setMode(item)}>
                {MODE_LABELS[item]}
              </button>
            ))}
          </div>
        </div>
      </ShellThemeContext.Provider>
    </FrameContext.Provider>
  );
}

/* ---------- Skeleton helpers ---------- */

export function Skel({ width, height = 12, radius, className }: { width?: number | string; height?: number; radius?: number | string; className?: string }) {
  return <span className={["ac-skel", className].filter(Boolean).join(" ")} style={{ width: width ?? "100%", height, borderRadius: radius }} aria-hidden="true" />;
}

export function Loading({ label = "加载中", className, children }: { label?: string; className?: string; children: ReactNode }) {
  return (
    <div className={["ac-loading", className].filter(Boolean).join(" ")} role="status" aria-label={label} aria-busy="true">
      {children}
    </div>
  );
}

function ChatsSkeleton() {
  const groups: [number, number[]][] = [[56, [148]], [52, [118, 132, 156, 112, 96, 108]], [36, [124, 104]]];
  return (
    <Loading label="正在加载对话" className="ac-chats-skel">
      {groups.map(([label, rows], index) => (
        <div key={index} className="ac-group" data-skel="">
          <span className="ac-label"><Skel width={label} height={8} /></span>
          {rows.map((width, row) => (
            <span key={row} className="ac-item"><Skel width={width} height={10} /></span>
          ))}
        </div>
      ))}
    </Loading>
  );
}

/* ---------- Resizer ---------- */

function Resizer({ edge, label, value, initial, min, max, onChange, onDrag, root }: {
  edge: "left" | "right";
  label: string;
  value: number;
  initial: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  onDrag: (dragging: boolean) => void;
  root: RefObject<HTMLDivElement | null>;
}) {
  const start = useRef<{ x: number; width: number; scale: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const sign = edge === "left" ? 1 : -1;
  const end = () => {
    if (!start.current) return;
    start.current = null;
    setDragging(false);
    onDrag(false);
  };
  return (
    <div
      className="ac-resizer"
      data-edge={edge}
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      data-dragging={dragging || undefined}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        const box = root.current;
        const scale = box && box.offsetWidth ? box.getBoundingClientRect().width / box.offsetWidth : 1;
        start.current = { x: event.clientX, width: value, scale: scale || 1 };
        event.currentTarget.setPointerCapture(event.pointerId);
        event.preventDefault();
        setDragging(true);
        onDrag(true);
      }}
      onPointerMove={(event) => {
        const from = start.current;
        if (from) onChange(clamp(Math.round(from.width + ((event.clientX - from.x) / from.scale) * sign), min, max));
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onDoubleClick={() => onChange(initial)}
      onKeyDown={(event) => {
        const step = event.shiftKey ? 48 : 16;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          onChange(clamp(value + (event.key === "ArrowRight" ? step : -step) * sign, min, max));
        }
        if (event.key === "Home") onChange(min);
        if (event.key === "End") onChange(max);
      }}
    />
  );
}

/* ---------- The shell ---------- */

type Size = { default: number; min: number; max: number };

export function AppShell({
  children,
  active,
  onNavigate,
  workspace = "Acme",
  workspaceMeta = "专业版 · 8 位成员",
  user = { name: "Alex Morgan", initials: "AM" },
  nav = [],
  projects = [],
  chats,
  chatsLoading,
  onOpenChat,
  setup = SETUP,
  workArea,
  panelTitle = "工作区",
  defaultPanelOpen = true,
  sidebarWidth,
  panelWidth,
  sideCards = true,
  rail,
}: {
  children: ReactNode;
  active?: string;
  onNavigate?: (label: string) => void;
  workspace?: string;
  workspaceMeta?: string;
  user?: { name: string; initials: string; email?: string };
  nav?: NavItem[];
  projects?: string[];
  chats?: Chat[];
  chatsLoading?: boolean;
  onOpenChat?: (chat: Chat) => void;
  setup?: GuideGroup[];
  workArea?: WorkArea;
  panelTitle?: string;
  defaultPanelOpen?: boolean;
  sidebarWidth?: Partial<Size>;
  panelWidth?: Partial<Size>;
  sideCards?: boolean;
  rail?: Rail;
}) {
  const { theme, preference, setPreference, notify } = useFrame();
  const app = useRef<HTMLDivElement>(null);
  const userButton = useRef<HTMLButtonElement>(null);
  const overlayLayer = useRef<HTMLDivElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const side: Size = { default: 272, min: 220, max: 380, ...sidebarWidth };
  const panel: Size = { default: 360, min: 280, max: 560, ...panelWidth };
  const [collapsedPref, setCollapsed] = useState(false);
  const [sideWidth, setSideWidth] = useState(side.default);
  const [appWidth, setAppWidth] = useState(0);
  const scale = Math.max(1, appWidth / WIDE);
  const panelSize = { min: panel.min, default: Math.round(panel.default * scale), max: Math.round(panel.max * scale) };
  const [panelPick, setPanelPick] = useState<number | null>(null);
  const panelValue = clamp(panelPick ?? panelSize.default, panelSize.min, panelSize.max);
  const [panelOpen, setPanelOpen] = useState(defaultPanelOpen);
  const [resizing, setResizing] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const narrowRef = useRef(false);
  const [drawer, setDrawer] = useState(false);
  const [project, setProject] = useState<string | null>(null);
  const [search, setSearch] = useState(false);
  const [language, setLanguage] = useState("简体中文");
  const [workspaceName, setWorkspaceName] = useState(workspace);
  const email = user.email ?? `${user.name.split(/\s+/)[0].toLowerCase()}@${workspace.toLowerCase().replace(/[^a-z0-9]/g, "") || "example"}.com`;
  const tabs = workArea?.tabs.length ?? 0;
  const reveal = workArea?.reveal ?? 0;

  // Under 900px the sidebar and the work area turn into drawers.
  useLayoutEffect(() => {
    const element = app.current;
    if (!element) return;
    const measure = () => {
      setAppWidth(element.offsetWidth);
      const isNarrow = element.offsetWidth <= NARROW;
      if (isNarrow === narrowRef.current) return;
      narrowRef.current = isNarrow;
      setNarrow(isNarrow);
      if (!isNarrow) setDrawer(false);
      setPanelOpen(!isNarrow && defaultPanelOpen);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const collapsed = collapsedPref && !narrow;
  // The column eases to its new width while the sidebar's content fades; the compact layout comes after.
  const [folding, setFolding] = useState<"in" | "out" | null>(null);
  const fold = (close: boolean) => {
    if (close === collapsedPref || folding) return;
    if (close) setFolding("in");
    else {
      setCollapsed(false);
      setFolding("out");
    }
  };
  useEffect(() => {
    if (!folding) return;
    const timer = window.setTimeout(() => {
      if (folding === "in") setCollapsed(true);
      setFolding(null);
    }, 420);
    return () => window.clearTimeout(timer);
  }, [folding]);
  // With the icon rail the whole column folds away: the focus moves to the button that brings it back, and back again.
  const wasCollapsed = useRef(collapsedPref);
  useEffect(() => {
    if (!rail || folding || wasCollapsed.current === collapsedPref) return;
    wasCollapsed.current = collapsedPref;
    const element = app.current;
    const active = document.activeElement;
    if (!element) return;
    if (!collapsedPref && (!active || active === document.body || active.classList.contains("ac-side-open"))) {
      element.querySelector<HTMLElement>(".ac-side-fold")?.focus({ preventScroll: true });
      return;
    }
    if (!active || active === document.body) return;
    if (collapsedPref && element.querySelector(":scope > .ac-side")?.contains(active) && !element.querySelector(".ac-rail")?.contains(active)) {
      element.querySelector<HTMLElement>(":scope > .ac-side-open")?.focus({ preventScroll: true });
    }
  }, [collapsedPref, folding, rail]);
  const sideHidden = narrow ? !drawer : false;
  const overlay = narrow ? (drawer ? "side" : workArea && panelOpen ? "panel" : null) : null;

  // A drawer takes the focus when it opens and gives it back to its button when it closes.
  const lastOverlay = useRef<typeof overlay>(null);
  useEffect(() => {
    const element = app.current;
    const before = lastOverlay.current;
    lastOverlay.current = overlay;
    if (!element || before === overlay) return;
    if (overlay) {
      const target = element.querySelector<HTMLElement>(overlay === "side" ? ":scope > .ac-side" : ":scope > .ac-panel");
      if (target) focusable(target)?.focus({ preventScroll: true });
    } else if (before) {
      const closed = element.querySelector<HTMLElement>(before === "side" ? ":scope > .ac-side" : ":scope > .ac-panel");
      const current = document.activeElement;
      if (!current || current === document.body || closed?.contains(current)) {
        element.querySelector<HTMLElement>(before === "side" ? ":scope > .ac-side-open" : ":scope > .ac-panel-open")?.focus({ preventScroll: true });
      }
    }
  }, [overlay]);

  // Opening a file shows the work area.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (reveal) setPanelOpen(true);
  }, [reveal]);

  // Closing the last tab closes the work area; its button gets the focus.
  const lastTabs = useRef(tabs);
  const refocusPanel = useRef(false);
  useEffect(() => {
    const before = lastTabs.current;
    lastTabs.current = tabs;
    if (!workArea || before === 0 || tabs > 0) return;
    refocusPanel.current = true;
    setPanelOpen(false);
  }, [tabs, workArea]);
  useEffect(() => {
    if (panelOpen || !refocusPanel.current) return;
    refocusPanel.current = false;
    app.current?.querySelector<HTMLElement>(":scope > .ac-panel-open")?.focus({ preventScroll: true });
  }, [panelOpen]);

  useEffect(() => {
    if (!drawer) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && !event.defaultPrevented && setDrawer(false);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [drawer]);
  useEffect(() => {
    if (!narrow || !panelOpen) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && !event.defaultPrevented && setPanelOpen(false);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [narrow, panelOpen]);
  useEffect(() => {
    const open = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearch(true);
      }
    };
    document.addEventListener("keydown", open);
    return () => document.removeEventListener("keydown", open);
  }, []);

  const go = (label: string) => {
    setDrawer(false);
    onNavigate?.(label);
  };
  const openPanel = () => {
    if (workArea && workArea.tabs.length === 0) workArea.reset();
    setPanelOpen(true);
  };

  const workspaceItems: MenuEntry[] = [
    { label: "邀请成员", icon: "userAdd", onSelect: () => go("成员") },
    { label: "工作区设置", icon: "settings", divider: true, onSelect: () => go("成员") },
    { label: "数据分析", icon: "analytics", onSelect: () => go("数据分析") },
    { label: "账单", icon: "card", onSelect: () => go("账单") },
    { label: "用量与限额", icon: "activity", onSelect: () => go("账单") },
    { label: "成员", icon: "users", onSelect: () => go("成员") },
    {
      label: "了解更多",
      icon: "info",
      divider: true,
      submenu: [
        { label: "文档", icon: "book" },
        { label: "更新日志", icon: "clock" },
        { label: "帮助与反馈", icon: "help" },
      ],
    },
    {
      label: "切换工作区",
      icon: "switch",
      divider: true,
      submenu: [
        { label: workspace, description: workspaceMeta, checked: workspaceName === workspace, onSelect: () => setWorkspaceName(workspace) },
        { label: "个人空间", description: "免费版", checked: workspaceName === "个人空间", onSelect: () => setWorkspaceName("个人空间") },
        { label: "创建工作区", icon: "plus", divider: true, onSelect: () => notify("已创建工作区") },
      ],
    },
  ];
  const workspaceMenu = (
    <ShellMenu
      className="ac-menu-wide"
      items={workspaceItems}
      trigger={
        <button className="ac-workspace" type="button">
          <span className="ac-logo">{firstLetter(workspaceName).toUpperCase()}</span>
          <span className="ac-workspace-name" title={workspaceName}>{workspaceName}</span>
          <Icon name="chevronDown" size={13} />
        </button>
      }
    />
  );
  const userMenu = (
    <ShellMenu
      side="top"
      className={rail ? "ac-menu-account" : "ac-menu-user"}
      header={
        <span className="ac-account">
          <span className="ac-initials">{user.initials}</span>
          <span className="ac-account-text">
            <b>{user.name}</b>
            <small>{email}</small>
          </span>
        </span>
      }
      items={[
        {
          label: "语言",
          icon: "language",
          divider: true,
          submenu: LANGUAGES.map((item) => ({ label: item.label, logo: <Flag code={item.flag} />, checked: item.label === language, onSelect: () => setLanguage(item.label) })),
        },
        {
          label: "外观",
          icon: "palette",
          submenu: [
            { label: "跟随系统", icon: "monitor", checked: preference === "system", onSelect: () => setPreference("system", userButton.current) },
            { label: "浅色", icon: "sun", checked: preference === "light", onSelect: () => setPreference("light", userButton.current) },
            { label: "深色", icon: "moon", checked: preference === "dark", onSelect: () => setPreference("dark", userButton.current) },
          ],
        },
        { label: "集成", icon: "plug", onSelect: () => go("集成") },
        { label: "设置", icon: "settings", onSelect: () => go("设置") },
        { label: "下载应用", icon: "download", divider: true, onSelect: () => notify("正在准备下载") },
        { label: "更新日志", icon: "clock", divider: true },
        { label: "了解更多", icon: "info", submenu: [{ label: "文档", icon: "book" }, { label: "帮助与反馈", icon: "help" }] },
        { label: "退出登录", icon: "logout", divider: true, onSelect: () => notify("已退出登录") },
      ]}
      trigger={
        <button
          ref={userButton}
          type="button"
          className="ac-user"
          aria-label={rail ? user.name : undefined}
          title={collapsed || rail ? user.name : undefined}
        >
          <span className="ac-initials">{user.initials}</span>
          <span className="ac-user-name" title={user.name}>{user.name}</span>
          <Icon name="chevronDown" size={13} />
        </button>
      }
    />
  );

  const projectItems: MenuEntry[] = [
    { label: "全部项目", icon: "grid", checked: !project, onSelect: () => setProject(null) },
    ...projects.map((name, index) => ({ label: name, icon: "folderOpen" as const, checked: project === name, divider: index === 0, onSelect: () => setProject(name) })),
    { label: "新建项目", icon: "folderAdd", divider: true, onSelect: () => go("新建项目") },
  ];

  const railButton = (item: NavItem, index: number) => (
    <button
      key={`${index}-${item.label}`}
      type="button"
      className="ac-rail-item"
      aria-label={item.label}
      title={item.label}
      aria-current={rail?.active === item.label ? "page" : undefined}
      onClick={() => go(item.label)}
    >
      <Icon name={item.icon} size={18} />
      {item.count ? <span className="ac-rail-dot" aria-hidden="true" /> : null}
    </button>
  );

  const navButton = (item: NavItem, index: number) => (
    <button
      key={`${index}-${item.label}`}
      type="button"
      className="ac-item"
      aria-current={active === item.label ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      onClick={() => go(item.label)}
    >
      <Icon name={item.icon} size={16} />
      <span className="ac-item-text" title={item.label}>{item.label}</span>
      {item.count ? <span className="ac-count" title={item.count.toLocaleString()}>{countLabel(item.count)}</span> : null}
    </button>
  );

  const sidebar = (
    <>
      {rail ? (
        <header className="ac-side-head">
          <ShellMenu
            className="ac-menu-projects"
            title="项目"
            items={projectItems}
            trigger={
              <button className="ac-workspace" type="button">
                <span className="ac-workspace-name" title={project ?? "全部项目"}>{project ?? "全部项目"}</span>
                <Icon name="chevronDown" size={13} />
              </button>
            }
          />
          <span className="ac-side-tools">
            <button ref={searchButton} className="ac-icon-btn" type="button" aria-label="搜索" aria-keyshortcuts="Meta+K" aria-haspopup="dialog" aria-expanded={search} title="搜索 ⌘K" onClick={() => setSearch(true)}>
              <Icon name="search" size={16} />
            </button>
            <button
              className="ac-icon-btn ac-side-fold"
              type="button"
              aria-label={narrow ? "关闭侧栏" : "收起侧栏"}
              onClick={() => (narrow ? setDrawer(false) : fold(true))}
            >
              <Icon name="sidebarLeft" size={16} />
            </button>
          </span>
        </header>
      ) : (
        <>
          <header className="ac-side-head">
            {workspaceMenu}
            <span className="ac-side-tools">
              <button
                className="ac-icon-btn"
                type="button"
                aria-label={narrow ? "关闭侧栏" : collapsed ? "展开侧栏" : "收起侧栏"}
                title={collapsed ? "展开侧栏" : undefined}
                onClick={() => (narrow ? setDrawer(false) : fold(!collapsedPref))}
              >
                <Icon name="sidebarLeft" size={16} />
              </button>
            </span>
          </header>
          <button
            ref={searchButton}
            className="ac-search"
            type="button"
            title={collapsed ? "搜索 ⌘K" : undefined}
            aria-keyshortcuts="Meta+K"
            aria-haspopup="dialog"
            aria-expanded={search}
            onClick={() => setSearch(true)}
          >
            <Icon name="search" size={15} />
            <span>搜索…</span>
            <kbd>⌘K</kbd>
          </button>
        </>
      )}
      <nav className="ac-nav" aria-label="主菜单">
        <div className="ac-group">{nav.map(navButton)}</div>
        {chats && chatsLoading ? (
          <ChatsSkeleton />
        ) : chats ? (
          <ChatTree
            key={project ?? "all"}
            chats={project ? chats.filter((chat) => chat.folder === project) : chats}
            projects={project ? [project] : projects}
            loose={!project}
            collapsed={collapsed}
            active={active}
            onOpen={(chat) => (onOpenChat ? onOpenChat(chat) : go(chat.title))}
            onOpenProject={go}
            notify={notify}
          />
        ) : (
          <div className="ac-group">
            <span className="ac-label">项目</span>
            {projects.length === 0 ? <span className="ac-empty">暂无项目</span> : null}
            {projects.map((name, index) => navButton({ label: name, icon: "folderOpen" }, index))}
          </div>
        )}
      </nav>
      <div className="ac-foot">
        {sideCards ? <NewsCards workspace={workspaceName} onMore={() => go("更新日志")} /> : null}
        {sideCards ? <GettingStarted groups={setup} /> : null}
        {rail ? null : <span className="ac-user-anchor">{userMenu}</span>}
      </div>
    </>
  );

  const railNav = rail ? (
    <nav className="ac-rail" aria-label="应用">
      <ShellMenu
        items={workspaceItems}
        trigger={
          <button className="ac-rail-logo" type="button" aria-label={workspaceName} title={workspaceName}>
            {firstLetter(workspaceName).toUpperCase()}
          </button>
        }
      />
      <span className="ac-rail-line" aria-hidden="true" />
      {rail.items.map(railButton)}
      <span className="ac-rail-spacer" />
      {rail.bottom?.map(railButton)}
      {userMenu}
    </nav>
  ) : null;

  const commands = [
    ...baseCommands(theme === "dark"),
    goCommands([...nav, ...projects.map((name) => ({ label: name, icon: "folderOpen" as IconName }))]),
  ];

  return (
    <WorkAreaProvider value={workArea ?? null}>
      <div
        ref={app}
        className="ac-app"
        style={{ "--ac-side-w": `${sideWidth}px`, "--ac-panel-w": `${panelValue}px` } as CSSProperties}
        data-collapsed={collapsed || undefined}
        data-folding={(!narrow && folding) || undefined}
        data-rail={rail ? "" : undefined}
        data-drawer={(narrow && drawer) || undefined}
        data-panel={workArea ? (panelOpen ? "open" : "closed") : undefined}
        data-resizing={resizing || undefined}
      >
        {/* Overlays live in their own layer, so they never become a row of the app's grid */}
        <div ref={overlayLayer} className="ac-overlays" />
        <CommandDialog
          open={search}
          onOpenChange={setSearch}
          container={overlayLayer}
          groups={commands}
          onRun={(id) => {
            setSearch(false);
            if (id.startsWith("go:")) go(id.split(":").slice(2).join(":"));
            else if (id === "theme") setPreference(theme === "dark" ? "light" : "dark", searchButton.current);
          }}
        />
        <button
          className="ac-icon-btn ac-side-open"
          type="button"
          aria-label="打开侧栏"
          tabIndex={sideHidden || (rail && collapsed) ? 0 : -1}
          inert={!!overlay}
          onClick={() => (narrow ? setDrawer(true) : fold(false))}
        >
          <Icon name="sidebarLeft" size={16} />
        </button>
        {workArea ? (
          <button className="ac-icon-btn ac-panel-open" type="button" aria-label={`打开${panelTitle}`} tabIndex={panelOpen ? -1 : 0} inert={!!overlay} onClick={openPanel}>
            <Icon name="sidebarRight" size={16} />
          </button>
        ) : null}
        <div
          className="ac-scrim"
          aria-hidden="true"
          onClick={() => {
            setDrawer(false);
            if (narrow) setPanelOpen(false);
          }}
        />
        <aside className="ac-side" inert={sideHidden || overlay === "panel" || undefined}>
          {rail ? (
            <>
              {railNav}
              <div className="ac-side-col" inert={(collapsed && !folding) || undefined}>{sidebar}</div>
            </>
          ) : (
            sidebar
          )}
        </aside>
        {!sideHidden && !narrow && !collapsed && !folding ? (
          <Resizer edge="left" label="调整侧栏宽度" value={sideWidth} initial={side.default} min={side.min} max={side.max} onChange={setSideWidth} onDrag={setResizing} root={app} />
        ) : null}
        <main className="ac-main" inert={!!overlay}>
          {children}
        </main>
        {workArea && panelOpen && !narrow ? (
          <Resizer
            edge="right"
            label={`调整${panelTitle}宽度`}
            value={panelValue}
            initial={panelSize.default}
            min={panelSize.min}
            max={panelSize.max}
            onChange={setPanelPick}
            onDrag={setResizing}
            root={app}
          />
        ) : null}
        {workArea ? (
          <aside className="ac-panel" aria-label={panelTitle} inert={!panelOpen || overlay === "side"}>
            <header className="ac-panel-head">
              <WorkTabs area={workArea} label={panelTitle} />
              <button className="ac-icon-btn" type="button" aria-label={`关闭${panelTitle}`} onClick={() => setPanelOpen(false)}>
                <Icon name="sidebarRight" size={16} />
              </button>
            </header>
            <div className="ac-panel-body">
              <WorkPanes area={workArea} />
            </div>
          </aside>
        ) : null}
      </div>
    </WorkAreaProvider>
  );
}
