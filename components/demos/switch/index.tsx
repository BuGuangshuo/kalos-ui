"use client";

import "../surface.css";
import "../form.css";

import { KalosSwitch } from "@/registry/kalos/kalos-switch";
import { Separator } from "@/components/ui/separator";

export function SwitchDemo() {
  return (
    <div className="demo-form">
      <KalosSwitch label="消息通知" defaultChecked />
      <Separator />
      <KalosSwitch label="每周摘要" />
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-switch">
      <SwitchDemo />
    </div>
  );
}
