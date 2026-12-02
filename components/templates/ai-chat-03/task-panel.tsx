"use client";

import { useContext } from "react";
import { Icon } from "../ai-chat-shell/icons";
import { DismissWorkSheet, FileChips, type Artifact } from "../ai-chat-shell/workspace";
import { taskProgress, QUESTIONS, TASKS } from "./story";
import type { ThreadEntry } from "./thread-types";
import { TaskRing } from "./task-ring";
import type { ThreadDecision } from "./decision-dock";

export type TaskId = keyof typeof TASKS;
type Details = {
  goal: string;
  project: string;
  started: string;
  steps: string[];
  history: string[];
  artifacts?: string[];
  decided?: [string, string];
  question?: keyof typeof QUESTIONS;
};
const details: Record<TaskId, Details> = {
  ingest: {
    goal: "接收 Northwind 的订单事件，并保留一天的数据，以便在部署异常后重新回放。",
    project: "Northwind",
    started: "11 月 3 日，周一",
    steps: ["起草事件结构", "每分钟 2 万条事件压测", "选择消息队列", "部署到预发布环境"],
    history: ["已询问接入服务使用哪种队列", "每分钟 2 万条事件的压测已通过", "已完成设计文档和事件结构"],
    artifacts: ["ingest-design.md", "load-test-results.csv", "event-schema.json", "deploy.yaml"],
    decided: ["事件应使用哪种格式？", "带版本字段的 JSON"],
    question: "queue",
  },
  dashboard: {
    goal: "为 Northwind 团队制作每天早上都会打开的用量仪表盘。",
    project: "Northwind",
    started: "10 月 28 日，周二",
    steps: ["用量页面", "空状态", "告警页面"],
    history: ["已绘制三种空状态供选择", "用量页面已上线，按天展示柱状图", "Northwind 本周打开了 31 次"],
    decided: ["用量页面使用哪种图表？", "柱状图"],
    question: "layout",
  },
  migration: {
    goal: "将所有客户端从 v1 迁移到 v2，同时保持现有集成持续运行。",
    project: "Platform",
    started: "10 月 20 日，周一",
    steps: ["发布 v2", "迁移内部应用", "确定 v1 下线日期", "通知客户端"],
    history: ["正在将内部应用迁移到 v2", "v2 已发布", "仍有两个客户端调用 v1，约占流量的 4%"],
  },
  auth: {
    goal: "在演示前统一网页与移动端的登录流程。",
    project: "Platform",
    started: "10 月 24 日，周五",
    steps: ["重构", "合并"],
    history: ["已在演示前部署到预发布环境", "41 个文件已合并，所有检查均已通过"],
    decided: ["演示前合并身份验证重构吗？", "已批准"],
  },
  usage: {
    goal: "让 Northwind 查看每日用量，每天对应一根柱子。",
    project: "Northwind",
    started: "10 月 28 日，周二",
    steps: ["查询", "图表", "交付"],
    history: ["已交付给 Northwind", "按你的选择展示每日柱状图"],
    decided: ["用量页面使用哪种图表？", "柱状图"],
  },
  docs: {
    goal: "在发布前完成评估工具包的文档站点。",
    project: "Evalkit",
    started: "11 月 2 日，周一",
    steps: ["文档结构", "编写指南", "发布"],
    history: ["已发布四篇指南", "文档结构已在会话中确认"],
  },
};

export const ARTIFACTS: Record<string, Artifact> = {
  "ingest-design.md": {
    updated: "刚刚",
    doc: {
      title: "数据接入设计",
      paragraphs: ["Northwind 的订单事件通过接入服务进入队列。每条事件都有版本、时间戳和唯一标识，重试时按标识去重。"],
      bullets: ["接收并验证订单事件", "保留 24 小时的事件供回放", "压测通过后部署到预发布环境"],
    },
  },
  "load-test-results.csv": {
    updated: "刚刚",
    table: [
      ["每分钟事件数", "P95 延迟 (ms)", "错误率", "结果"],
      ["5000", "32", "0.00%", "通过"],
      ["10000", "54", "0.01%", "通过"],
      ["20000", "96", "0.02%", "通过"],
      ["30000", "184", "0.08%", "开始积压"],
    ],
  },
  "event-schema.json": {
    updated: "刚刚",
    code: '{\n  "version": 1,\n  "type": "order.created",\n  "orderId": "nw-1042",\n  "source": "northwind"\n}',
  },
  "deploy.yaml": {
    updated: "刚刚",
    code: "service: northwind-ingest\nenvironment: staging\nreplicas: 2\nqueue:\n  retention: 24h\nchecks:\n  - health\n  - replay\n  - load-test",
  },
};

export function TaskPanel({
  id,
  entries,
  decisions,
  onDecide,
  onFile,
  onTasks,
}: {
  id: TaskId;
  entries: readonly ThreadEntry[];
  decisions: readonly ThreadDecision[];
  onDecide: (id: string) => void;
  onFile: (name: string) => void;
  onTasks: () => void;
}) {
  const task = taskProgress(id, entries);
  const detail = details[id];
  const dismissSheet = useContext(DismissWorkSheet);
  const question = decisions.find((d) => d.id === detail.question);
  const decided: [string, string][] = [];
  if (detail.question && task.answer) decided.push([QUESTIONS[detail.question], task.answer.text]);
  if (detail.decided) decided.push(detail.decided);
  const history = task.answer ? [task.status, ...detail.history] : detail.history;
  return (
    <article className="at-task-detail" aria-label={task.title}>
      <p className="at-task-goal">{detail.goal}</p>
      {question && (
        <div className="at-task-question">
          <span className="at-task-question-text">
            <span className="at-decision-badge">待你决定</span>
            <span>{question.question}</span>
          </span>
          <button
            type="button"
            aria-label={`决定：${question.question}`}
            onClick={() => {
              dismissSheet();
              onDecide(question.id);
            }}
          >
            决定
          </button>
        </div>
      )}
      <dl className="at-task-meta">
        <dt>状态</dt>
        <dd>
          <TaskRing step={task.step} total={task.total} />
          <span>{task.status}</span>
          <small className="ac-num">
            {task.step}/{task.total}
          </small>
        </dd>
        <dt>项目</dt>
        <dd>{detail.project}</dd>
        <dt>开始于</dt>
        <dd>{detail.started}</dd>
      </dl>
      <section>
        <h3>步骤</h3>
        <ol className="at-steps">
          {detail.steps.map((step, index) => {
            let phase = "later";
            if (index < task.step) phase = "done";
            else if (index === task.step) phase = question ? "waiting" : "current";
            return (
              <li key={step} data-phase={phase} aria-current={index === task.step ? "step" : undefined}>
                <i className="at-step-mark" aria-hidden="true">
                  {phase === "done" && <Icon name="tick" size={10} />}
                </i>
                <span>{step}</span>
                {phase === "waiting" && (
                  <span className="at-step-note" aria-hidden="true"><Icon name="alert" size={12} /></span>
                )}
                <span className="ac-sr">{phase === "waiting" ? "，待你决定" : phase === "done" ? "，已完成" : ""}</span>
              </li>
            );
          })}
        </ol>
      </section>
      <section>
        <h3>进展记录</h3>
        <ul className="at-history">
          {history.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      </section>
      {detail.artifacts && (
        <section>
          <h3>
            文件 <small>{detail.artifacts.length}</small>
          </h3>
          <FileChips names={detail.artifacts} onOpen={onFile} />
        </section>
      )}
      {decided.length > 0 && (
        <section>
          <h3>已决定</h3>
          <ul className="at-task-decided">
            {decided.map(([prompt, result]) => (
              <li key={prompt}>
                <Icon name="tick" size={14} />
                <span>
                  {prompt}
                  <small>{result}</small>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <button
        className="at-task-link"
        onClick={() => {
          dismissSheet();
          onTasks();
        }}
      >
        在任务中查看 <Icon name="chevronRight" size={12} />
      </button>
    </article>
  );
}
