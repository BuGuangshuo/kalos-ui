"use client";

import "../surface.css";
import "./styles.css";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  KalosWorkflowRunTimeline,
  type WorkflowRun,
  type WorkflowPhase,
  type PhaseKind,
} from "@/registry/kalos/kalos-workflow-run-timeline";

type Stage = [
  kind: PhaseKind,
  title: string,
  start: number,
  end: number,
  note?: string,
  options?: { failed?: boolean; agentPattern?: string },
];
export type Sequence = {
  label: string;
  subject: string;
  until?: number;
  scheduled?: boolean;
  stages: Stage[];
};
const sequences: Sequence[] = [
  {
    label: "#1281",
    subject: "Northwind",
    stages: [
      [
        "agent",
        "起草邮件",
        2,
        3.2,
        "个性化邮件 · 58 词",
        { agentPattern: "101101101" },
      ],
      ["approval", "审批", 3.2, 9, "Mara 已通过"],
      ["action", "发送邮件", 9, 9.6, "Gmail"],
      ["wait", "等待回复", 9.6, 38, "Lena 已回复"],
      ["record", "更新商机", 38, 39.5, "已预约通话"],
    ],
  },
  {
    label: "#1282",
    subject: "Helix Labs",
    stages: [
      ["agent", "起草邮件", 14, 15.4, "64 词", { agentPattern: "000101111" }],
      ["approval", "审批", 15.4, 21, "Mara 已通过"],
      ["action", "发送邮件", 21, 22.2, "发送过于频繁（429）", { failed: true }],
      ["action", "重新发送", 22.2, 23, "重试成功"],
      ["wait", "等待回复", 23, 70, "Jonas 已回复"],
      ["record", "更新商机", 70, 71.5, "已联系客户"],
    ],
  },
  {
    label: "#1283",
    subject: "Vela Freight",
    until: 88,
    stages: [
      ["lookup", "补全资料", 29.5, 30.4, "补全了 4 项信息"],
      ["agent", "起草邮件", 30.4, 31.8, "71 词", { agentPattern: "000101111" }],
      ["approval", "审批", 31.8, 60, "Mara 已通过"],
      ["action", "发送邮件", 60, 60.6, "Gmail"],
      ["wait", "等待回复", 60.6, 88],
    ],
  },
  {
    label: "#1284",
    subject: "Orbit Supply",
    until: 92,
    stages: [
      ["agent", "起草邮件", 46, 47.2, "52 词", { agentPattern: "000101111" }],
      ["approval", "审批", 47.2, 51, "Mara 已通过"],
      ["action", "发送邮件", 51, 51.6, "Gmail"],
      ["wait", "等待回复", 51.6, 75, "暂未收到回复"],
      [
        "agent",
        "起草跟进邮件",
        75,
        76,
        "已精简邮件内容",
        { agentPattern: "010101111" },
      ],
      ["wait", "等待回复", 76, 92],
    ],
  },
];
const nextBatch: Sequence = {
  label: "下一批",
  subject: "12 条销售线索",
  scheduled: true,
  stages: [
    ["lookup", "补全资料", 82, 83],
    ["agent", "起草邮件", 83, 85, undefined, { agentPattern: "111111000" }],
    ["approval", "审批", 85, 90],
  ],
};
const hour = 3600000;
function runsAt(from: number, offset: number, additional: Sequence[]): WorkflowRun[] {
  const at = (h: number) => from + Math.round(h * hour);
  return [...sequences, ...additional, nextBatch]
    .filter((s) => s.scheduled || s.stages[0][2] <= offset)
    .map((s) => {
      const phases = s.stages
        .filter((stage) => s.scheduled || stage[2] <= offset)
        .map(([kind, title, start, end, note, options]): WorkflowPhase => {
          const active = !s.scheduled && offset < end;
          const approval = active && kind === "approval";
          return {
            id: kind + start,
            kind,
            agentPattern: options?.agentPattern,
            title,
            start: at(start),
            end: active ? undefined : at(end),
            status: s.scheduled
              ? "waiting"
              : approval
                ? "needs-you"
                : active
                  ? "running"
                  : options?.failed
                    ? "failed"
                    : "done",
            note: approval ? "等待 Mara 审批" : active ? undefined : note,
          };
        });
      return {
        id: s.label,
        label: s.label,
        subject: s.subject,
        phases,
        scheduled: s.scheduled,
        until: s.until ? at(s.until) : undefined,
      };
    });
}
export function WorkflowRunTimelineDemo({ additional = [] }: { additional?: Sequence[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  const [clock, setClock] = useState({ from: 0, offset: 30 });
  useEffect(() => {
    if (!visible) return;
    const monday = new Date();
    monday.setHours(0, 0, 0, 0);
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    const start = performance.now();
    const timer = setInterval(() => {
      const elapsed = (performance.now() - start) % 30000;
      setClock({
        from: +monday,
        offset: 30 + Math.min(elapsed / 26000, 1) * 50,
      });
    }, 50);
    return () => clearInterval(timer);
  }, [visible]);
  return (
    <div ref={ref} className="kwrt-demo">
      {clock.from !== 0 && (
        <KalosWorkflowRunTimeline
          from={clock.from}
          to={clock.from + 96 * hour}
          now={clock.from + clock.offset * hour}
          runs={runsAt(clock.from, clock.offset, additional)}
          labels={{
            lookup: "补全资料",
            action: "发送邮件",
            wait: "等待回复",
          }}
        />
      )}
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-workflow-run-timeline">
      <WorkflowRunTimelineDemo />
    </div>
  );
}
