import { Boxes, LayoutGrid, Monitor, Layers, Images, Orbit } from "lucide-react";
import {
  libraryItems,
  typeHref,
  type LibraryType,
} from "@/components/library-items";
import { visualGroups } from "@/lib/visuals";
import { templates } from "@/lib/templates";

function entries(type: LibraryType) {
  return libraryItems.filter((item) => item.type === type);
}

const agents = entries("Agent");
const blocks = entries("Blocks");

export const groups = [
  {
    label: "Agent",
    caption: "智能体、工具调用与审批",
    Icon: Boxes,
    href: typeHref("Agent"),
    items: agents,
  },
  {
    label: "组件",
    caption: "按钮、输入与数据展示",
    Icon: LayoutGrid,
    href: typeHref("Components"),
    items: entries("Components"),
  },
  {
    label: "模版",
    caption: "完整的仪表盘与对话页面",
    Icon: Monitor,
    href: "/templates",
    items: templates,
  },
  {
    label: "Block",
    caption: "可独立安装的页面区块",
    Icon: Layers,
    href: typeHref("Blocks"),
    items: blocks,
  },
];

export const menuColumns = [
  { title: "构建", entries: [groups[1], groups[0], groups[3], groups[2]] },
  {
    title: "动效",
    entries: visualGroups.map(({ label, items }) => ({
      label: label === "Motion" ? "Motions" : label,
      caption: label === "Motion" ? "渐变背景与过渡动画" : "智能体与语音交互动效",
      href: items[0].href,
      items,
    })),
  },
];

function featured<T extends { slug: string }>(items: readonly T[], slugs: string[]) {
  return slugs
    .map((slug) => items.find((item) => item.slug === slug))
    .filter((item) => item !== undefined);
}

export const showcaseGroups = [
  {
    label: "Agent",
    Icon: Boxes,
    count: agents.length,
    items: featured(agents, [
      "agent-overview",
      "kalos-agent-cursor",
      "kalos-rate-limit-planner",
      "kalos-context-compaction",
      "kalos-workflow-run-timeline",
      "kalos-permission-request",
    ]),
  },
  {
    label: "Block",
    Icon: Layers,
    count: blocks.length,
    items: featured(blocks, [
      "before-after-slider",
      "shader-background",
      "pricing-plans",
      "logo-marquee",
      "kalos-breakdown-chart",
      "task-board",
    ]),
  },
  ...visualGroups.map(({ label, items }) => ({
    label,
    Icon: label === "Illustrations" ? Images : Orbit,
    count: items.length,
    items: label === "Illustrations" ? featured(items, [
      "kalos-agent-mode",
      "kalos-voice-capture",
      "kalos-voice-orb",
      "kalos-logo-cluster",
      "kalos-enrichment-orbit",
      "kalos-layer-stack",
    ]) : items,
  })),
];
