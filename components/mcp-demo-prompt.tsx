"use client";

import { useSearchParams } from "next/navigation";
import { CodeBlock } from "@/components/code-block";
import { demoInstructions, demoUsage } from "@/lib/component-prompt";

export function McpDemoPrompt({ names }: { names: string[] }) {
  const requested = useSearchParams().get("demo");
  const name = requested && names.includes(requested) ? requested : "kalos-dialog";
  const prompt = [
    `通过 shadcn MCP 检查项目的 Base UI 配置。\n安装 @kalos-ui/${name} 的全部文件与依赖。`,
    demoInstructions(name),
    demoUsage(name),
  ].join("\n\n");
  return <CodeBlock language="text" filename="给 AI 的提示词" code={prompt} />;
}
