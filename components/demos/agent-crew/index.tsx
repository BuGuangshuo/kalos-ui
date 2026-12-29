"use client";

import "../surface.css";
import "./styles.css";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { AIToolIcon } from "@/components/ai-tool-icons";
import { GithubIcon } from "@/components/demos/brand-icons";
import {
  KalosAgentCrew,
  type CrewAgent,
  type CrewHandoff,
  type CrewAction,
} from "@/registry/kalos/kalos-agent-crew";

const github = {
  name: "GitHub",
  logo: (
    <span style={{ color: "var(--kcr-strong)" }}>
      <GithubIcon />
    </span>
  ),
};
const vercel = {
  name: "Vercel",
  logo: (
    <svg viewBox="0 0 16 16">
      <path fill="var(--kcr-strong)" d="M8 1 16 15H0Z" />
    </svg>
  ),
};
const linear = {
  name: "Linear",
  logo: (
    <svg viewBox="0 0 16 16">
      <circle cx="8" cy="8" r="7.8" fill="#5e6ad2" />
      <path
        d="M1 2l13 13M0 5l10 10M0 9l6 6"
        stroke="var(--kcr-card)"
        strokeWidth="1.1"
      />
    </svg>
  ),
};
const notion = {
  name: "Notion",
  logo: (
    <svg viewBox="0 0 16 16" fill="var(--kcr-strong)">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        d="M1 1.8 11.8 1 15 3v11l-11 .8-3-2ZM1 2l3 2 11-1M4 4v11"
      />
      <path d="M5 5h2.6l4 5V5.7h-1V5l3-.4v.7l-.9.3v7h-1.5L7 7v5h1v.7l-3 .2v-.7l1-.2V6l-1-.3Z" />
    </svg>
  ),
};
const maker = (
  <span style={{ color: "#e87550" }}>
    <AIToolIcon tool="claude" />
  </span>
);
function agent(
  id: string,
  name: string,
  task: string,
  used: number,
  tools: CrewAgent["tools"],
  children: CrewAgent[] = [],
  model = "Claude Sonnet",
  limit = 200,
): CrewAgent {
  return {
    id,
    name,
    task,
    tools,
    children,
    model,
    modelLogo: maker,
    status: "idle",
    activity: tools ? "等待任务" : "空闲",
    context: used / limit,
    contextLimit: limit * 1000,
    cost: used * (model === "Claude Opus" ? 0.015 : 0.003),
  };
}
type Change = [string, string, number, CrewAgent["status"]?];
type Step = [string, string, string, ...Change[]];
const projects = [
  {
    id: "checkout",
    name: "修复结账崩溃",
    working: 1,
    root: agent(
      "lead",
      "负责人",
      "修复购物车为空时的结账崩溃，完成审核并合并修复。",
      36,
      [linear, github],
      [
        agent(
          "research",
          "研究员",
          "定位空购物车触发崩溃的具体位置。",
          8,
          [linear, notion],
          [
            agent(
              "web",
              "网络搜索",
              "查找空会话的相关报告。",
              1,
              undefined,
              [],
              "Claude Haiku",
              64,
            ),
          ],
        ),
        agent(
          "code",
          "开发者",
          "在 cart.ts 处理空购物车，补充测试并提交合并请求。",
          12,
          [github, vercel],
          [
            agent(
              "lint",
              "代码检查",
              "检查修改文件的代码规范。",
              0.96,
              undefined,
              [],
              "Claude Haiku",
              32,
            ),
            agent(
              "tests",
              "测试执行",
              "运行结账测试套件。",
              3,
              undefined,
              [],
              "Claude Haiku",
              64,
            ),
          ],
        ),
        agent(
          "review",
          "审核员",
          "审查补丁与回归测试。",
          6,
          [github],
          [
            agent(
              "docs",
              "文档编写",
              "整理本次修复的发布说明。",
              6,
              undefined,
              [],
              "Claude Sonnet",
              128,
            ),
          ],
          "Claude Opus",
        ),
      ],
      "Claude Opus",
    ),
    steps: [
      ["", "", "", ["lead", "规划修复方案", 36]],
      [
        "lead",
        "research",
        "定位空购物车崩溃原因",
        ["lead", "分派任务", 44],
        ["research", "阅读错误报告", 32],
      ],
      [
        "research",
        "web",
        "查询空会话问题",
        ["research", "追踪 cart.ts", 62],
        ["web", "检索文档", 14],
      ],
      [
        "web",
        "research",
        "找到 3 份相关报告",
        ["web", "找到 3 条匹配结果", 26, "done"],
        ["research", "对比错误报告", 88],
      ],
      [
        "research",
        "lead",
        "问题位于 cart.ts:142",
        ["research", "已定位原因", 104, "done"],
        ["lead", "检查问题位置", 52],
      ],
      [
        "lead",
        "code",
        "处理空购物车，补充测试",
        ["lead", "跟踪补丁进度", 58],
        ["code", "编辑 cart.ts", 76],
      ],
      [
        "code",
        "lint",
        "检查 3 个文件",
        ["code", "编写 2 个测试", 112],
        ["lint", "正在检查 3 个文件", 13],
      ],
      ["lint", "code", "检查通过", ["lint", "检查通过", 15, "done"]],
      [
        "code",
        "tests",
        "运行结账测试",
        ["code", "等待测试结果", 136],
        ["tests", "已通过 182/214 项", 37],
      ],
      [
        "tests",
        "code",
        "214 项测试全部通过",
        ["tests", "已通过 214/214 项", 47, "done"],
        ["code", "创建 PR #482", 166],
      ],
      [
        "code",
        "review",
        "审核 PR #482",
        ["code", "已创建 PR #482", 172, "done"],
        ["review", "阅读代码差异", 68],
      ],
      [
        "review",
        "docs",
        "编写发布说明",
        ["review", "核对测试结果", 94],
        ["docs", "撰写修复说明", 26],
      ],
      [
        "docs",
        "review",
        "发布说明已就绪",
        ["docs", "已完成发布说明", 45, "done"],
      ],
      [
        "review",
        "lead",
        "审核通过，可以合并",
        ["review", "已批准 PR #482", 104, "done"],
        ["lead", "合并 PR #482？", 66, "waiting"],
      ],
    ] satisfies Step[],
  },
  {
    id: "post",
    name: "撰写发布文章",
    working: 1,
    root: agent(
      "editor",
      "主编",
      "整理产品更新，编写发布文章。",
      24,
      [notion, linear],
      [
        agent("source", "研究员", "整理本次版本变更。", 8, [linear, github]),
        agent(
          "writer",
          "撰稿人",
          "撰写新功能介绍。",
          8,
          [notion],
          [
            agent(
              "facts",
              "事实核查",
              "核对引用和统计数据。",
              1,
              undefined,
              [],
              "Claude Haiku",
              64,
            ),
            agent(
              "seo",
              "搜索优化",
              "优化摘要和关键词。",
              0.64,
              undefined,
              [],
              "Claude Haiku",
              32,
            ),
          ],
        ),
      ],
      "Claude Opus",
    ),
    steps: [
      ["", "", "", ["editor", "拟定文章大纲", 24]],
      ["editor", "source", "收集功能变更", ["source", "阅读更新日志", 48]],
      [
        "source",
        "writer",
        "整理出 4 项新功能",
        ["source", "资料整理完成", 82, "done"],
        ["writer", "撰写初稿", 74],
      ],
      ["writer", "facts", "核对引用", ["facts", "检查 6 条引用", 32]],
      [
        "facts",
        "writer",
        "引用已核实",
        ["facts", "全部核实", 40, "done"],
        ["writer", "修订正文", 133],
      ],
      ["writer", "seo", "优化摘要", ["seo", "提取关键词", 14]],
      [
        "seo",
        "writer",
        "摘要已就绪",
        ["seo", "优化完成", 22, "done"],
        ["writer", "整理终稿", 164],
      ],
      [
        "writer",
        "editor",
        "终稿待发布",
        ["writer", "交付终稿", 174, "done"],
        ["editor", "发布文章？", 87, "waiting"],
      ],
    ] satisfies Step[],
  },
  {
    id: "postgres",
    name: "迁移至 Postgres 17",
    working: 2,
    root: agent(
      "db",
      "负责人",
      "验证数据库迁移并确认切换。",
      32,
      [github, vercel],
      [
        agent("planner", "规划师", "拟定迁移步骤。", 76, [linear]),
        agent(
          "migration",
          "迁移助手",
          "按计划执行迁移。",
          8,
          [github, vercel],
          [
            agent(
              "backup",
              "备份助手",
              "备份数据库。",
              0.64,
              undefined,
              [],
              "Claude Haiku",
              32,
            ),
            agent(
              "verify",
              "校验助手",
              "校验迁移记录。",
              1,
              undefined,
              [],
              "Claude Haiku",
              64,
            ),
          ],
        ),
        agent(
          "monitor",
          "监控助手",
          "跟踪响应时间。",
          8,
          [vercel],
          [],
          "Claude Haiku",
          64,
        ),
      ],
      "Claude Opus",
    ),
    steps: [
      [
        "",
        "",
        "",
        ["db", "阅读操作手册", 32],
        ["planner", "已规划 7 个步骤", 76, "done"],
        ["monitor", "p95 为 84ms", 8],
      ],
      ["db", "migration", "执行迁移", ["migration", "准备迁移", 53]],
      ["migration", "backup", "创建快照", ["backup", "导出数据", 17]],
      [
        "backup",
        "migration",
        "快照已保存",
        ["backup", "备份完成", 25, "done"],
        ["migration", "迁移数据表", 126],
      ],
      ["migration", "verify", "核对行数", ["verify", "连接超时", 20, "failed"]],
      [
        "verify",
        "migration",
        "已重新连接",
        ["verify", "记录一致", 53, "done"],
        ["migration", "同步增量数据", 183],
      ],
      [
        "migration",
        "monitor",
        "检查延迟",
        ["migration", "迁移完成", 191, "done"],
        ["monitor", "p95 为 78ms", 44],
      ],
      [
        "monitor",
        "db",
        "延迟正常",
        ["monitor", "监控完成", 48, "done"],
        ["db", "切换数据库？", 86, "waiting"],
      ],
    ] satisfies Step[],
  },
];

function stepDuration(id: string, frame: number) {
  if (id !== "checkout") return 1600;
  return [1600, 1600, 1800, 1600, 1400, 1600, 1400, 600][frame] ?? 1600;
}
function run(root: CrewAgent, steps: Step[], start: number, id: string) {
  const nodes = new Map<string, CrewAgent>();
  function copy(a: CrewAgent): CrewAgent {
    const node = { ...a, children: a.children?.map(copy) };
    nodes.set(a.id, node);
    return node;
  }
  const tree = copy(root);
  const events: CrewHandoff[] = [];
  let time = start;
  steps.forEach(([from, to, label, ...changes], i) => {
    if (i > 0) time += stepDuration(id, i - 1);
    for (const [id, activity, used, status = "active"] of changes) {
      const a = nodes.get(id)!;
      a.started ??= time;
      a.activity = activity;
      a.status = status;
      a.context = (used * 1000) / a.contextLimit!;
      a.cost = used * (a.model === "Claude Opus" ? 0.015 : 0.003);
      if (status !== "active") a.ended = time;
    }
    if (to) {
      events.push({ from, to, label, id: start + "-" + i });
      nodes.get(to)!.last = { from: nodes.get(from)!.name, text: label };
    }
  });
  return { tree, nodes, events };
}
export function AgentCrewDemo() {
  const ref = useRef<HTMLDivElement>(null),
    visible = useInView(ref);
  const [project, setProject] = useState(projects[0].id);
  const [frame, setFrame] = useState(0),
    [start, setStart] = useState(Date.now);
  const [changes, setChanges] = useState<Record<string, Partial<CrewAgent>>>(
    {},
  );
  const scene = projects.find((p) => p.id === project)!;
  const { tree, nodes, events } = run(
    scene.root,
    scene.steps.slice(0, frame + 1),
    start,
    project,
  );
  for (const [id, patch] of Object.entries(changes))
    Object.assign(nodes.get(id)!, patch);
  const all = Array.from(nodes.values());
  const failed = all.some((a) => a.status === "failed");
  function reset() {
    setFrame(0);
    setStart(Date.now());
    setChanges({});
  }
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(
      () => {
        if (frame === scene.steps.length - 1) reset();
        else {
          if (changes.verify?.status === "active") {
            const next = { ...changes };
            delete next.verify;
            setChanges(next);
          }
          setFrame(frame + 1);
        }
      },
      frame === scene.steps.length - 1 || failed
        ? 6500
        : stepDuration(scene.id, frame),
    );
    return () => clearTimeout(timer);
  }, [visible, frame, scene, failed, changes]);
  function steer(a: CrewAgent, action: CrewAction, message?: string) {
    const now = Date.now();
    const patch: Partial<CrewAgent> =
      action === "message"
        ? { last: { from: "你", text: message! } }
        : action === "pause"
          ? { status: "paused", activity: "已由你暂停", ended: now }
          : action === "stop"
            ? { status: "idle", activity: "已由你停止", ended: now }
            : action === "decline"
              ? { status: "idle", activity: "已拒绝", ended: now }
              : action === "approve"
                ? { status: "done", activity: "已批准", ended: now }
                : {
                    status: "active",
                    activity: "正在重试",
                    started: now,
                    ended: undefined,
                  };
    setChanges((previous) => {
      const next = { ...previous };
      if (action === "resume") {
        if (a.last?.from === "你") next[a.id] = { last: a.last };
        else delete next[a.id];
      } else
        next[a.id] = {
          ...next[a.id],
          ...(action === "pause" || action === "stop"
            ? { context: a.context, cost: a.cost, last: a.last }
            : {}),
          ...patch,
        };
      return next;
    });
  }
  return (
    <div ref={ref} className="kcr-demo">
      <KalosAgentCrew
        root={tree}
        handoffs={events}
        projects={projects.map((p) => ({
          id: p.id,
          name: p.name,
          working:
            p === scene
              ? all.filter((a) => a.status === "active").length
              : p.working,
          needsYou:
            p === scene ? all.filter((a) => a.status === "waiting").length : 0,
        }))}
        project={project}
        onProjectChange={(id) => {
          if (id !== project) {
            setProject(id);
            reset();
          }
        }}
        onSteer={steer}
      />
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-agent-crew">
      <AgentCrewDemo />
    </div>
  );
}
