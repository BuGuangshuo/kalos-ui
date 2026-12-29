export const aiTools = [
  { id: "claude", name: "Claude", url: "https://claude.ai/new", parameter: "q" },
  { id: "codex", name: "Codex", url: "https://chatgpt.com/", parameter: "q" },
  { id: "cursor", name: "Cursor", url: "https://cursor.com/link/prompt", parameter: "text" },
  { id: "v0", name: "v0", url: "https://v0.app/chat", parameter: "q" },
] as const;

export type AITool = (typeof aiTools)[number]["id"];

export function aiToolUrl(tool: AITool, prompt: string) {
  const target = aiTools.find(item => item.id === tool)!;
  return `${target.url}?${target.parameter}=${encodeURIComponent(prompt)}`;
}

export function demoEntry(registryName: string) {
  return `components/demos/${registryName.replace(/^kalos-/, "")}/index.tsx`;
}

export function demoUsage(registryName: string) {
  const modulePath = demoEntry(registryName).replace("/index.tsx", "");
  return `import Demo from "@/${modulePath}";

export default function Page() {
  return <Demo />;
}`;
}

export function demoInstructions(registryName: string) {
  return [
    `将 ${demoEntry(registryName)} 的默认导出接入页面。`,
    "沿用项目别名和主题，保留示例数据、样式、交互及本地修改。",
    "如 Demo 提供 withToaster 且应用已有同类 Toaster，请将此选项设为 false。",
    "需要定制时参考组件文档的「使用」和 API。",
  ].join("\n");
}

export function componentPrompt({ name, description, installation, example, demo, docsUrl, registryUrl }: {
  name: string;
  description?: string;
  installation: string;
  docsUrl: string;
  registryUrl: string;
} & ({ demo: string; example?: never } | { example: string; demo?: never })) {
  return [
    `将 Kalos UI 的「${name}」组件添加到我的 React 项目。`,
    "",
    ...(description ? [`组件作用：${description}`, ""] : []),
    "1. 检查 package.json 和 components.json，沿用项目的框架、包管理器、目录、路径别名与主题。Kalos UI 使用 Base UI，支持 Next.js、Vite 和 React Router。",
    "",
    demo ? `2. 在项目根目录安装完整 Demo 和依赖。可执行以下命令，或通过 MCP 安装 @kalos-ui/${demo}。` : "2. 在项目根目录安装组件源码及依赖：",
    "```bash", installation, "```",
    "",
    demo ? `3. ${demoInstructions(demo)}` : "3. 参考下面的 TSX 示例，将内容和操作接入现有页面。调整导入别名以匹配项目配置：",
    "```tsx", demo !== undefined ? demoUsage(demo) : example.trim(), "```",
    "",
    "4. 保留 Kalos UI 的样式、设计变量、浅深主题和动效，保留字段标签、键盘操作、焦点管理与禁用状态。按实际需求连接现有业务逻辑。",
    "",
    `组件文档：${docsUrl}`,
    `组件源码与安装依赖：${registryUrl}`,
  ].join("\n");
}
