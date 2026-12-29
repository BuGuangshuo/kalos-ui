"use client";

import { useEffect, useState, createContext, useContext, type ReactNode } from "react";
import {
  BookOpen,
  ChevronDown,
  CircleHelp,
  Keyboard,
  LogIn,
  LogOut,
  MessageSquare,
  Palette,
  Sparkles,
  UserRound,
  ChevronsLeft,
  ChevronsUpDown,
  PanelLeft,
  Plus,
  Search,
  Settings2,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { GmailMark, SlackMark, HubSpotMark, NotionMark } from "../dashboard-analytics/brand-icons";
import { KalosDropdownMenu } from "@/registry/kalos/kalos-dropdown-menu";
import { KalosBreadcrumb } from "@/registry/kalos/kalos-breadcrumb";
import { WorkspaceLogo } from "@/components/ui/kalos-workspace-logo";
import { portraits as avatars } from "../dashboard-table/avatars";
import "./colors.css";
import "./sidebar.css";

type Variant = "automation" | "platform" | "research" | "support" | "ops";
type Selection = { title: string; group: string };
const Navigation = createContext<{
  selected: Selection;
  select: (name: string, group?: string) => void;
  collapsed: boolean;
  expand: () => void;
} | null>(null);
export function useNav() {
  return useContext(Navigation)!;
}

export function Logo() {
  return <WorkspaceLogo framed={false} />;
}
export function Dots() {
  return (
    <span className="ksb-dots" aria-hidden>
      {Array.from({ length: 9 }, (_, i) => (
        <i key={i} style={{ animationDelay: i * 137 + "ms" }} />
      ))}
    </span>
  );
}
function StripeMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#635BFF"></rect>
      <path
        fill="#fff"
        transform="translate(5 5) scale(0.5833)"
        d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.594-7.305h.003z"
      ></path>
    </svg>
  );
}

const brands = {
  gmail: GmailMark,
  slack: SlackMark,
  hub: HubSpotMark,
  notion: NotionMark,
  stripe: StripeMark,
  ai: Dots,
};
export function Apps({ names }: { names: (keyof typeof brands)[] }) {
  return (
    <span className="ksb-apps">
      {names.map((n) => {
        const Mark = brands[n];
        return (
          <span key={n}>
            <Mark />
          </span>
        );
      })}
    </span>
  );
}
export function Avatar({ id }: { id: number }) {
  return <span className="ksb-avatar" style={{ backgroundImage: "url(" + avatars[id] + ")" }} />;
}
export function Action({
  icon: Icon,
  label,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
}) {
  const { select } = useNav();
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className="ksb-action"
      onClick={onClick ?? (() => select(label))}
    >
      <Icon />
    </button>
  );
}
export function Row({
  name,
  icon: Icon,
  mark,
  end,
  group,
  onClick,
  expanded,
  active,
  tip,
}: {
  name: string;
  icon?: LucideIcon;
  mark?: ReactNode;
  end?: ReactNode;
  group?: string;
  onClick?: () => void;
  expanded?: boolean;
  active?: boolean;
  tip?: string;
}) {
  const { selected, select } = useNav();
  return (
    <button
      type="button"
      title={tip ?? name}
      aria-label={tip ?? name}
      aria-current={(active ?? selected.title === name) ? "page" : undefined}
      aria-expanded={expanded}
      className="ksb-row"
      onClick={onClick ?? (() => select(name, group))}
    >
      {Icon ? <Icon /> : mark}
      <span className="ksb-label">{name}</span>
      {end != null && <span className="ksb-end">{end}</span>}
    </button>
  );
}
export function Toggle({ label, value, change }: { label: string; value: boolean; change: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={value}
      onClick={change}
      className="ksb-toggle"
    >
      <span />
    </button>
  );
}
export function Group({ title, children }: { title: string; children: ReactNode }) {
  const [open, set] = useState(true);
  const { collapsed } = useNav();
  return (
    <div className="ksb-group" onClickCapture={collapsed ? () => set(true) : undefined}>
      <button className="ksb-caption" aria-expanded={open} onClick={() => set(!open)}>
        {title}
        <ChevronDown aria-hidden="true" />
      </button>
      <Fold open={open}>{children}</Fold>
    </div>
  );
}
export function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  const { collapsed } = useNav();
  return (
    <div className="ksb-fold" data-open={open || collapsed} inert={!open && !collapsed}>
      <div>{children}</div>
    </div>
  );
}
export function Heading({
  children,
  label,
  icon = Plus,
  onClick,
}: {
  children: string;
  label: string;
  icon?: LucideIcon;
  onClick?: () => void;
}) {
  return (
    <div className="ksb-heading">
      {children}
      <Action label={label} icon={icon} onClick={onClick} />
    </div>
  );
}
export function Create({ research = false }: { research?: boolean }) {
  const { select } = useNav();
  const Icon = research ? Dots : Plus;
  const label = research ? "开始简报" : "新建工作流";
  return (
    <div className="ksb-create">
      <button title={label} aria-label={label} onClick={() => select(label)}>
        <Icon />
        <span>{label}</span>
        {research && <kbd>⌘ N</kbd>}
      </button>
      <Action icon={Search} label="搜索" />
    </div>
  );
}
const people = {
  automation: [0, "陈昊", "运维主管"],
  platform: [1, "顾远", "平台管理员"],
  research: [2, "林语", "政策研究室"],
  support: [3, "苏宁", "客服主管"],
  ops: [4, "何清", "运维主管"],
} as const;

const accountIcons = {
  automation: Settings,
  platform: null,
  research: ChevronsUpDown,
  support: Settings,
  ops: Settings2,
};

function AccountMenu({ variant, action }: { variant: Variant; action?: ReactNode }) {
  const [id, person, role] = people[variant];
  const Indicator = accountIcons[variant];
  const { select, collapsed } = useNav();
  const [signedIn, setSignedIn] = useState(true);

  return (
    <div className="ksb-account">
      {signedIn ? (
        <KalosDropdownMenu
          side="top"
          align="start"
          width="max(232px, var(--anchor-width))"
          aria-label="账户菜单"
          triggerProps={{ variant: "ghost", "aria-label": `${person}，账户菜单` }}
          trigger={
            <>
              <Avatar id={id} />
              <span>
                {person}
                <small>{role}</small>
              </span>
              {Indicator && <span className="ksb-action"><Indicator aria-hidden /></span>}
            </>
          }
          header={
            <div className="flex items-center gap-2">
              <Avatar id={id} />
              <div className="text-[13px] font-medium leading-[18px]">
                {person}
                <div className="text-xs font-normal text-muted-foreground">{role}</div>
              </div>
            </div>
          }
          items={[
            { value: "升级订阅套餐", label: "升级订阅套餐", icon: <Sparkles /> },
            { value: "个性化", label: "个性化", icon: <Palette /> },
            { value: "个人资料", label: "个人资料", icon: <UserRound /> },
            { value: "设置", label: "设置", icon: <Settings /> },
            {
              value: "帮助",
              label: "帮助",
              divider: true,
              icon: <CircleHelp />,
              submenu: [
                { value: "帮助中心", label: "帮助中心", icon: <BookOpen /> },
                { value: "键盘快捷键", label: "键盘快捷键", icon: <Keyboard /> },
                { value: "反馈问题", label: "反馈问题", icon: <MessageSquare /> },
              ],
            },
            { value: "退出登录", label: "退出登录", icon: <LogOut />, onSelect: () => setSignedIn(false) },
          ]}
          onAction={(value) => select(value, "账户")}
        />
      ) : (
        <button
          type="button"
          aria-label="登录"
          onClick={() => {
            setSignedIn(true);
            select(person, "账户");
          }}
        >
          <LogIn aria-hidden />
          <span>登录</span>
        </button>
      )}
      {signedIn && !collapsed && action}
    </div>
  );
}

export function Shell({
  variant,
  group,
  title,
  children,
  footer,
  accountAction,
  tools,
  section,
}: {
  variant: Variant;
  group: string;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  accountAction?: ReactNode;
  tools?: ReactNode;
  section?: string;
}) {
  const [selected, set] = useState({ title, group });
  const [collapsed, toggle] = useState(false);
  const select = (name: string, category = section ?? group) => set({ title: name, group: category });
  useEffect(() => {
    if (variant !== "research") return;
    function shortcut(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        (event.target instanceof HTMLElement && event.target.closest("input,textarea,[contenteditable=true]"))
      )
        return;
      if (event.metaKey || event.ctrlKey) {
        if (event.key.toLowerCase() === "j") {
          event.preventDefault();
          set({ title: "向课题提问", group: "城市出行" });
        }
        if (event.key.toLowerCase() === "n") {
          event.preventDefault();
          set({ title: "开始简报", group: "研究" });
        }
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [variant]);
  const label = collapsed ? "展开侧边栏" : "收起侧边栏";
  return (
    <Navigation.Provider value={{ selected, select, collapsed, expand: () => toggle(false) }}>
      <div className={"ksb ksb-" + variant} data-small={collapsed}>
        <aside aria-label={group}>
          <div className="ksb-top">
            <button className="ksb-brand" onClick={() => set({ title, group })}>
              <span>
                <Logo />
              </span>
              Kalos UI{variant === "automation" && <small>Pro</small>}
              {(variant === "automation" || variant === "platform") && <ChevronsUpDown />}
            </button>
            {tools}
            <button
              className="ksb-action ksb-collapse"
              aria-label={label}
              title={label}
              aria-expanded={!collapsed}
              onClick={() => toggle(!collapsed)}
            >
              {variant === "support" ? <ChevronsLeft /> : <PanelLeft />}
            </button>
          </div>
          <nav>{children}</nav>
          {footer && <div className="ksb-foot">{footer}</div>}
          <AccountMenu variant={variant} action={accountAction} />
        </aside>
        <section className="ksb-content">
          <div key={selected.group + selected.title} aria-live="polite">
            <KalosBreadcrumb
              items={[{ label: "Kalos UI", onClick: () => set({ title, group }) }, { label: selected.group }]}
            />
            <h1>{selected.title}</h1>
          </div>
          {[
            [100, 92, 96, 65],
            [98, 83, 89, 52],
          ].map((lines, index) => (
            <div className="ksb-lines" aria-hidden key={index}>
              {lines.map((w) => (
                <i style={{ width: w + "%" }} key={w} />
              ))}
            </div>
          ))}
        </section>
      </div>
    </Navigation.Provider>
  );
}
