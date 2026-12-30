import Link from "next/link";
import { ArrowRight, ArrowUp, Check, ChevronDown, Folder, Hand, Mic, Plus } from "lucide-react";
import { ClickUpMark, GmailMark, SlackMark } from "@/components/templates/dashboard-analytics/brand-icons";
import { GithubIcon } from "@/components/brand";
import { AgentElapsed } from "./agent-elapsed";
import { technologies } from "./technology-icons";
import { groups } from "./groups";
import { visuals } from "@/lib/visuals";

function Measure({ name, width }: { name: string; width: number }) {
  return (
    <span className="kh-measure" data-part={name}>
      <i />
      <i />
      <i />
      <i />
      <b>
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor">
          <rect x="1" y="1" width="8" height="3" rx="0.5" />
          <rect x="1" y="6" width="5" height="3" rx="0.5" />
        </svg>
        {name}
      </b>
      <em>10</em>
      <em>10</em>
      <em>0</em>
      <small>W Fill {width}px</small>
    </span>
  );
}

function DemoPointer() {
  return (
    <svg className="kh-demo-pointer" width="16" height="16" viewBox="0 0 16 16" fill="white">
      <path
        d="M5 9V2a1.25 1.25 0 0 1 2.5 0v4a1.25 1.25 0 0 1 2.5 0v1a1.25 1.25 0 0 1 2.5 0v1a1.25 1.25 0 0 1 2.5 0v2a5 5 0 0 1-5 5H8c-2 0-3-.8-4-2L1 9.5C0 8 1.5 7 2.8 7.8L5 9Z"
        stroke="#222"
        strokeWidth=".85"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Composer({ previous = false }: { previous?: boolean }) {
  return (
    <div className="kh-sample kh-composer">
      <div className="kh-compose-panel">
        <div className="kh-message">
          {previous ? "整理这次更新的组件与使用文档" : "让智能体搭建并发布新版订阅定价页面"}
          {!previous && <Measure name="Message" width={292} />}
        </div>
        <div className="kh-tools">
          <Plus />
          <Hand />
          <span>
            自动 <ChevronDown size={13} />
          </span>
          <Mic />
          <ArrowUp />
          {!previous && <Measure name="Toolbar" width={300} />}
        </div>
      </div>
      <div className="kh-compose-footer">
        <Folder />
        在文件夹中工作
        <span>连接应用</span>
        <GmailMark />
        <SlackMark />
        <ClickUpMark />
        {previous && <Measure name="Footer" width={308} />}
      </div>
      {!previous && <DemoPointer />}
    </div>
  );
}

function Agent({ previous = false }: { previous?: boolean }) {
  return (
    <div className="kh-sample kh-agent">
      <div className="kh-person">
        <i className="kh-model-icon" />
        <div>
          {previous ? "Researcher" : "Coder"}
          <small>{previous ? "Sonnet 5.5" : "GPT-6 Sol"}</small>
        </div>
        <span className="kh-run-status">
          {previous ? <Check size={12} /> : <i />}
          {previous ? "已完成" : "运行中"}
        </span>
        {!previous && <Measure name="Header" width={236} />}
      </div>
      <p>
        <span className="kh-app-icons">
          {!previous && <GithubIcon />}
          <i />
        </span>
        {previous ? "对比五家服务商的价格" : "搭建订阅页面并接入"}
        <br />
        {previous ? "与套餐权益" : "支付结算流程"}
        {!previous && <Measure name="Task" width={232} />}
      </p>
      <div className="kh-cost">
        <strong>{previous ? "$0.18" : "$0.42"}</strong> · {previous ? "55s" : <AgentElapsed />}
        {!previous && <Measure name="Meta" width={236} />}
      </div>
      {!previous && <DemoPointer />}
    </div>
  );
}
export function Hero() {
  return (
    <section className="kh-hero">
      <div className="kh-copy">
        <Link href="#library" className="kh-eyebrow">
          {/* <strong>UI</strong> */}
          {groups.reduce((sum, g) => sum + g.items.length, 0) + visuals.length} 个组件、Block、模版和视觉效果 <ArrowRight size={14} />
        </Link>
        <h1>UI for AI agents</h1>
        <p>为智能体对话、工具调用、任务审批和工作流打造的 React 组件库。</p>
        <div className="kh-ctas">
          <Link className="kh-btn kh-primary" href="/components">
            浏览组件库
          </Link>
          <Link className="kh-btn" href="/docs/getting-started">
            快速开始
          </Link>
        </div>
        {[Composer, Agent].map((Sample, i) => (
          <div key={i} className="kh-wing" data-left={!i} aria-hidden="true">
            <div>
              <Sample previous />
              <Sample />
            </div>
          </div>
        ))}
      </div>
      <div className="kh-stack">
        <div>
          <div>
            {[0, 1].map((i) => (
              <div key={i} aria-hidden={!!i}>
                {technologies.map(({ name, icon, id }) => (
                  <span key={name} data-tech={id}>
                    {icon}
                    {name}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
