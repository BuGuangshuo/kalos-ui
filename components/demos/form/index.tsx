"use client";

import "../surface.css";
import { KalosForm } from "@/registry/kalos/kalos-form";
import type { KalosFormField } from "@/components/ui/kalos-form-state";

const formFields: KalosFormField[] = [
  { name: "email", label: "邮箱地址", type: "email", required: true, placeholder: "you@example.com", autoComplete: "email" },
  { name: "password", label: "密码", type: "password", required: true, placeholder: "请输入密码", minLength: 8, hint: "至少 8 位", autoComplete: "new-password" },
  { name: "role", label: "成员角色", type: "select", required: true, items: [{ value: "editor", label: "编辑者" }, { value: "viewer", label: "查看者" }, { value: "admin", label: "管理员" }] },
  { name: "notifications", label: "消息通知", type: "switch" },
  { name: "terms", label: "同意服务条款", type: "checkbox", required: true },
];

export function FormDemo() {
  return <KalosForm title="成员设置" fields={formFields} defaultValues={{ notifications: true }} aria-label="成员设置" />;
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-form">
      <FormDemo />
    </div>
  );
}
