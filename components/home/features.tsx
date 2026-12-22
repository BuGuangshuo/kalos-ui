"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { KalosShaderBackground, SHADER_PRESETS } from "@/registry/kalos/blocks/shader-background";
import { AssistantDemo, InstallDemo, TokenDemo } from "./feature-illustrations";
import { McpOrbit } from "./mcp-orbit";

const grain = SHADER_PRESETS.find((preset) => preset.id === "grain-gradient")!;
const questions = [
  ["Kalos UI 是什么？", "Kalos UI 是一套可安装源码的 React 组件库，包括基础控件、智能体界面、页面区块和完整模版。"],
  ["需要哪些依赖？", "组件基于 Base UI 和 Tailwind CSS v4。每个组件的详情页都列出了所需依赖。"],
  ["如何安装单个组件？", "打开组件详情页，在安装面板选择包管理器，复制 add 命令并在现有项目根目录执行。"],
  [
    "可以和 Codex、Claude Code 或 Cursor 一起使用吗？",
    "可以。在文档中配置 MCP 或安装 Kalos UI Skill，助手就能根据需求检索组件并生成安装命令。",
  ],
  ["支持哪些框架？", "支持 Next.js、Vite 和 React Router，三个框架共用同一套 React 源码。"],
  ["如何切换深浅主题？", "在应用根元素上添加 dark 类即可切换到深色。浅色和深色变量可以分别调整。"],
  ["安装后能修改组件吗？", "可以。安装器将源码写入本地目录，你可以直接改动样式、交互与组件接口。"],
];
const icons = [
  "command-menu/notion",
  "permission-request/stripe",
  "collaboration-stream/figma",
  "context-map/hubspot",
  "decision-card/gemini",
  "command-menu/slack",
  "thinking-state/google",
  "thinking-state/airbnb",
  "context-map/sentry",
  "decision-card/claude",
  "permission-request/gmail",
  "context-map/datadog",
  "context-map/posthog",
  "ai-answer/wikipedia",
  "context-map/zendesk",
  "decision-card/openai",
  "decision-card/kimi",
  "thinking-state/booking",
  "decision-card/grok",
  "thinking-state/x",
];

const iconTints: Record<string, string> = {
  "context-map/datadog": "#8b5cc6",
  "context-map/hubspot": "#fa7853",
  "context-map/posthog": "#e69d26",
  "context-map/zendesk": "#21a097",
  "context-map/sentry": "#8f65cf",
  "decision-card/claude": "#db795a",
  "decision-card/grok": "currentColor",
  "decision-card/openai": "currentColor",
  "decision-card/kimi": "currentColor",
  "ai-answer/wikipedia": "currentColor",
};
function ToolIcon({ icon }: { icon: string }) {
  const image = "url(/" + icon + ".svg) center / contain no-repeat";
  const tint = iconTints[icon];
  return <i style={tint ? { mask: image, background: tint } : { background: image }} />;
}

function ThemeDemo() {
  const [night, setNight] = useState(false);
  const [manual, setManual] = useState(false);
  const card = useRef<HTMLElement>(null);
  useEffect(() => {
    if (manual || !card.current) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting) timer = setInterval(() => setNight((value) => !value), 3000);
    });
    observer.observe(card.current);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [manual]);
  return (
    <article ref={card} data-night={night}>
      <Switch
        aria-label="预览深色主题"
        checked={night}
        onCheckedChange={(value) => {
          setManual(true);
          setNight(value);
        }}
      />
      <div className="kh-icons" aria-hidden="true">
        {icons.map((icon, i) => (
          <span key={icon} style={{ gridColumn: i < 6 ? i + 2 : i < 14 ? i - 5 : i - 12 }}>
            <ToolIcon icon={icon} />
          </span>
        ))}
      </div>
      <strong>深色 / 浅色主题</strong>
      <p>独立设置两套主题的背景、文字和边缘颜色</p>
    </article>
  );
}

export function Features() {
  const [faq, setFaq] = useState(0);
  return (
    <>
      <section id="skills" className="kh-section">
        <div className="kh-heading">
          <h2>
            用 AI 搭建界面
            <br />
            源码由你掌握
          </h2>
          <p>把 Kalos UI 接入编程助手，检索组件并安装到本地。按产品需求修改源码和设计变量</p>
        </div>
        <div className="kh-features">
          <article>
            <AssistantDemo />
            <Link href="/docs/skills">
              Kalos UI Skill <ArrowUpRight />
            </Link>
            <p>用自然语言描述需求，Kalos UI Skill 会引导 AI 工具检索组件、查阅文档并安装到项目中。</p>
          </article>
          <article>
            <McpOrbit />
            <Link href="/docs/mcp">
              配置 MCP <ArrowUpRight />
            </Link>
            <p>在编程工具中检索组件和依赖</p>
          </article>
          <article>
            <InstallDemo />
            <Link href="/docs/registry">
              源码安装 <ArrowUpRight />
            </Link>
            <p>保留现有目录安装源码、别名和主题配置</p>
          </article>
          <article>
            <TokenDemo />
            <Link href="/docs/tokens">
              设计变量 <ArrowUpRight />
            </Link>
            <p>纯 React 与 CSS 主题变量实现</p>
          </article>
          <ThemeDemo />
        </div>
      </section>
      <section id="install" className="kh-launch">
        <KalosShaderBackground
          variant={grain.variant}
          {...grain.props}
          className="absolute inset-0 -z-10 pointer-events-none"
          aria-hidden="true"
        />
        <h2>开始搭建</h2>
        <p>创建 Next.js、Vite 或 React Router 应用并安装完整组件库</p>
        <div className="kh-ctas">
          <Link className="kh-btn" data-night="false" href="/docs/getting-started">
            开始使用
          </Link>
        </div>
      </section>
      <section id="faq" className="kh-faq">
        <h2>常见问题</h2>
        {questions.map(([q, a], i) => (
          <div key={q}>
            <button aria-expanded={faq === i} aria-controls={"answer-" + i} onClick={() => setFaq(faq === i ? -1 : i)}>
              {q}
              <ChevronDown size={16} />
            </button>
            <div id={"answer-" + i} aria-hidden={faq !== i}>
              <p>{a}</p>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
