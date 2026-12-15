import type { ThreadEntry } from "./thread-types";
import type { Chat } from "../ai-chat-shell/chat-tree";
import type { ToolRun } from "../ai-chat-shell/thread-ui";

export const TASKS = {
  dashboard: { title: "客户端仪表盘", status: "绘制空状态", step: 1, total: 3 },
  migration: { title: "API 迁移", status: "迁移内部应用", step: 1, total: 4 },
  ingest: { title: "数据接入管道", status: "选择消息队列", step: 2, total: 4 },
  auth: { title: "身份验证重构", status: "已合并并部署到预发布环境", step: 2, total: 2 },
  usage: { title: "用量页面", status: "已交付给 Northwind", step: 3, total: 3 },
  docs: { title: "文档站点", status: "已发布四篇指南", step: 3, total: 3 },
} as const;

export type TaskId = keyof typeof TASKS;

type TaskProgress = {
  title: string;
  status: string;
  step: number;
  total: number;
  answer?: ThreadEntry;
};

export function taskProgress(id: TaskId, entries: readonly ThreadEntry[]): TaskProgress {
  const task = TASKS[id];
  if (id !== "ingest" && id !== "dashboard") return task;
  const decision = id === "ingest" ? "queue" : "layout";
  const answer = entries.find((entry) => entry.role === "user" && entry.answerTo === decision);
  if (!answer) return task;
  return { ...task, step: task.step + 1, status: id === "ingest" ? "正在部署到预发布环境" : "制作空状态", answer };
}

export function decisionReply(id: string, answer: string) {
  if (id === "queue") return `采用${answer}。我现在部署到预发布环境，冒烟测试通过后会在这里告诉你。`;
  if (id === "layout") return `就用${answer}。我会把它做进仪表盘，第一版完成后在这里发给你。`;
  if (answer === "批准") return "已发给 Dana。收到她的回复后，我会在这里告诉你。";
  if (answer === "拒绝") return "好，先保留草稿。告诉我需要改哪里，我会再调整。";
  return "收到，我会根据你的意见调整简报草稿。";
}

export const PROJECTS = [TASKS.ingest.title, TASKS.dashboard.title, TASKS.migration.title, "Northwind 周报"];

export const THREAD_TITLE = "Northwind 本周任务";

export const CHATS: Chat[] = [
  { id: "northwind", title: THREAD_TITLE, pinned: true },
  { id: "load-test", title: "接入服务压测结果", folder: TASKS.ingest.title, unread: true },
  { id: "queue", title: "Kafka、SQS 与 Postgres 选型", folder: TASKS.ingest.title },
  { id: "dashboard-layout", title: "仪表盘空状态设计", folder: TASKS.dashboard.title },
  { id: "internal-apps", title: "内部应用迁移到 v2", folder: TASKS.migration.title },
  { id: "v1-sunset", title: "v1 下线时间", folder: TASKS.migration.title },
  { id: "weekly", title: "发送本周简报", folder: "Northwind 周报" },
  { id: "staging", title: "接入服务预发布部署" },
  { id: "auth", title: "身份验证重构进展" },
];

export const QUESTIONS = {
  queue: "接入服务应使用哪种消息队列？",
  layout: "客户端仪表盘应使用哪种空状态？",
  weekly: "要向 Northwind 发送本周简报吗？",
} as const;

export const AWAY_TASKS = ["auth", "usage", "docs"] as const;
export const AWAY_QUESTIONS = ["layout", "weekly"] as const;

export const BRIEF_TOOLS: ToolRun[] = [
  { id: "brief", label: "阅读 Northwind 的需求简报", icon: "file", status: "done", ms: 800 },
  { id: "tasks", label: "检查进行中的任务", icon: "checklist", status: "done", ms: 1400 },
  { id: "history", label: "回顾上周的会话", icon: "message", status: "done", ms: 2100 },
];
export const LOAD_TOOLS: ToolRun[] = [
  { id: "load", label: "读取 load-test-results.csv", icon: "sheet", status: "done", ms: 600 },
  { id: "compare", label: "与上周的压测对比", icon: "chartColumn", status: "done", ms: 1100 },
];
export const STAGING_TOOLS: ToolRun[] = [
  { id: "design", label: "读取 ingest-design.md", icon: "file", status: "done", ms: 1200 },
  { id: "staging", label: "检查预发布集群", icon: "database", status: "done", ms: 2600 },
  { id: "queue", label: "对比 Kafka、SQS 和 Postgres 队列", icon: "listBullet", status: "done", ms: 4200 },
];

export const STAGING_REQUEST = "很好。今天把数据接入服务部署到预发布环境，需要我决定什么就告诉我。";
export const STAGING_REPLY = "预发布环境已就绪，压测也通过了。有一件事需要你来决定：接入服务用哪种队列。Kafka 可以保留一天的事件，部署出错后还能回放。SQS 的运维更简单，但没有回放能力。我推荐 Kafka。";
export const DEPLOY_REPLY = "你选好后，我会部署到预发布环境并运行冒烟测试。部署方案已经准备好了。";

// The parallel checks finish separately, followed by the reply, task and decision.
export const STORY = { request: 850, tools: 1700, text: 6800, card: 9450, decision: 10000, plan: 10350, done: 11500 };
export function streamedText(text: string, elapsed: number, start: number, duration: number) {
  return text.slice(0, Math.min(text.length, Math.ceil(text.length * Math.max(0, elapsed - start) / duration)));
}
