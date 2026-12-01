"use client";

import * as React from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import {
  ArrowLeftRight, BarChart3, Check, ChevronDown, ChevronRight,
  BookOpen, CircleHelp, CreditCard, Download, FileText, Languages, Palette, Plus, Upload,
  LifeBuoy, LogOut, Monitor, Moon, Plug,
  Settings, Sparkles, Sun, UserPlus, UsersRound, Wallet,
  X,
} from "lucide-react";
import { CalendarMark, ClickUpMark, GmailMark, HubSpotMark, NotionMark, SlackMark } from "./brand-icons";
import {
  CustomersIcon, ExportIcon, HomeIcon, InvoicesIcon, MarketplaceIcon,
  SearchIcon, SidebarIcon, StoreIcon, SubscriptionsIcon,
} from "./navigation-icons";
import { ThemeToggleIcon } from "@/components/theme-toggle-icon";
import "@/components/theme-toggle.css";
import { SidebarResizer } from "../sidebar-resizer";
import "./dashboard-tokens.css";
import "./shell.css";

const primaryNavigation = [
  { name: "首页", icon: HomeIcon },
  { name: "营收", icon: BarChart3 },
  { name: "发票", icon: InvoicesIcon, count: "12" },
  { name: "结算", icon: Wallet },
  { name: "客户", icon: CustomersIcon },
];
const channelNavigation = [
  { name: "在线商店", icon: StoreIcon },
  { name: "交易平台", icon: MarketplaceIcon },
  { name: "批发", icon: Wallet },
  { name: "订阅", icon: SubscriptionsIcon },
];
type SearchCommand = {
  name: string;
  icon: React.ComponentType<{ size?: number }>;
  hint?: string;
  keys?: string[];
};

const searchGroups: { heading: string; items: SearchCommand[] }[] = [
  { heading: "推荐", items: [
    { name: "撰写邮件", icon: GmailMark, hint: "Gmail", keys: ["⌘", "1"] },
    { name: "询问助手", icon: Sparkles, hint: "摘要、草稿与解答", keys: ["⌘", "2"] },
    { name: "创建任务", icon: ClickUpMark, hint: "ClickUp", keys: ["⌘", "3"] },
    { name: "添加客户联系人", icon: HubSpotMark, hint: "HubSpot", keys: ["⌘", "4"] },
    { name: "安排会议", icon: CalendarMark, hint: "Google Calendar", keys: ["⌘", "5"] },
  ] },
  { heading: "分享", items: [
    { name: "发布动态", icon: SlackMark, hint: "#团队动态" },
    { name: "保存为页面", icon: NotionMark, hint: "Notion · 会议记录" },
  ] },
  { heading: "通用", items: [
    { name: "新建文档", icon: FileText, keys: ["N"] },
    { name: "邀请同事", icon: UserPlus, keys: ["I"] },
    { name: "上传文件", icon: Upload, keys: ["U"] },
    { name: "切换至深色模式", icon: Moon, keys: ["⇧", "D"] },
  ] },
  { heading: "前往", items: channelNavigation },
];
const ShellThemeContext = React.createContext<"light" | "dark">("light");

const themeOptions = [
  { value: "system", label: "跟随系统", icon: Monitor },
  { value: "light", label: "浅色", icon: Sun },
  { value: "dark", label: "深色", icon: Moon },
] as const;
export type ThemePreference = (typeof themeOptions)[number]["value"];

type DashboardShellProps = {
  children: React.ReactNode | ((notify: (message: string) => void) => React.ReactNode);
  stateSwitcher: React.ReactNode;
  inheritTheme: boolean;
  preference: ThemePreference;
  theme: "light" | "dark";
  onThemeChange: (theme: ThemePreference, origin: Element) => void;
};

function SlidingHighlight({ search = false }: { search?: boolean }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  React.useLayoutEffect(() => {
    const indicator = ref.current;
    const container = indicator?.parentElement;
    if (!container || !indicator) return;
    function align() {
      if (!container || !indicator) return;
      const row = container.querySelector<HTMLElement>(search ? ".dashboard02-search-result[data-active]" : ".dashboard02-menu-item[data-highlighted]");
      indicator.style.opacity = row ? "1" : "0";
      if (row) {
        indicator.style.height = row.offsetHeight + "px";
        indicator.style.transform = `translateY(${row.offsetTop}px)`;
      }
    }
    align();
    const changes = new MutationObserver(align);
    changes.observe(container, { subtree: true, childList: true, attributes: true, attributeFilter: [search ? "data-active" : "data-highlighted"] });
    const size = new ResizeObserver(align);
    size.observe(container);
    return () => { changes.disconnect(); size.disconnect(); };
  }, [search]);
  return <span ref={ref} aria-hidden="true" className={search ? "dashboard02-search-highlight" : "dashboard02-menu-highlight"} />;
}

function ShellMenu({ trigger, children, side = "bottom", className = "" }: {
  trigger: React.ReactElement;
  children: React.ReactNode;
  side?: "top" | "bottom";
  className?: string;
}) {
  const theme = React.useContext(ShellThemeContext);
  return <Menu.Root>
    <Menu.Trigger render={trigger} />
    <Menu.Portal>
      <Menu.Positioner side={side} align="start" sideOffset={6} className="dashboard02-menu-positioner">
        <Menu.Popup data-theme={theme} className={`dashboard02-menu ${className}`}><SlidingHighlight />{children}</Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  </Menu.Root>;
}

function MenuAction({ icon: Icon, children, onClick, arrow = false }: {
  icon?: React.ComponentType<{ size?: number }>;
  children: React.ReactNode;
  onClick?: () => void;
  arrow?: boolean;
}) {
  return <Menu.Item className="dashboard02-menu-item" onClick={onClick}>
    {Icon && <Icon size={14} />}<span>{children}</span>{arrow && <ChevronRight size={13} />}
  </Menu.Item>;
}

function ThemeOptions({ preference, onThemeChange }: Pick<DashboardShellProps, "preference" | "onThemeChange">) {
  return <Menu.RadioGroup value={preference}>
    {themeOptions.map(({ value, label, icon: Icon }) => (
      <Menu.RadioItem key={value} value={value} closeOnClick className="dashboard02-menu-item"
        onClick={(event) => onThemeChange(value, event.currentTarget)}>
        <Icon size={14} /><span>{label}<Menu.RadioItemIndicator data-slot="theme-check"><Check size={13} /></Menu.RadioItemIndicator></span>
      </Menu.RadioItem>
    ))}
  </Menu.RadioGroup>;
}

function Submenu({ icon: Icon, label, children }: { icon: React.ComponentType<{ size?: number }>; label: string; children: React.ReactNode }) {
  const theme = React.useContext(ShellThemeContext);
  return <Menu.SubmenuRoot>
    <Menu.SubmenuTrigger className="dashboard02-menu-item"><Icon size={14} /><span>{label}</span><ChevronRight size={13} /></Menu.SubmenuTrigger>
    <Menu.Portal><Menu.Positioner className="dashboard02-menu-positioner" sideOffset={4}>
      <Menu.Popup data-theme={theme} className="dashboard02-menu dashboard02-submenu"><SlidingHighlight />{children}</Menu.Popup>
    </Menu.Positioner></Menu.Portal>
  </Menu.SubmenuRoot>;
}

function LearnMoreMenu({ workspace }: { workspace?: boolean }) {
  return <Submenu icon={CircleHelp} label="了解更多">
    <MenuAction icon={BookOpen}>使用文档</MenuAction>
    {workspace && <MenuAction icon={Sparkles}>更新日志</MenuAction>}
    <MenuAction icon={LifeBuoy}>帮助与反馈</MenuAction>
  </Submenu>;
}

function SearchDialog({ open, onOpenChange, theme, onThemeChange }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  theme: "light" | "dark";
  onThemeChange: DashboardShellProps["onThemeChange"];
}) {
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const listId = React.useId();
  const list = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const commandName = (item: SearchCommand) => item.icon === Moon && theme === "dark" ? "切换至浅色模式" : item.name;
  const term = query.trim();
  const groups = searchGroups.map((group) => ({
    ...group,
    items: group.items.filter((item) => (commandName(item) + " " + (item.hint ?? "")).toLowerCase().includes(term.toLowerCase())),
  })).filter((group) => group.items.length);
  if (term) groups.unshift({ heading: "", items: [{ name: `向助手询问“${term}”`, icon: Sparkles }] });
  const items = groups.flatMap((group) => group.items);
  const listHeight = Math.min(360, 8 + items.length * 36 + groups.filter((group) => group.heading).length * 30);
  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) { setQuery(""); setActive(0); }
    onOpenChange(nextOpen);
  };
  const run = (item: SearchCommand) => {
    if (item.icon === Moon && input.current) onThemeChange(theme === "dark" ? "light" : "dark", input.current);
    handleOpenChange(false);
  };
  const move = (index: number) => {
    setActive(index);
    list.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: "nearest" });
  };
  return <Dialog.Root open={open} onOpenChange={handleOpenChange}>
    <Dialog.Portal>
      <Dialog.Backdrop className="dashboard02-search-backdrop" />
      <Dialog.Popup className="dashboard02-search-dialog" data-theme={theme} initialFocus={input}>
        <Dialog.Title className="dashboard02-sr-only">搜索</Dialog.Title>
        <div className="dashboard02-search-input"><SearchIcon size={15} /><input
          ref={input} role="combobox" aria-expanded="true" aria-controls={listId} aria-activedescendant={items[active] ? `${listId}-${active}` : undefined}
          aria-label="搜索命令" placeholder="输入命令或搜索…" value={query}
          onChange={(event) => { setQuery(event.target.value); setActive(0); list.current?.scrollTo(0, 0); }}
          onKeyDown={(event) => {
            if (!items.length) return;
            if (event.key === "ArrowDown") { event.preventDefault(); move((active + 1) % items.length); }
            if (event.key === "ArrowUp") { event.preventDefault(); move((active - 1 + items.length) % items.length); }
            if (event.key === "Tab") {
              event.preventDefault();
              const groupIndex = groups.findIndex((group) => group.items.includes(items[active]));
              const next = groups[(groupIndex + (event.shiftKey ? -1 : 1) + groups.length) % groups.length];
              move(items.indexOf(next.items[0]));
            }
            if (event.key === "Enter") { event.preventDefault(); run(items[active]); }
            if (event.ctrlKey || event.metaKey) {
              const shortcut = /^[1-5]$/.test(event.key) ? groups.find((group) => group.heading === "推荐")?.items[Number(event.key) - 1] : undefined;
              if (shortcut) { event.preventDefault(); run(shortcut); }
            }
          }}
        /><kbd>↵</kbd></div>
        <div className="dashboard02-search-results" style={{ height: listHeight }} ref={list} id={listId} role="listbox" aria-label="命令">
          <SlidingHighlight search />
          {groups.map((group) => <div key={group.heading} role="group" aria-label={group.heading || "助手"}>
            {group.heading && <div className="dashboard02-search-heading">{group.heading}</div>}{group.items.map((item) => {
              const index = items.indexOf(item);
              const keys = group.heading === "推荐" ? ["⌘", String(group.items.indexOf(item) + 1)] : item.keys;
              const Icon = item.icon === Moon && theme === "dark" ? Sun : item.icon;
              return <button key={item.name} role="option" aria-selected={index === active} tabIndex={-1} id={`${listId}-${index}`} data-index={index}
                className="dashboard02-search-result" data-active={index === active || undefined} onMouseMove={() => setActive(index)} onClick={() => run(item)}>
                <span className="dashboard02-search-logo" data-brand={["推荐", "分享"].includes(group.heading) || undefined}><Icon size={15} /></span>
                <span>{commandName(item)}</span>{item.hint && <span className="dashboard02-search-meta">{item.hint}</span>}
                {keys && <span className="dashboard02-search-shortcut">{keys.map((key) => <kbd key={key}>{key}</kbd>)}</span>}
              </button>;
            })}</div>)}
        </div>
        <div className="dashboard02-search-footer"><span><kbd>Tab</kbd> 切换分组</span><span><kbd>⌘</kbd> <kbd>K</kbd> 打开搜索</span></div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>;
}

function GettingStarted() {
  const [open, setOpen] = React.useState(false);
  const [section, setSection] = React.useState("设置工作区");
  const [completed, setCompleted] = React.useState(["命名工作区"]);
  const percent = Math.round(completed.length / 8 * 100);
  const progress = <span className="dashboard02-progress"><i style={{ width: percent + "%" }} /></span>;
  const sections = [
    { title: "设置工作区", items: ["命名工作区", "邀请团队成员", "连接首个应用"] },
    { title: "开始使用", items: ["创建文件夹", "发起首次对话", "上传文件"] },
    { title: "个性化设置", items: ["添加头像", "设置通知"] },
  ];
  return <div className="dashboard02-guide" data-open={open || undefined}>
    {!open ? <button className="dashboard02-guide-summary" onClick={() => setOpen(true)}>
      <span className="dashboard02-guide-top">入门指南 <ChevronRight size={13} /></span>
      <span className="dashboard02-guide-detail">已完成 {percent}% · <strong>{completed.length}/8 项</strong></span>
      {progress}
    </button> : <div className="dashboard02-guide-expanded">
      <div className="dashboard02-guide-expanded-head"><strong>入门指南</strong><button aria-label="关闭入门指南" onClick={() => setOpen(false)}><X size={13} /></button></div>
      <div className="dashboard02-guide-progress">{progress}<span>{completed.length}/8</span></div>
      {sections.map((group) => <div key={group.title} className="dashboard02-guide-group">
        <button aria-expanded={section === group.title} onClick={() => setSection(section === group.title ? "" : group.title)}>{group.title}<ChevronDown size={12} data-open={section === group.title || undefined} /></button>
        <div className="dashboard02-guide-fold" aria-hidden={section !== group.title} inert={section !== group.title} data-expanded={section === group.title || undefined}>
          <div>{group.items.map((item) => <button key={item} className="dashboard02-guide-task" aria-pressed={completed.includes(item)}
            onClick={() => setCompleted((previous) => previous.includes(item) ? previous.filter((task) => task !== item) : [...previous, item])}>
            <span>{completed.includes(item) && <Check size={10} />}</span><span>{item}</span>
          </button>)}</div>
        </div>
      </div>)}
    </div>}
  </div>;
}

export function Dashboard02Shell({ children, stateSwitcher, preference, theme, inheritTheme, onThemeChange }: DashboardShellProps) {
  const [collapsed, setCollapsed] = React.useState(false);
  const shell = React.useRef<HTMLDivElement>(null);
  const [drawer, setDrawer] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [workspace, setWorkspace] = React.useState("Acme");
  const [language, setLanguage] = React.useState("简体中文");
  const [news, setNews] = React.useState(2);
  const [toast, setToast] = React.useState<{ message: string } | null>(null);
  const notify = React.useCallback((message: string) => setToast({ message }), []);
  React.useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);
  React.useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        const bounds = shell.current?.getBoundingClientRect();
        if (!bounds || bounds.width === 0 || bounds.height === 0 || bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") setDrawer(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const renderNavigation = (items: typeof primaryNavigation) => items.map(({ name, icon: Icon, count }) =>
    <button key={name} className="dashboard02-nav-item" aria-label={name} title={collapsed ? name : undefined} aria-current={name === "营收" ? "page" : undefined}
      onClick={() => setDrawer(false)}><Icon size={16} /><span>{name}</span>{count && <small>{count}</small>}</button>);

  return <ShellThemeContext.Provider value={theme}><div ref={shell} className="dashboard02-shell" data-collapsed={collapsed || undefined} data-drawer={drawer || undefined} data-theme={inheritTheme ? "inherit" : theme}>
    <button className="dashboard02-mobile-open dashboard02-icon-button" aria-label="打开侧栏" onClick={() => { setCollapsed(false); setDrawer(true); }}><SidebarIcon size={16} /></button>
    <button className="dashboard02-scrim" aria-label="关闭侧栏" onClick={() => setDrawer(false)} />
    <aside className="dashboard02-sidebar">
      <div className="dashboard02-sidebar-head">
        <ShellMenu trigger={<button className="dashboard02-workspace" aria-label={workspace}><span className="dashboard02-workspace-logo">{workspace[0]}</span><span className="dashboard02-hide-collapsed">{workspace}</span><ChevronDown size={12} /></button>}>
          <MenuAction icon={UserPlus} onClick={() => notify("邀请成员")}>邀请成员</MenuAction>
          <Menu.Separator className="dashboard02-menu-separator" />
          <MenuAction icon={Settings}>工作区设置</MenuAction><MenuAction icon={BarChart3}>数据分析</MenuAction>
          <MenuAction icon={CreditCard}>账单</MenuAction><MenuAction icon={Sparkles}>用量与限额</MenuAction><MenuAction icon={UsersRound}>成员</MenuAction>
          <Menu.Separator className="dashboard02-menu-separator" /><LearnMoreMenu workspace />
          <Menu.Separator className="dashboard02-menu-separator" /><Submenu icon={ArrowLeftRight} label="切换工作区">
            {["Acme", "个人空间"].map((name) => <MenuAction key={name} onClick={() => setWorkspace(name)}><b>{name}</b><small>{name === "Acme" ? "专业版 · 8 位成员" : "免费版"}</small>{workspace === name && <Check size={13} />}</MenuAction>)}
            <Menu.Separator className="dashboard02-menu-separator" /><MenuAction icon={Plus}>创建工作区</MenuAction>
          </Submenu>
        </ShellMenu>
        <button className="dashboard02-icon-button dashboard02-collapse" aria-label={collapsed ? "展开侧栏" : "收起侧栏"} onClick={() => { setCollapsed(!collapsed); setDrawer(false); }}><SidebarIcon size={16} /></button>
      </div>
      <button className="dashboard02-sidebar-search" onClick={() => setSearchOpen(true)}><SearchIcon size={15} /><span>搜索…</span><kbd>⌘K</kbd></button>
      <nav className="dashboard02-navigation" aria-label="主导航">
        <div>{renderNavigation(primaryNavigation)}</div><div className="dashboard02-channel-group"><span className="dashboard02-nav-label">渠道</span>{renderNavigation(channelNavigation)}</div>
      </nav>
      <div className="dashboard02-sidebar-footer">
        {news > 0 && <div className="dashboard02-news" data-count={news}>
          {news > 1 && <div className="dashboard02-news-back"><span>Acme 动态</span><X size={12} /></div>}
          <div className="dashboard02-news-card"><div><span>Acme 动态</span><button aria-label="关闭动态" onClick={() => setNews(news - 1)}><X size={12} /></button></div><strong>{news === 2 ? "共享文件夹" : "定时对话"}</strong><button className="dashboard02-news-more" onClick={() => notify("完整更新日志")}>完整更新日志 <ChevronRight size={13} /></button></div>
        </div>}
        <GettingStarted />
        <ShellMenu side="top" className="dashboard02-user-menu" trigger={<button className="dashboard02-user"><span className="dashboard02-avatar">AM</span><span className="dashboard02-user-name">Alex Morgan</span><ChevronDown size={12} /></button>}>
          <div className="dashboard02-user-profile"><span className="dashboard02-avatar">AM</span><span>Alex Morgan<small>alex@acme.com</small></span></div><Menu.Separator className="dashboard02-menu-separator" />
          <Submenu icon={Languages} label="语言">
            {["简体中文", "英语", "德语", "法语", "西班牙语"].map((name) => <MenuAction key={name} onClick={() => setLanguage(name)}>{name}{language === name && <Check size={13} />}</MenuAction>)}
          </Submenu>
          <Submenu icon={Palette} label="外观">
            <ThemeOptions preference={preference} onThemeChange={onThemeChange} />
          </Submenu>
          <MenuAction icon={Plug}>应用集成</MenuAction><MenuAction icon={Settings}>设置</MenuAction><Menu.Separator className="dashboard02-menu-separator" />
          <MenuAction icon={Download}>下载应用</MenuAction><Menu.Separator className="dashboard02-menu-separator" />
          <MenuAction icon={CircleHelp}>更新日志</MenuAction><LearnMoreMenu /><Menu.Separator className="dashboard02-menu-separator" /><MenuAction icon={LogOut}>退出登录</MenuAction>
        </ShellMenu>
      </div>
    </aside>
    <SidebarResizer initialWidth={272} />
    <main className="dashboard02-main">
      <header className="dashboard02-header"><div className="dashboard02-path"><span>数据分析</span><i>/</i><strong>营收</strong></div>
        <div className="dashboard02-actions">
          <div className="d02-filters">
            {stateSwitcher}
            <ShellMenu className="dashboard02-theme-menu" trigger={
              <button className="dashboard02-theme-picker theme-toggle" aria-label="选择主题">
                <ThemeToggleIcon />{themeOptions.find(option => option.value === preference)?.label}<ChevronDown size={12} />
              </button>
            }>
              <ThemeOptions preference={preference} onThemeChange={onThemeChange} />
            </ShellMenu>
          </div>
          <button className="dashboard02-action" onClick={() => notify("已开始导出")}><ExportIcon size={14} />导出</button>
          <button className="dashboard02-action dashboard02-action-primary" onClick={() => notify("已保存至报告")}>另存为报告</button>
        </div>
      </header>
      {typeof children === "function" ? children(notify) : children}
      {toast && <div className="dashboard02-toast" role="status"><Check size={15} />{toast.message}</div>}
    </main>
    <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} theme={theme} onThemeChange={onThemeChange} />
  </div></ShellThemeContext.Provider>;
}

