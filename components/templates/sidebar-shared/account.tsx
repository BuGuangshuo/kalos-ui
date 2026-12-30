"use client";

import { useRef, useState } from "react";
import { Popover } from "@base-ui/react/popover";
import {
  BookOpen,
  CircleHelp,
  Keyboard,
  LogIn,
  LogOut,
  MessageSquare,
  Palette,
  Sparkles,
  UserRound,
  ChevronsUpDown,
  Settings,
  Settings2,
} from "lucide-react";
import { KalosDropdownMenu, type KalosDropdownMenuItem } from "@/registry/kalos/kalos-dropdown-menu";
import { KalosTooltip } from "@/registry/kalos/kalos-tooltip";
import { KalosPortalClass, usePortalClass } from "@/components/ui/kalos-portal-class";
import { controlStyles } from "@/components/ui/kalos-styles";
import { portraits as avatars } from "../dashboard-table/avatars";
import "./colors.css";
import "./account.css";

export function Avatar({ id }: { id: number }) {
  return <span className="ksb-avatar" style={{ backgroundImage: "url(" + avatars[id] + ")" }} />;
}

const quota = { session: 18, weekly: 87, credits: 0 };

function UsageOverview({ onAction }: { onAction: (label: string) => void }) {
  const portalClass = usePortalClass();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const popup = useRef<HTMLDivElement>(null);
  return (
    <span className="ksb-quota">
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          setHovered(false);
          setOpen(next);
        }}
      >
        <KalosTooltip
          content="用量概览"
          className={portalClass}
          side="right"
          delay={200}
          open={hovered && !open}
          onOpenChange={setHovered}
        >
          <Popover.Trigger aria-label="用量概览">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M1 10.5a11.1 11.1 0 0 0 21.5 4" opacity=".28" />
                <path d="M1 10.5a11.1 11.1 0 0 0 21.5 4" pathLength="100" strokeDasharray={`${quota.weekly} 100`} />
                <path d="M3 5.8a11 11 0 0 1 18.6 1" opacity=".22" />
                <path d="M3 5.8a11 11 0 0 1 18.6 1" pathLength="100" strokeDasharray={`${quota.session} 100`} />
              </g>
              <path fill="currentColor" opacity=".32" d="m12 7 5 5-5 5-5-5z" />
            </svg>
          </Popover.Trigger>
        </KalosTooltip>
        <Popover.Portal className={portalClass}>
          <Popover.Positioner side="right" align="end" sideOffset={8} collisionPadding={12} className="z-50">
            <Popover.Popup
              ref={popup}
              initialFocus={() => popup.current}
              aria-label="用量详情"
              className={`${controlStyles.popover} ${controlStyles.popoverMotion} origin-[var(--transform-origin)] text-[13px] leading-5`}
            >
              <div className="mx-2 border-b border-border py-2 text-muted-foreground">额度来源：你的 Plus 套餐</div>
              <dl className="mx-2 grid gap-3 border-b border-border py-3">
                <div className="flex justify-between">
                  <dt>5 小时用量上限</dt>
                  <dd>剩余 {quota.session}%</dd>
                </div>
                <div className="flex justify-between">
                  <dt>每周限额</dt>
                  <dd>剩余 {quota.weekly}%</dd>
                </div>
                <div className="flex justify-between">
                  <dt>额度</dt>
                  <dd>额度：{quota.credits}</dd>
                </div>
              </dl>
              <Popover.Close
                className="mt-1 flex h-8 w-full items-center rounded-md px-2 hover:bg-[var(--k-glow)] focus-visible:bg-[var(--k-glow)]"
                onClick={() => onAction("管理用量")}
              >
                管理用量
              </Popover.Close>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </span>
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

export function AccountMenu({
  variant = "platform",
  mailbox,
  collapsed,
  onAction,
  user,
  theme,
}: {
  variant?: keyof typeof people;
  mailbox?: { address: string; items: KalosDropdownMenuItem[] };
  theme?: "light" | "dark";
  collapsed: boolean;
  onAction?: (label: string) => void;
  user?: { name: string; initials: string; email?: string };
}) {
  const [id, name, title] = people[variant];
  const person = user?.name ?? name;
  const role = mailbox?.address ?? user?.email ?? title;
  const avatar = user ? <span className="ksb-avatar ksb-initials">{user.initials}</span> : <Avatar id={id} />;
  const platform = variant === "platform";
  const Indicator = mailbox ? Settings : accountIcons[variant];
  const [signedIn, setSignedIn] = useState(true);

  return (
    <KalosPortalClass.Provider value={theme && `ksb-account-popup ${theme}`}>
      <div
        className="ksb-account"
        data-account-theme={theme}
        data-platform={platform || undefined}
        data-compact={collapsed || undefined}
      >
        {signedIn ? (
          <KalosDropdownMenu
            side="top"
            align="start"
            width="max(232px, var(--anchor-width))"
            aria-label="账户菜单"
            triggerProps={{ variant: "ghost", "aria-label": `${person}，账户菜单` }}
            trigger={
              <>
                {avatar}
                <span>
                  {person}
                  <small>{role}</small>
                </span>
                {Indicator && (
                  <span className="ksb-action">
                    <Indicator aria-hidden />
                  </span>
                )}
              </>
            }
            header={
              <div className="flex items-center gap-2">
                {avatar}
                <div className="text-[13px] font-medium leading-[18px]">
                  {person}
                  <div className="text-xs font-normal text-muted-foreground">{role}</div>
                </div>
              </div>
            }
            items={mailbox?.items ?? [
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
            onAction={onAction}
          />
        ) : (
          <button
            type="button"
            aria-label="登录"
            onClick={() => {
              setSignedIn(true);
              onAction?.(person);
            }}
          >
            <LogIn aria-hidden />
            <span>登录</span>
          </button>
        )}
        {signedIn && !collapsed && platform && !mailbox && onAction && <UsageOverview onAction={onAction} />}
      </div>
    </KalosPortalClass.Provider>
  );
}
