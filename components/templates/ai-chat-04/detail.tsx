"use client";

import { Fragment, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ChevronRight, Blocks, ChevronDown, MessageSquare, PanelRight, Pause, Play } from "lucide-react";
import { Skel } from "../ai-chat-shell/app-shell";
import type { Agent } from "./data";
import { AgentMark, AppLogo, ModelLogo } from "./visuals";
import "./detail.css";

type DetailProps = {
  agent: Agent | null;
  loading?: boolean;
  onPause: (agent: Agent) => void;
  onMessage: (agent: Agent) => void;
  onNavigate: (label: string) => void;
  onClose?: () => void;
};

function ActivityChart({ agent }: { agent: Agent }) {
  const peak = Math.max(2, ...agent.daily);
  const step = 10 ** Math.floor(Math.log10(peak));
  const max = Math.ceil(peak / (step * 2)) * step * 2;
  return <div className="ag-chart" role="img" aria-label={`近两周每日运行次数：${agent.daily.join("、")}`}>
    <div className="ag-chart-axis"><span>{max}</span><span>{max / 2}</span><span>0</span></div>
    <div className="ag-chart-bars">{agent.daily.map((value, index) => <i key={index} title={`${value} 次运行`} style={{
      height: `${100 * value / max}%`, animationDelay: `${index * 24}ms`
    }} />)}</div>
    <div className="ag-chart-dates"><span>两周前</span><span>今天</span></div>
  </div>;
}

function DetailBody({ agent, onPause, onMessage, onNavigate }: Omit<DetailProps, "agent" | "loading" | "onClose"> & { agent: Agent }) {
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const paragraph = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const node = paragraph.current;
    if (!node) return;
    function measure() {
      if (node) setOverflowing(node.scrollHeight > parseFloat(getComputedStyle(node).lineHeight) * 4 + 1);
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [agent.instructions]);
  const paused = agent.status === "paused";
  const status = agent.status === "working" ? agent.doing || "运行中" : paused ? "已暂停" : "空闲";
  const initials = agent.owner.split(/\s+/).map(part => part[0]).slice(0, 2).join("");
  return <div className="ag-detail-body" style={{ "--ag-mark": agent.color } as CSSProperties}>
    <div className="ag-person">
      <span className="ag-person-mark"><AgentMark name={agent.name} color={agent.color} busy={agent.status === "working"} size={16} /></span>
      <div className="ag-person-name"><strong>{agent.name}</strong><small>{agent.role}</small></div>
      <div className="ag-actions">
        <button className="ag-message" onClick={() => onMessage(agent)}><MessageSquare size={14} />发消息</button>
        <button className="ag-pause" title={paused ? "恢复运行" : "暂停"} aria-label={paused ? "恢复运行" : "暂停"} onClick={() => onPause(agent)}>{paused ? <Play size={14}/> : <Pause size={14}/>}</button>
      </div>
    </div>
    <dl className="ag-properties">
      <dt>状态</dt><dd><i className="ag-status-indicator" data-status={agent.status}/>{status}</dd>
      {agent.status !== "working" && agent.lastRun && <><dt>上次运行</dt><dd>{agent.lastRun}</dd></>}
      <dt>模型</dt><dd><ModelLogo name={agent.model} size={14}/>{agent.model}</dd>
      <dt>负责人</dt><dd><span className="ag-owner">{initials}</span>{agent.owner}</dd>
    </dl>
    <section><h3>运行记录<span>本周 {agent.runs} 次 · €{agent.cost.toFixed(2)}</span></h3><ActivityChart agent={agent}/></section>
    {agent.instructions && <section><h3>工作指令</h3><div className="ag-instructions"><p ref={paragraph} data-expanded={expanded}>{agent.instructions}</p>
      {overflowing && <button aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? "收起" : "展开全文"}<ChevronDown size={12} style={{rotate: expanded ? "180deg" : undefined}}/></button>}
    </div></section>}
    <section><h3>Skills<button onClick={() => onNavigate("Skills")}>Skills<ChevronRight size={12}/></button></h3>
      <div className="ag-tags">{agent.skills.length ? agent.skills.map(skill => <span key={skill}><Blocks size={14}/>{skill}</span>) : <small>暂无技能</small>}</div>
      <h3>可用应用<button onClick={() => onNavigate("权限")}>权限<ChevronRight size={12}/></button></h3>
      <div className="ag-tags">{agent.apps.length ? agent.apps.map(app => <span key={app}><i><AppLogo name={app} size={12}/></i>{app}</span>) : <small>暂无应用</small>}</div>
    </section>
    <section><h3>最近任务</h3><ul className="ag-recent">{agent.recent.length ? agent.recent.map((task, index) => <li key={index}><i data-state={task.state}/><span>{task.title}</span><small>{task.at}</small></li>) : <li>暂无任务记录</li>}</ul></section>
  </div>;
}

function LoadingDetail() {
  return <div className="ag-detail-body ag-detail-placeholder" aria-busy="true" aria-label="正在加载智能体详情">
    <div className="ag-person"><Skel width={22} height={22}/><div className="ag-person-name"><Skel width={80} height={10}/><Skel width={120} height={8}/></div><div className="ag-actions"><Skel width={88} height={28}/><Skel width={28} height={28}/></div></div>
    <div className="ag-properties">{[120,72,96].map(width => <Fragment key={width}><Skel width={52} height={9}/><Skel width={width} height={9}/></Fragment>)}</div>
    <section><Skel width={60} height={8}/><Skel height={72}/></section>
    <section><Skel width={80} height={8}/><div className="ag-instructions">{["92%","84%","60%"].map(width => <Skel key={width} width={width} height={9}/>)}</div></section>
  </div>;
}

export function AgentDetail({ agent, loading, ...actions }: DetailProps) {
  if (loading) return <div className="ag-detail"><LoadingDetail/></div>;
  if (!agent) return <div className="ag-detail-empty"><span><PanelRight size={20}/></span><strong>尚未选择智能体</strong><p>选择智能体以查看职责、应用权限和最近任务。</p></div>;
  return <div className="ag-detail"><DetailBody key={agent.id} agent={agent} {...actions}/></div>;
}
