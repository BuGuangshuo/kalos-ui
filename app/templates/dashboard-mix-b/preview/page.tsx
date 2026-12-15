"use client";

import { KalosDashboardMixB } from "@/components/templates/dashboard-mix-b";
import { aiChatStartTemplate, dashboardAnalyticsTemplate, dashboardMixATemplate } from "@/lib/templates";

export default function DashboardMixBPreview() {
  return <KalosDashboardMixB onNavigate={label => {
    const destination = label === "对话" ? aiChatStartTemplate : label === "数据分析" ? dashboardMixATemplate : label === "首页" ? dashboardAnalyticsTemplate : null;
    if (!destination) return false;
    window.open(destination.previewHref, "_blank", "noopener,noreferrer");
  }} />;
}
