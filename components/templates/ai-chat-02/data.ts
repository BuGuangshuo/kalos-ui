import type { Chat } from "../ai-chat-shell/chat-tree";
import type { IconName } from "../ai-chat-shell/icons";
import type { NavItem, Rail } from "../ai-chat-shell/app-shell";
import type { Artifact } from "../ai-chat-shell/workspace";

export const RAIL: Rail = {
  items: [
    { label: "对话", icon: "chat" },
    { label: "任务", icon: "checklist" },
    { label: "运行记录", icon: "play" },
    { label: "文件夹", icon: "folder" },
    { label: "集成", icon: "plug" },
  ],
  bottom: [
    { label: "通知", icon: "bell", count: 2 },
    { label: "设置", icon: "settings" },
  ],
  active: "对话",
};

export const TITLE = "夏季衬衫外套的最佳面料";
export const PROJECTS = ["夏季系列", "品牌", "招聘", "市场调研"];
export const NAV: NavItem[] = [{ label: "新对话", icon: "pencil" }];

export const CHATS: Chat[] = [
  { id: "c-fabric", title: TITLE, folder: "夏季系列" },
  { id: "c-colors", title: "亚麻系列的配色命名", folder: "夏季系列" },
  { id: "c-sizing", title: "宽松版型尺码表", folder: "夏季系列" },
  { id: "c-tone", title: "五条语气准则", pinned: true, folder: "品牌" },
  { id: "c-designer", title: "设计师面试问题", folder: "招聘" },
  { id: "c-suppliers", title: "葡萄牙的亚麻供应商", unread: true, folder: "市场调研" },
  { id: "c-returns", title: "顾客为什么退回衬衫", folder: "市场调研" },
  { id: "c-trip", title: "里斯本行李清单" },
  { id: "c-email", title: "回复代理公司" },
];

export const ARTIFACTS: Record<string, Artifact> = {
  "fabric-comparison.csv": {
    updated: "刚刚",
    table: [
      ["面料", "克重 (gsm)", "透气性", "起皱", "每米价格"],
      ["亚麻", "150–190", "最好", "很多", "¥108"],
      ["亚麻棉 55/45", "160–180", "很好", "一些", "¥85"],
      ["棉府绸", "110–130", "好", "很少", "¥62"],
      ["棉泡泡纱", "140–160", "很好", "几乎不", "¥78"],
    ],
  },
  "sources.md": {
    updated: "刚刚",
    doc: {
      title: "资料来源",
      paragraphs: ["助手为这个回答阅读的六个网页，以及从每个网页得到的结论。"],
      bullets: [
        "Textile Exchange – 首选纤维报告：亚麻的用水与农药用量",
        "The Fabric Store – 亚麻克重说明：衬衫适合 150–190 gsm",
        "Merchant & Mills – 亚麻棉混纺：起皱更少，上身即柔软",
        "Hemp & Linen Institute – 亚麻与棉的回潮率",
        "Permanent Style – 夏季剪裁中的泡泡纱",
        "Reddit r/malefashionadvice – 亚麻衬衫穿过一个夏天后的样子",
      ],
    },
  },
};
export const OPEN_ARTIFACTS = ["fabric-comparison.csv", "sources.md"];

export type ToolRun = { id: string; label: string; icon?: IconName; status: "running" | "done" | "stopped" | "failed"; ms?: number; startedAt?: number };
export type Attachment = { id: string; name: string; size: number };
export type Part = { kind: "tools"; id: string; tools: ToolRun[] } | { kind: "text"; text: string } | { kind: "artifacts"; names: string[] };
export type Message =
  | { id: string; role: "user"; at: number; text: string; attachments?: Attachment[] }
  | { id: string; role: "agent"; at: number; parts: Part[]; streaming?: boolean; stopped?: boolean };

const MINUTE = 60_000;

/** The conversation so far, timed a few minutes before the page opened. */
export const conversation = (now: number): Message[] => [
  { id: "u1", role: "user", at: now - 6 * MINUTE, text: "夏季衬衫外套用什么面料最好——亚麻、棉还是混纺？" },
  {
    id: "a1",
    role: "agent",
    at: now - 6 * MINUTE + 9000,
    parts: [
      {
        kind: "tools",
        id: "t1",
        tools: [
          { id: "s1", label: "在网上搜索“亚麻与棉的透气性”", icon: "search", status: "done", ms: 1400 },
          { id: "s2", label: "阅读了 6 个网页", icon: "globe", status: "done", ms: 3100 },
          { id: "s3", label: "比较了克重、起皱和价格", icon: "table", status: "done", ms: 900 },
        ],
      },
      { kind: "text", text: "亚麻最透气——它能迅速带走皮肤上的湿气，干得也快，所以热天穿着很凉爽。代价是容易起皱：纯亚麻的衬衫外套穿上一小时就显得皱巴巴。" },
      { kind: "text", text: "做衬衫外套的话，我会选 55/45 左右、160–180 gsm 的亚麻棉混纺：它保留了大部分凉爽感，起皱少得多，第一次穿就很柔软。想要松弛感就选纯亚麻；需要一整天都挺括，就选泡泡纱。" },
      { kind: "artifacts", names: ["fabric-comparison.csv", "sources.md"] },
    ],
  },
  { id: "u2", role: "user", at: now - 2 * MINUTE, text: "敞开穿在 T 恤外面的衬衫，选多重的面料？" },
  {
    id: "a2",
    role: "agent",
    at: now - 2 * MINUTE + 6000,
    parts: [
      { kind: "tools", id: "t2", tools: [{ id: "s4", label: "在网上搜索“衬衫外套面料克重 gsm”", icon: "search", status: "done", ms: 1200 }] },
      { kind: "text", text: "比普通衬衫稍重一点：180–200 gsm。敞开时垂坠感好，不会贴在里面的 T 恤上，而且依然透气——低于 160 gsm 就容易像一件忘了扣扣子的衬衫。" },
    ],
  },
];

export const searchLabel = (text: string) => `在网上搜索“${text.slice(0, 48)}${text.length > 48 ? "…" : ""}”`;
export const ANSWER = "我找到的结果是：各个来源在要点上一致，对比表把数据并排列了出来。要我把它整理成一份给供应商的简短说明吗？";
