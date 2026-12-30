"use client";

import { useState } from "react";
import { KalosSegmentedControl } from "@/registry/kalos/kalos-segmented-control";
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
