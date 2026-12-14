"use client";

import { useState } from "react";
import { useFrame } from "../ai-chat-shell/app-shell";
import { Icon, type IconName } from "../ai-chat-shell/icons";
import { ShellMenu, type MenuEntry } from "../ai-chat-shell/menu";
import type { useWorkflowRun } from "./run-panel";

type PathProps = {
  workspace: string;
  project: string;
  branch: string;
  onNavigate: (label: string) => void;
  onPublish?: (branch: string) => void;
};

export function PathBar({ workspace, project, branch, onNavigate, onPublish }: PathProps) {
  const { notify } = useFrame();
  const [org, setOrg] = useState(workspace);
  const [flow, setFlow] = useState(project);
  const [current, setCurrent] = useState(branch);
  const env = current === "Main" ? "生产环境" : current === "Staging" ? "预览环境" : "草稿";
  const action = (label: string, icon: IconName, divider = false): MenuEntry => ({
    label, icon, divider, onSelect: () => onNavigate(label),
  });
  const crumb = (name: string, items: MenuEntry[], part: string, badge?: string) => (
    <div className={`wf-segment wf-${part}`}>
      {part !== "org" && <span aria-hidden="true">/</span>}
      <ShellMenu trigger={<button type="button" className="wf-crumb" title={name}>
        {part === "org" && <span className="wf-logo">{Array.from(name)[0]}</span>}
        <span dir="auto" className="wf-crumb-text">{name}</span>
        {badge && <span className="wf-badge">{badge}</span>}
        <Icon name="chevronDown" size={12} />
      </button>} items={items} />
    </div>
  );
  return <div className="wf-top">
    <nav className="wf-path" aria-label="工作流路径">
      {crumb(org, [
        { label: workspace, description: "团队 · 12 位成员", logo: <span className="wf-logo">{Array.from(workspace)[0]}</span>, checked: org === workspace, onSelect: () => setOrg(workspace) },
        { label: "个人空间", description: "免费版", icon: "user", checked: org !== workspace, onSelect: () => setOrg("个人空间") },
        action("组织设置", "settings", true), action("成员", "users"), action("新建组织", "plus", true),
      ], "org", org === workspace ? "团队" : "免费版")}
      {crumb(flow, [
        ...Array.from(new Set([project, "发票处理", "客服分流"])).map(label => ({ label, checked: label === flow, onSelect: () => setFlow(label) })),
        action("新建工作流", "plus", true), action("工作流设置", "settings"),
      ], "project")}
      {crumb(current, [
        ...Array.from(new Set(["Main", "Staging", "enrich-v2", branch])).map(label => ({
          label, checked: label === current, icon: "gitBranch" as const, onSelect: () => setCurrent(label),
          description: label === "Main" ? "生产环境" : label === "Staging" ? "预览环境" : "草稿 · 2 项更改",
        })),
        action("新建分支", "plus", true), action("比较更改", "switch"),
      ], "branch", env)}
    </nav>
    <button type="button" className="wf-btn wf-publish" aria-label="发布" onClick={() => {
      if (onPublish) onPublish(current);
      else notify(`已发布至${current === "Main" ? env : current}`);
    }}><Icon name="rocket" size={14} /><span>发布</span></button>
  </div>;
}

export function Spinner() {
  return <span className="wf-spinner ac-spin" aria-hidden="true" />;
}

export function CanvasToolbar({ palette, togglePalette, comment, setComment, zoom, onZoom, onFit, run }: {
  palette: boolean; togglePalette: () => void; comment: boolean; setComment: (on: boolean) => void;
  zoom: number; onZoom: (z: number) => void; onFit: () => void; run: ReturnType<typeof useWorkflowRun>;
}) {
  const tool = (icon: IconName, label: string, shortcut: string, onClick: () => void, pressed?: boolean) => (
    <button type="button" className={`wf-tool wf-tool-${icon}`} onClick={onClick} aria-label={label}
      aria-pressed={pressed} disabled={icon === "run" && run.loading}
      data-tip={label + (shortcut ? "  " + shortcut : "")}>
      {icon === "run" && run.running ? <Spinner /> : <Icon name={icon} size={icon === "run" ? 14 : 16} stroke={icon === "run" ? 2.2 : 1.9} />}
    </button>
  );
  const pct = Math.round(zoom * 100);
  return <div className="wf-toolbar" role="group" aria-label="画布工具">
    {tool("plus", "添加节点", "", togglePalette, palette)}
    <span />
    {tool("pointer", "选择", "V", () => setComment(false), !comment)}
    {tool("comment", "评论", "C", () => setComment(true), comment)}
    <span />
    {tool("fit", "适应画布", "⇧1", onFit)}
    {tool("minus", "缩小", "−", () => onZoom(zoom / 1.2))}
    <button type="button" className="wf-tool wf-zoom ac-num" aria-label={`缩放 ${pct}%，重置为 100%`}
      onClick={() => onZoom(1)} data-tip="重置为 100%">{pct}%</button>
    {tool("plus", "放大", "+", () => onZoom(zoom * 1.2))}
    <span />
    {tool("run", "运行工作流", "", run.start)}
  </div>;
}
