import { useEffect, useState } from "react";

export const example = "整理第四季度的财务数据，准备一份报告发给董事会成员";
export const title = "董事会报告";

export const team = [
  { id: "orch", name: "协调员", role: "规划并分配任务", model: "Opus 5.5", pixels: "111111111" },
  { id: "research", name: "研究员", role: "收集数据", model: "Sonnet 5.5", pixels: "111010101" },
  { id: "analyst", name: "分析师", role: "制作图表", model: "Sonnet 5.5", pixels: "010010111" },
  { id: "writer", name: "撰稿人", role: "撰写幻灯片", model: "Sonnet 5.5", pixels: "111000111" },
  { id: "publisher", name: "发布员", role: "核查并发送", model: "Haiku 5.5", pixels: "000111111" },
] as const;

export type Agent = (typeof team)[number];
export const decisions = {
  research: {
    id: "hubspot", question: "尚未连接 HubSpot", detail: "预测页需要销售管道数据",
    text: "研究员需要你的帮助。预测页需要第四季度的销售管道数据，但 HubSpot 还没有连接。",
    actions: [
      { id: "connect", label: "连接 HubSpot", short: "连接", icon: "plug" },
      { id: "skip", label: "跳过销售管道", short: "跳过" },
    ],
  },
  analyst: {
    id: "export", question: "Stripe 限制了导出频率", detail: "429 · 请求过多，请在 20 秒后重试",
    text: "分析师导出营收数据时触发了 Stripe 的频率限制。要重试，还是跳过月度图表继续制作报告？",
    actions: [
      { id: "retry", label: "立即重试", short: "重试", icon: "repeat" },
      { id: "skip", label: "跳过月度图表", short: "跳过" },
    ],
  },
  publisher: {
    id: "approval", question: "发送给 6 位董事会成员？", detail: "Q4 董事会报告.pdf · 12 页",
    text: "12 页报告已准备好，所有数字均已与 Stripe 核对。发布员申请将报告发给 6 位董事会成员。",
    actions: [
      { id: "send", label: "批准并发送", short: "发送", icon: "send" },
      { id: "review", label: "先审阅", short: "审阅", icon: "view" },
    ],
  },
} as const;
export type Owner = keyof typeof decisions;
export type Choice = (typeof decisions)[Owner]["actions"][number];
type Answers = Partial<Record<Owner, Choice>>;
export type Status = "idle" | "queued" | "running" | "blocked" | "failed" | "done";
export type Step = { label: string; status: "running" | "skipped" | "done" };
export type Member = Agent & { steps: Step[]; status: Status; done: number; waiting?: Owner };
export const labels = { idle: "空闲", queued: "排队中", running: "运行中", blocked: "待处理", failed: "失败", done: "已完成" };

// Durations are relative to the previous step. A decision suspends the clock.
type Event = { after: number; agent: number; step?: string; wait?: Owner; finish?: boolean };
function timeline(answers: Answers): Event[] {
  const pipeline = answers.research?.id !== "skip";
  const retry = answers.analyst?.id !== "skip";
  const events: Event[] = [
    { after: 0, agent: 0, step: "读取任务" },
    { after: 1100, agent: 0, step: "规划分工 · 4 个智能体，1 次交接" },
    { after: 800, agent: 0, step: "跟进智能体进度" },
    { after: 200, agent: 1, step: "从 Stripe 读取第四季度营收" },
    { after: 1200, agent: 1, step: "从 HubSpot 读取销售管道" },
    { after: 800, agent: 1, wait: "research" },
  ];
  if (pipeline) events.push({ after: 900, agent: 1, step: "将 41 笔交易与客户匹配" });
  events.push(
    { after: pipeline ? 1000 : 300, agent: 1, finish: true },
    { after: 200, agent: 2, step: "对比月度营收与计划" },
    { after: 1200, agent: 2, wait: "analyst" },
  );
  if (pipeline) events.push({ after: retry ? 1100 : 250, agent: 2, step: "预测第一季度销售管道" });
  events.push(
    { after: pipeline ? 1000 : retry ? 1100 : 250, agent: 2, step: "提炼 3 项核心数据" },
    { after: 800, agent: 2, finish: true },
    { after: 100, agent: 3, step: "撰写 12 页幻灯片" },
    { after: 1500, agent: 3, step: "为每页撰写演讲备注" },
    { after: 900, agent: 3, finish: true },
    { after: 100, agent: 4, step: "与 Stripe 逐项核对数据" },
    { after: 1200, agent: 4, step: answers.publisher?.id === "review" ? "已保存草稿，未发送" : "向董事会发送报告" },
    { after: 600, agent: 4, wait: "publisher" },
    { after: 700, agent: 4, finish: true },
    { after: 200, agent: 0, finish: true },
  );
  return events;
}

export function useRun(active: boolean) {
  const [index, setIndex] = useState(active ? 0 : -1);
  const [answers, setAnswers] = useState<Answers>({});
  const events = timeline(answers);
  const members: Member[] = team.map(agent => ({
    ...agent, status: index >= 3 ? "queued" : "idle", steps: [], done: 0,
  }));
  for (const { agent, step, wait, finish } of events.slice(0, index + 1)) {
    const member = members[agent];
    const last = member.steps.at(-1);
    if (wait) {
      if (!answers[wait]) {
        member.waiting = wait;
        member.status = wait === "analyst" ? "failed" : "blocked";
      } else if (answers[wait].id === "skip" && last) last.status = "skipped";
    } else {
      if (last?.status === "running") {
        last.status = "done";
        member.done++;
      }
      if (step) member.steps.push({ label: step, status: "running" });
      member.status = finish ? "done" : "running";
    }
  }
  const waiting = members.find(member => member.waiting)?.waiting;
  const delay = active && !waiting ? events[index + 1]?.after : undefined;
  useEffect(() => {
    if (delay === undefined) return;
    const timer = window.setTimeout(() => setIndex(index + 1), delay);
    return () => window.clearTimeout(timer);
  }, [index, delay]);
  return {
    members, waiting, answers, planned: index >= 2, finished: members[0].status === "done",
    completed: members.slice(1).filter(m => m.status === "done").length,
    answer(owner: Owner, choice: Choice) {
      if (owner === waiting) setAnswers(previous => ({ ...previous, [owner]: choice }));
    },
  };
}
export type Run = ReturnType<typeof useRun>;
