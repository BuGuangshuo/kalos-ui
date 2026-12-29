"use client";

import "../surface.css";
import "../form.css";

import { KalosAccordion } from "@/registry/kalos/kalos-accordion";

export function AccordionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="demo-form">
      <KalosAccordion
        items={[
          {
            question: "可以自定义这些组件吗？",
            answer:
              "可以。完整源码安装到你的代码目录，颜色、间距、圆角与行为都由你掌控。",
          },
          {
            question: "如何安装组件？",
            answer: "运行安装命令，按需添加 Base UI 组件。",
          },
          ...(!compact
            ? [
                {
                  question: "可以用于商业用途吗？",
                  answer:
                    "可以。组件以 MIT 许可证开源，支持个人与商业用途。",
                },
              ]
            : []),
        ]}
      />
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-accordion">
      <AccordionDemo />
    </div>
  );
}
