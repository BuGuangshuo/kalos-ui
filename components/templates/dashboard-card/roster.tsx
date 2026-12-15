"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { LayoutGrid, List, Plus, UsersRound } from "lucide-react";
import { KalosPagination } from "@/registry/kalos/kalos-pagination";
import { Skel } from "../ai-chat-shell/app-shell";
import type { Agent, AgentStatus } from "./data";
import { AgentMark, AppLogo, ModelLogo } from "./visuals";
import "./roster.css";

const filters = { all: "全部", working: "运行中", idle: "空闲", paused: "已暂停" } as const;
type Scope = keyof typeof filters;
type View = "grid" | "list";
const pageSizes = [24, 36, 48, 96];

function moveChoice(event: KeyboardEvent<HTMLDivElement>) {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button")];
  const index = buttons.indexOf(event.target as HTMLButtonElement);
  if (index < 0) return;
  event.preventDefault();
  const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1
    : (index + (event.key === "ArrowLeft" ? -1 : 1) + buttons.length) % buttons.length;
  buttons[next].focus();
  buttons[next].click();
}

function moveAgent(event: KeyboardEvent<HTMLUListElement>) {
  const next = ["j", "ArrowDown", "ArrowRight"].includes(event.key);
  if (!next && !["k", "ArrowUp", "ArrowLeft"].includes(event.key)) return;
  const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button")];
  const index = buttons.indexOf(event.target as HTMLButtonElement);
  if (index < 0) return;
  event.preventDefault();
  buttons[(index + (next ? 1 : -1) + buttons.length) % buttons.length].focus();
}

function AgentApps({ apps }: { apps: string[] }) {
  return <span className="agr-apps">
    {apps.length > 0 && <span className="agr-logos" aria-hidden="true">{apps.slice(0, 3).map(app =>
      <span key={app} className="agr-logo" title={app}><AppLogo name={app} size={12} /></span>)}</span>}
    <span className="agr-app-count">{apps.length ? `已授权 ${apps.length} 个应用` : "未授权应用"}</span>
  </span>;
}

function AgentItem({ agent, view, open, enter, order, onSelect }: { agent: Agent; view: View; open: boolean; enter: boolean; order: number; onSelect: (agent: Agent) => void }) {
  const mark = <AgentMark name={agent.name} color={agent.color} size={16} busy={agent.status === "working"} />;
  const status = <span className="agr-status" data-status={agent.status}>{filters[agent.status]}</span>;
  const apps = <AgentApps apps={agent.apps} />;
  const model = <span className="agr-model"><ModelLogo name={agent.model} size={12} />{agent.model}</span>;
  const cost = `€${Math.round(agent.cost)}`;
  return <li className="agr-entry" data-status={agent.status} data-new={enter || undefined} style={{ animationDelay: enter ? "0ms" : `${Math.min(order, 8) * 35}ms` }}>
    <button type="button" className="agr-agent" onClick={() => onSelect(agent)} aria-current={open || undefined}
      aria-label={`${agent.name}，${agent.role}。 ${agent.status === "working" ? agent.doing ?? "运行中" : agent.lastRun ?? filters[agent.status]}`}>
      {view === "grid" ? <>
        <span className="agr-top">
          <span className="agr-tile">{mark}</span>
          <span className="agr-titles"><b>{agent.name}</b><span>{agent.role}</span></span>{status}
        </span>
        {apps}
        <span className="agr-foot">{model}<span className="agr-stats"><span title={`本周运行 ${agent.runs} 次`}>{agent.runs} 次</span><span title={`本周费用 €${agent.cost.toFixed(2)}`}>{cost}</span></span></span>
      </> : <>
        {mark}<b className="agr-row-name">{agent.name}</b><span className="agr-row-role">{agent.role}</span>
        {apps}<span className="agr-row-status">{status}</span>{model}
        <span className="agr-row-num">{agent.runs}</span><span className="agr-row-num">{cost}</span>
      </>}
    </button>
  </li>;
}

function LoadingCards() {
  return <ul className="agr-collection ac-loading" data-view="grid" role="status" aria-label="正在加载智能体" aria-busy="true">
    {[90, 70, 84, 90, 70, 84].map((nameWidth, index) => <li key={index} className="agr-entry agr-skeleton">
      <span className="agr-top"><Skel width={22} height={22} radius={6} /><span className="agr-skel-titles">
        <Skel width={nameWidth} height={10} /><Skel width={[130, 110, 150][index % 3]} height={8} />
      </span></span>
      <span className="agr-skel-line"><Skel width="76%" height={9} /></span>
      <span className="agr-foot"><Skel width={64} height={16} radius={5} /><Skel width={70} height={8} /></span>
    </li>)}
  </ul>;
}

type RosterProps = {
  agents: Agent[];
  selectedId: string | null;
  loading: boolean;
  onSelect: (agent: Agent) => void;
  onCreate: () => void;
  newId: string | null;
};

export function AgentRoster({ agents, selectedId, loading, onSelect, onCreate, newId }: RosterProps) {
  const [scope, setScope] = useState<Scope>("all");
  const [view, setView] = useState<View>("grid");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pageSizes[0]);
  const scroller = useRef<HTMLDivElement>(null);
  const [lastCreated, setLastCreated] = useState(newId);
  if (lastCreated !== newId) {
    setLastCreated(newId);
    if (newId) {
      setScope("all");
      setPage(1);
    }
  }
  const regionId = useId();
  const counts = agents.reduce<Record<AgentStatus, number>>((totals, agent) => {
    totals[agent.status]++;
    return totals;
  }, { working: 0, idle: 0, paused: 0 });
  const filtered = scope === "all" ? agents : agents.filter(agent => agent.status === scope);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pageCount);
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize);
  const changePage = (next: number) => {
    setPage(next);
    scroller.current?.scrollTo({ top: 0 });
  };

  return <section className="agr" aria-label="智能体">
    <header className="agr-toolbar">
      <div role="tablist" aria-label="智能体" className="agr-filters" onKeyDown={moveChoice}>
        {(Object.keys(filters) as Scope[]).map(key => <button key={key} type="button" role="tab" id={`${regionId}-${key}`} aria-controls={regionId}
          tabIndex={scope === key ? 0 : -1} aria-selected={scope === key} onClick={() => { setScope(key); setPage(1); }}>
          {filters[key]}{!loading && <span>{key === "all" ? agents.length : counts[key]}</span>}
        </button>)}
      </div>
      <div className="agr-tools">
        <div role="radiogroup" aria-label="视图" className="agr-views" onKeyDown={moveChoice}>
          {(["grid", "list"] as const).map(key => {
            const Glyph = key === "grid" ? LayoutGrid : List;
            const label = key === "grid" ? "网格" : "列表";
            return <button type="button" role="radio" key={key} aria-label={label} data-tip={label}
              aria-checked={view === key} tabIndex={view === key ? 0 : -1} onClick={() => setView(key)}>
              <Glyph size={15} strokeWidth={1.8} aria-hidden="true" />
            </button>;
          })}
        </div>
        <button className="agr-new" type="button" aria-label="新建智能体" onClick={onCreate}><Plus size={14} /><span>新建智能体</span></button>
      </div>
    </header>
    <div role="tabpanel" id={regionId} aria-labelledby={`${regionId}-${scope}`} className="agr-scroll" ref={scroller}>
      {loading ? <LoadingCards /> : visible.length ? (
        <ul key={`${view}-${current}-${pageSize}`} className="agr-collection" data-view={view} onKeyDown={moveAgent}>
          {visible.map((agent, order) => <AgentItem key={agent.id} agent={agent} view={view} open={selectedId === agent.id} enter={newId === agent.id} order={order} onSelect={onSelect} />)}
        </ul>
      ) : <div className="agr-empty">
        <span className="agr-empty-icon"><UsersRound size={22} strokeWidth={1.9} /></span>
        <b>{agents.length ? `暂无${filters[scope]}的智能体` : "暂无智能体"}</b>
        <button type="button" onClick={onCreate}><Plus size={14} />新建智能体</button>
      </div>}
    </div>
    {!loading && filtered.length > 0 && <footer className="agr-pager">
      <KalosPagination aria-label="智能体分页" page={current} onPageChange={changePage} total={filtered.length}
        pageSize={pageSize} pageSizes={pageSizes} onPageSizeChange={setPageSize} />
    </footer>}
    {!loading && <span className="ac-sr" role="status">运行中 {counts.working} 个，空闲 {counts.idle} 个，已暂停 {counts.paused} 个</span>}
  </section>;
}
