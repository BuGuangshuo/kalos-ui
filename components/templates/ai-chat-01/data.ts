import type { Chat } from "../ai-chat-shell/chat-tree";
import type { IconName } from "../ai-chat-shell/icons";
import type { NavItem } from "../ai-chat-shell/app-shell";
import type { Artifact, Source, Tool } from "../ai-chat-shell/workspace";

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

export const CHIPS: { label: string; icon: IconName }[][] = [
  [
    { label: "公司知识库", icon: "database" },
    { label: "创建文档", icon: "note" },
    { label: "创建演示文稿", icon: "presentation" },
    { label: "创建表格", icon: "sheet" },
  ],
  [
    { label: "生成图片", icon: "image" },
    { label: "深度研究", icon: "telescope" },
    { label: "可视化数据", icon: "chartColumn" },
  ],
];
export const CHIP_SKELETONS = [[104, 92, 114, 70], [88, 80, 82]];

export const TOOLS: Tool[] = [
  { id: "terminal", label: "终端", icon: "terminal", shortcut: "⌃`" },
  { id: "browser", label: "浏览器", icon: "globe", shortcut: "⌘⇧B" },
  { id: "notes", label: "笔记", icon: "notes", shortcut: "⌘⇧N" },
];

export const SOURCES: Source[] = [
  { id: "geo", title: "GEO：生成式引擎优化", source: "arxiv.org", mark: "A" },
  { id: "tokens", title: "设计变量命名指南", source: "notion.so", mark: "N", artifact: "design-tokens-naming.md" },
  { id: "q3", title: "Q3 发布检查清单", source: "linear.app", mark: "L", artifact: "q3-launch-checklist.md" },
  { id: "budget", title: "Q3 发布预算", source: "sheets.google.com", mark: "S", artifact: "q3-launch-budget.csv" },
];

export const ARTIFACTS: Record<string, Artifact> = {
  "q3-launch-checklist.md": {
    updated: "2 小时前更新",
    doc: {
      title: "Q3 发布检查清单",
      paragraphs: ["9 月 30 日发布前必须完成的事项，完成一项勾掉一项。"],
      bullets: ["[x] 定价页文案定稿", "[x] 更新日志初稿完成", "[ ] 排期新手引导邮件", "[ ] 更新客服快捷回复", "[ ] 审阅发布文章"],
    },
  },
  "q3-launch-budget.csv": {
    updated: "昨天更新",
    table: [
      ["渠道", "每周", "周数", "合计"],
      ["搜索", "1,200", "6", "=B2*C2"],
      ["社交", "800", "6", "=B3*C3"],
      ["邮件通讯", "300", "4", "=B4*C4"],
      ["线下活动", "2,500", "1", "=B5*C5"],
      ["合计", "=SUM(B2:B5)", "", "=SUM(D2:D5)"],
    ],
    sheet: {
      styles: {
        "5:0": { bold: true },
        "1:3": { format: "currency" },
        "2:3": { format: "currency" },
        "3:3": { format: "currency" },
        "4:3": { format: "currency" },
        "5:3": { format: "currency", bold: true },
      },
    },
  },
  "design-tokens-naming.md": {
    updated: "周一更新",
    doc: {
      title: "设计变量命名指南",
      paragraphs: ["变量按用途命名，而不是按外观：用 color-text-muted，而不是 gray-500。名称从通用读到具体。"],
      bullets: ["先写类别：color、space、radius、shadow", "再写角色：text、surface、line", "最后写状态：hover、pressed、disabled"],
    },
  },
};

export type Reply = { steps: { label: string }[]; paragraphs: string[] };

/** A canned answer, picked by what the message is about. */
export function replyTo(message: string): Reply {
  const text = message.toLowerCase();
  if (/文档|写|起草|document|doc|write/.test(text)) {
    return {
      steps: [{ label: "理解你的需求" }, { label: "查阅品牌素材中的语气指南" }, { label: "拟定文档大纲" }],
      paragraphs: [
        "这是一份可以直接展开的大纲，遵循你的语气指南：",
        "1. 概述：用三句话说明这件事是什么、为什么现在重要。",
        "2. 背景：引用 Q3 营销活动中的数据。",
        "3. 方案：下一步做什么、由谁负责、何时完成。",
        "要我把完整草稿写进 Q3 营销活动的新文档吗？",
      ],
    };
  }
  if (/研究|调研|市场|research|study|market/.test(text)) {
    return {
      steps: [{ label: "规划调研" }, { label: "阅读市场研究和问卷结果" }, { label: "对比发现" }],
      paragraphs: [
        "市场调研文件夹里有两点很突出：",
        "二次购买的客户通常在 30 天内下单，超过这个时间，复购会下降一半以上。",
        "价格很少是流失原因；配送慢被提到的次数是价格的三倍。",
        "需要我整理一份附带来源的简短报告，方便分享给团队吗？",
      ],
    };
  }
  if (/表格|数据|可视化|图表|table|data|visual|chart/.test(text)) {
    return {
      steps: [{ label: "读取媒体预算和 Q2 结果" }, { label: "匹配投入与产出" }, { label: "生成表格" }],
      paragraphs: [
        "我把 Q2 各渠道的投入和结果做了对照：",
        "自然流量带来的收入最多且没有媒体成本，付费广告带来的新客户最多，邮件的投入产出比最高。",
        "要把它作为表格加入 Q3 营销活动，并附上每周趋势图吗？",
      ],
    };
  }
  return {
    steps: [{ label: "阅读你的消息" }, { label: "浏览 Q3 营销活动和品牌素材" }, { label: "按投入和影响排序想法" }],
    paragraphs: [
      `关于“${message}”，这里有几个方向：`,
      "1. 从客户在评价和客服对话中最常提到的问题入手，让每个想法都有真实的出发点。",
      "2. 用最有力的证据讲故事：亚麻衬衫上个月卖出 412 件，很适合作为标题。",
      "3. 投放预算前，先让两个角度并行测试一周：欲望驱动和问题解决型通常差异明显。",
      "要我把其中一个整理成简报或初稿吗？",
    ],
  };
}

export const greeting = () => {
  const hour = new Date().getHours();
  return hour < 11 ? "早上好！" : hour < 18 ? "下午好！" : "晚上好！";
};
