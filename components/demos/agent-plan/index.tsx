"use client";

import "../surface.css";
import { useEffect, useRef, useState } from "react";
import { KalosAgentPlan, type PlanStep } from "@/registry/kalos/kalos-agent-plan";

const proposal: PlanStep[] = [
  {
    id: "revenue",
    title: "汇总第三季度营收和 ARR",
    detail: "月度营收、年度经常性收入和净留存率",
    tool: "stripe.query",
  },
  { id: "launches", title: "汇总产品发布情况", detail: "已上线的功能和使用率", tool: "linear.search" },
  { id: "slides", title: "制作关键指标幻灯片", detail: "按董事会模版生成六张图表", tool: "slides.create" },
  { id: "memo", title: "起草董事会备忘录", detail: "用一页概括成果、风险和待决事项", tool: "docs.write" },
  { id: "mail", title: "将草稿发给林舟审核", tool: "gmail.draft" },
];
const delays: Record<string, number> = { revenue: 1300, launches: 1100, slides: 1400, memo: 1300, mail: 900 };

function start(steps: PlanStep[], index = 0): PlanStep[] {
  return steps.map((step, i) =>
    i < index
      ? step
      : {
          ...step,
          status: i === index ? "active" : "pending",
          error: undefined,
          duration: undefined,
        },
  );
}

export function AgentPlanDemo() {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [auto, setAuto] = useState(true);
  const [steps, setSteps] = useState(proposal);
  const [retried, setRetried] = useState(false);
  const active = steps.findIndex((step) => step.status === "active");
  const failed = steps.findIndex((step) => step.status === "failed");
  const status =
    active >= 0 || failed >= 0
      ? "running"
      : steps.length && steps.every((step) => step.status === "done")
        ? "done"
        : "draft";

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(host.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (auto && !visible) return;
    if (active >= 0) {
      const item = steps[active];
      const fail = item.id === "slides" && !retried;
      const ms = fail ? 1050 : (delays[item.id] ?? 1100);
      const timer = window.setTimeout(() => {
        const next = [...steps];
        next[active] = fail
          ? { ...item, status: "failed", error: "Slides API 请求超时（30 秒）" }
          : { ...item, status: "done", duration: ms / 1000 };
        if (!fail && next[active + 1]) next[active + 1] = { ...next[active + 1], status: "active" };
        setSteps(next);
      }, ms);
      return () => clearTimeout(timer);
    }
    if (!auto) return;
    const timer = window.setTimeout(
      () => {
        if (failed >= 0) {
          setRetried(true);
          setSteps(start(steps, failed));
        } else if (status === "done") {
          setRetried(false);
          setSteps(proposal);
        } else if (steps === proposal) {
          setSteps([steps[0], steps[1], steps[3], steps[2], steps[4]]);
        } else setSteps(start(steps));
      },
      status === "done" ? 3800 : failed >= 0 ? 1900 : 1500,
    );
    return () => clearTimeout(timer);
  }, [active, auto, failed, retried, status, steps, visible]);

  return (
    <div
      ref={host}
      className="w-full min-w-0"
      onPointerDownCapture={() => setAuto(false)}
      onFocusCapture={() => setAuto(false)}
    >
      <KalosAgentPlan
        title="准备第三季度董事会汇报"
        estimate="约 2 分钟"
        status={status}
        steps={steps}
        onChange={setSteps}
        onCancel={() => {
          setRetried(false);
          setSteps(proposal);
        }}
        onRun={(order) => {
          setRetried(false);
          setSteps(start(order));
        }}
        onRetry={(id) => {
          setRetried(true);
          setSteps(
            start(
              steps,
              steps.findIndex((step) => step.id === id),
            ),
          );
        }}
      />
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-agent-plan">
      <AgentPlanDemo />
    </div>
  );
}
