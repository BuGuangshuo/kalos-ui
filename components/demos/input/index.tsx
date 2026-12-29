"use client";

import "../surface.css";
import "../form.css";

import { KalosInput } from "@/registry/kalos/kalos-input";

export function InputDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="demo-form">
      <KalosInput
        label="邮箱地址"
        type="email"
        placeholder="you@example.com"
      />
      {!compact ? (
        <KalosInput label="姓名" placeholder="请输入姓名" />
      ) : null}
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-input">
      <InputDemo />
    </div>
  );
}
