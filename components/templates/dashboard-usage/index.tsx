"use client";

import { styleHref, styleText } from "@/components/ui/kalos-template-reveal-styles";
import { ChartSpline } from "lucide-react";
import { useState } from "react";
import { Forecast, Pixel, UsageHeading, usageChats, usageFolders, usageActions, usageWorkspace } from "@/components/ui/kalos-usage-screen";
import { AppShell, ChatFrame, Skel, type NavItem } from "../ai-chat-shell/app-shell";
import { WorkflowRunTimelineDemo } from "@/components/demos/workflow-run-timeline";
import { KalosTemplateReveal } from "@/registry/kalos/kalos-template-reveal";
import { useTemplateMode } from "../template-mode-context";
import { additionalRuns, agents, total } from "./data";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "../ai-chat-shell/tokens.css";
import "../ai-chat-shell/shell.css";
import "../ai-chat-shell/menu.css";
import "../ai-chat-shell/command.css";
import "../ai-chat-shell/side-cards.css";
import "./screen.css";

type DashboardUsageProps = {
  mode?: "data" | "loading" | "empty";
  className?: string;
  defaultCollapsed?: boolean;
  showcase?: boolean;
};

const navigation: NavItem[] = usageActions.map(({ label, Glyph }, index) => ({
  label,
  icon: (["chatAdd", "folder", "analytics"] as const)[index],
  glyph: <Glyph size={16} strokeWidth={1.75} aria-hidden />,
}));

function AgentUsage() {
  return (
    <section className="ktv-card usage-agents" data-reveal="rise" aria-label="智能体排名" tabIndex={-1}>
      <h2>智能体排名 <small>本周</small></h2>
      <table>
        <thead><tr><th>智能体</th><th>模型用量</th><th>占比</th></tr></thead>
        <tbody>
          {agents.map(({ name, usage, hue, pattern }) => (
            <tr key={name}>
              <td><span><Pixel pattern={pattern} color={`hsl(${hue} 80% 60%)`} />{name}</span></td>
              <td>{usage >= 1000 ? (usage / 1000).toFixed(2) + "M" : usage + "K"}</td>
              <td><span><i><i style={{ width: 100 * usage / agents[0].usage + "%" }} /></i>{(100 * usage / total).toFixed(1)}%</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function UsageSkeleton() {
  return (
    <div className="usage-grid" role="status" aria-label="正在加载模型用量" aria-busy="true">
      <div className="usage-row" aria-hidden="true">
        <div className="ktv-card usage-placeholder usage-forecast">
          <div className="ktv-row"><Skel width="38%" /><Skel width={96} height={22} /></div>
          <div className="usage-trend">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <polyline points="1,91 9,89 20,88 31,86 38,82 43,79 49,70 53,65 60,42 69,38 78,30 85,29 91,23 99,22"
                fill="none" stroke="var(--ac-skel-fill)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
            {Array.from({ length: 8 }, (_, i) => <Skel key={i} width={22} height={7} />)}
          </div>
          <div className="ktv-stats">
            {[44, 54, 76, 56].map(width => <div key={width}><Skel width={width} height={8} /><Skel width="60%" height={14} /></div>)}
          </div>
        </div>
        <div className="ktv-card usage-placeholder">
          <Skel width={90} height={12} />
          <div className="usage-rank-row"><Skel width="54%" /><Skel width="60%" /><Skel width="70%" /></div>
          {agents.map(({ name }, i) => (
            <div className="usage-rank-row" key={name}>
              <Skel width="82%" /><Skel width="70%" /><Skel width={100 - i * 8 + "%"} height={6} />
            </div>
          ))}
        </div>
      </div>
      <div className="usage-row" aria-hidden="true">
        <div className="ktv-card usage-placeholder usage-runs">
          <div className="ktv-row">{[0, 1, 2, 3].map(i => <Skel key={i} width="12%" />)}</div>
          {[2, 14, 29, 46, 55, 62, 68, 5, 18, 40].map((left, i) => (
            <div key={left} style={{ marginLeft: left + "%" }}>
              <Skel width="24%" height={9} />
              <Skel width={40 + (i * 13) % 58 + "%"} height={16} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Dashboard({ state, defaultCollapsed }: { state: string; defaultCollapsed?: boolean }) {
  const [active, setActive] = useState<string>();
  return (
    <AppShell
      defaultCollapsed={defaultCollapsed}
      workspace={usageWorkspace}
      nav={navigation}
      sideCards={false}
      projects={usageFolders}
      chats={usageChats}
      folderLabel="文件夹"
      active={active}
      onNavigate={setActive}
    >
      <div className="kalos-template-reveal usage-page">
        <UsageHeading />
        {state === "empty" ? (
          <div className="ktv-card usage-empty" role="status">
            <span><ChartSpline size={20} aria-hidden /></span>
            <h2>今年暂无模型用量记录</h2>
            <p>智能体首次调用模型后，这里会显示 Token 用量和运行记录。</p>
          </div>
        ) : state === "loading" ? (
          <UsageSkeleton />
        ) : (
          <div className="usage-grid">
            <div className="usage-row">
              <section className="ktv-scene usage-forecast" aria-label="模型用量预测" tabIndex={-1}>
                <Forecast responsive />
              </section>
              <AgentUsage />
            </div>
            <div className="usage-row">
              <section className="usage-timeline" data-reveal="rise" aria-label="工作流运行时间线" tabIndex={-1}>
                <WorkflowRunTimelineDemo additional={additionalRuns} />
              </section>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

export function KalosDashboardUsage({ mode, defaultCollapsed, className = "", showcase = false }: DashboardUsageProps) {
  const preview = useTemplateMode();
  const dashboard = <Dashboard defaultCollapsed={defaultCollapsed} state={mode ?? preview.mode} key={preview.replay} />;
  return (
    <ChatFrame className={`kalos-dashboard-usage ${className}`}>
      {showcase ? (
        <KalosTemplateReveal zoom={1} replayKey={preview.replay} className="usage-reveal usage-showcase">{dashboard}</KalosTemplateReveal>
      ) : (
        <><style href={styleHref} precedence="kalos">{styleText}</style>{dashboard}</>
      )}
    </ChatFrame>
  );
}
