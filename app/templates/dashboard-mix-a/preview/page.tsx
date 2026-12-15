"use client";

import { KalosDashboardMixA } from "@/components/templates/dashboard-mix-a";
import { dashboardCardTemplate, agentAgentRunTemplate } from "@/lib/templates";

export default function DashboardMixAPreview() {
  return <KalosDashboardMixA onNavigate={label => {
    const destination = label === "智能体" ? dashboardCardTemplate : label === "运行记录" ? agentAgentRunTemplate : null;
    if (!destination) return false;
    window.open(destination.previewHref, "_blank", "noopener,noreferrer");
  }} />;
}
