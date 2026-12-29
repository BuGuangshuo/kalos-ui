"use client";

import { useRef, useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { KalosSegmentedControl } from "@/registry/kalos/kalos-segmented-control";
import { KalosTooltip } from "@/registry/kalos/kalos-tooltip";
import { controlStyles } from "@/components/ui/kalos-styles";
import {
  Blocks,
  BriefcaseBusiness,
  CodeXml,
  Files,
  Folder,
  FolderOpen,
  GitPullRequest,
  Grid2X2,
  Search,
  SquarePen,
} from "lucide-react";
import { Action, Fold, Group, Row, Shell, useNav } from "../sidebar-shared";

function BotMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M8 8.2C9.3 3.5 14.5 1.8 18.4 4.9C23 3.6 27.6 7 26.9 12.2C30.4 15.7 28.5 21.8 23.9 23.1C22.6 28.1 17.1 30.2 13.4 27C8.6 28.4 4.3 24.5 5 19.8C1.1 16 3.2 9.7 8 8.2Z" />
      <path d="M9.3 15.5Q10.5 12.8 13.1 14.2M17.4 13.5Q18.8 10.8 21.4 12.4" />
    </svg>
  );
}

const quota = { session: 18, weekly: 87, credits: 0 };

function UsageOverview() {
  const { select } = useNav();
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
          side="right"
          delay={200}
          open={hovered && !open}
          onOpenChange={setHovered}
        >
          <Popover.Trigger aria-label="用量概览">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M1 10.5a11.1 11.1 0 0 0 21.5 4" opacity=".28" />
                <path
                  d="M1 10.5a11.1 11.1 0 0 0 21.5 4"
                  pathLength="100"
                  strokeDasharray={`${quota.weekly} 100`}
                />
                <path d="M3 5.8a11 11 0 0 1 18.6 1" opacity=".22" />
                <path
                  d="M3 5.8a11 11 0 0 1 18.6 1"
                  pathLength="100"
                  strokeDasharray={`${quota.session} 100`}
                />
              </g>
              <path fill="currentColor" opacity=".32" d="m12 7 5 5-5 5-5-5z" />
            </svg>
          </Popover.Trigger>
        </KalosTooltip>
        <Popover.Portal>
          <Popover.Positioner side="right" align="end" sideOffset={8} collisionPadding={12} className="z-50">
            <Popover.Popup
              ref={popup}
              initialFocus={() => popup.current}
              aria-label="用量详情"
              className={`${controlStyles.popover} ${controlStyles.popoverMotion} origin-[var(--transform-origin)] text-[13px] leading-5`}
            >
              <div className="mx-2 border-b border-border py-2 text-muted-foreground">
                额度来源：你的 Plus 套餐
              </div>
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
                onClick={() => select("管理用量", "账户")}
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

const modes = [
  ["Work", BriefcaseBusiness],
  ["Code", CodeXml],
] as const;
type Mode = (typeof modes)[number][0];

const projects = [
  { name: "web", chats: ["https://careers.kimi.com/ 参考页面分析"] },
  { name: "token-rate", chats: ["模型计费规则", "用量统计接口"] },
  { name: "llm-cont", chats: ["上下文长度限制", "对话摘要策略"] },
  { name: "butterfly-fe", chats: ["侧边栏交互", "深色主题适配"] },
];

function ModeTabs({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  const { select } = useNav();
  return (
    <KalosSegmentedControl<Mode>
      className="ksb-tabs"
      aria-label="工作模式"
      variant="tray"
      size="lg"
      fullWidth
      value={mode}
      options={modes.map(([value, Icon]) => ({ value, label: value, icon: <Icon aria-hidden /> }))}
      onChange={(next) => {
        onChange(next);
        select("新聊天", next);
      }}
    />
  );
}

function ProjectFolder({ name, chats }: (typeof projects)[number]) {
  const { collapsed, expand } = useNav();
  const [open, setOpen] = useState(name === "web");
  return (
    <div className="ksb-folder">
      <Row
        name={name}
        icon={open && !collapsed ? FolderOpen : Folder}
        expanded={open && !collapsed}
        onClick={() => {
          if (collapsed) expand();
          setOpen(collapsed || !open);
        }}
      />
      {!collapsed && (
        <Fold open={open}>
          {chats.map((chat) => (
            <Row key={chat} name={chat} group={name} />
          ))}
        </Fold>
      )}
    </div>
  );
}

export function KalosSidebarPlatform() {
  const [mode, setMode] = useState<Mode>("Work");
  return (
    <Shell
      variant="platform"
      accountAction={<UsageOverview />}
      title="新聊天"
      group={mode}
      tools={<Action icon={Search} label="搜索" />}
    >
      <ModeTabs mode={mode} onChange={setMode} />
      <Row name="新聊天" icon={SquarePen} />
      <Row name="Bot" mark={<BotMark />} />
      <Row name="资料空间" icon={Files} />
      <Row name="代码审查" icon={GitPullRequest} />
      <Row name="插件" icon={Blocks} />
      <Row name="更多" icon={Grid2X2} />
      <Group title="项目">
        {projects.map((project) => (
          <ProjectFolder key={project.name} {...project} />
        ))}
      </Group>
    </Shell>
  );
}
