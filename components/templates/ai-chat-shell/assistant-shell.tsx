"use client";

import { useState, type ComponentProps } from "react";
import { AppShell, useFrame, type NavItem } from "./app-shell";
import type { Chat } from "./chat-tree";

export const NAV: NavItem[] = [
  { label: "新对话", icon: "pencil" },
  { label: "文件夹", icon: "folder" },
  { label: "集成", icon: "apps" },
];

export const PROJECTS = ["Q3 营销活动", "品牌素材", "招聘", "市场调研"];

export const CHATS: Chat[] = [
  { id: "c-q3-messaging", title: "Q3 发布文案", pinned: true, folder: "Q3 营销活动" },
  { id: "c-ad-hooks", title: "亚麻衬衫的广告开场", unread: true, folder: "Q3 营销活动" },
  { id: "c-budget", title: "Q3 各渠道预算分配", folder: "Q3 营销活动" },
  { id: "c-logo", title: "合作网站上的 Logo 使用", folder: "品牌素材" },
  { id: "c-interview", title: "设计师面试问题", folder: "招聘" },
  { id: "c-pricing", title: "竞品价格对比", folder: "市场调研" },
  { id: "c-reviews", title: "上周评价摘要", folder: "市场调研" },
  { id: "c-onboarding", title: "新手引导邮件草稿" },
  { id: "c-calendar", title: "八月内容日历" },
];

type AssistantShellProps = Pick<ComponentProps<typeof AppShell>, "children" | "workArea" | "panelTitle" | "panelWidth" | "projects" | "chats"> & {
  defaultActive?: string;
  onNewChat: () => void;
  onNavigate?: (label: string) => void;
  onOpenChat?: (chat: Chat) => void;
};

/** The Acme sidebar shared by the assistant home and agent thread. */
export function AssistantShell({ defaultActive = "新对话", onNewChat, onNavigate, onOpenChat, ...props }: AssistantShellProps) {
  const [active, setActive] = useState(defaultActive);
  const { notify } = useFrame();
  return (
    <AppShell
      projects={PROJECTS}
      chats={CHATS}
      {...props}
      nav={NAV}
      active={active}
      defaultPanelOpen={false}
      onNavigate={(label) => {
        setActive(label);
        if (label === "新对话") onNewChat();
        else if (onNavigate) onNavigate(label);
        else notify(`已打开“${label}”`);
      }}
      onOpenChat={(chat) => {
        setActive(chat.title);
        onOpenChat?.(chat);
      }}
    />
  );
}
