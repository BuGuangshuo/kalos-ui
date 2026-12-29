"use client";

import "../surface.css";
import "../form.css";

import { useState } from "react";
import { KalosCheckbox } from "@/registry/kalos/kalos-checkbox";

export function CheckboxDemo() {
  const [mentions, setMentions] = useState(true);
  const [approvals, setApprovals] = useState(false);
  const [weekly, setWeekly] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const checkedCount = [mentions, approvals, weekly].filter(Boolean).length;
  const allChecked = checkedCount === 3;
  const someChecked = checkedCount > 0 && checkedCount < 3;

  function toggleAll() {
    const next = !allChecked;
    setMentions(next);
    setApprovals(next);
    setWeekly(next);
  }

  return (
    <div className="demo-form" style={{ width: 320, maxWidth: "100%" }}>
      <KalosCheckbox
        label="所有通知"
        checked={allChecked}
        indeterminate={someChecked}
        onCheckedChange={toggleAll}
      />
      <div className="flex flex-col gap-2.5 pl-7">
        <KalosCheckbox
          label="提及"
          description="有人在对话或文件中提及你"
          checked={mentions}
          onCheckedChange={setMentions}
        />
        <KalosCheckbox
          label="审批"
          description="智能体在操作前等待你确认"
          checked={approvals}
          onCheckedChange={setApprovals}
        />
        <KalosCheckbox
          label="每周摘要"
          checked={weekly}
          onCheckedChange={setWeekly}
        />
      </div>
      <KalosCheckbox
        label="保留每次运行的副本"
        description="输入和输出保留 30 天，方便回放记录"
        variant="card"
        defaultChecked
      />
      <KalosCheckbox
        label="我已阅读并同意服务条款"
        checked={agreed}
        onCheckedChange={setAgreed}
      />
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-checkbox">
      <CheckboxDemo />
    </div>
  );
}
