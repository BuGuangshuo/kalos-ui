"use client";

// Layout and demo data reference https://www.affectui.com/screens/analytics/full.
import { useState, useSyncExternalStore } from "react";
import { useTemplateMode } from "../template-mode-context";
import { ChartNoAxesColumn, Link2 } from "lucide-react";
import { DashboardAnalyticsShell, type ThemePreference } from "./shell";
import { useThemeReveal } from "@/components/use-theme-reveal";
import { DashboardChart, DashboardStats, type DashboardRange } from "./metrics";
import { RevenueBreakdown } from "./details";
import { SalesAnalysis, TopProducts } from "./sales-analysis";
import "../dashboard-chart-colors.css";
import "../dashboard-chart-ui.css";
import "./dashboard.css";

function EmptyRevenue({ onConnect }: { onConnect: () => void }) {
  return (
    <div className="d01-content d01-empty-content">
      <div className="d01-empty">
        <span className="d01-empty-icon"><ChartNoAxesColumn size={18} /></span>
        <h2>暂无收入</h2>
        <p>收到首笔订单后，就能在这里查看收入、渠道和商品排行。</p>
        <button type="button" onClick={onConnect}><Link2 size={13} />连接店铺</button>
      </div>
    </div>
  );
}

function hostPreference(): ThemePreference {
  const classes = document.documentElement.classList;
  if (classes.contains("dark")) return "dark";
  if (classes.contains("light")) return "light";
  return "system";
}

function subscribeHost(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const systemQuery = "(prefers-color-scheme: dark)";

function subscribeSystem(onChange: () => void) {
  const media = window.matchMedia(systemQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function KalosDashboardAnalytics() {
  const range: DashboardRange = 7;
  const { mode } = useTemplateMode();
  const hostTheme = useSyncExternalStore(subscribeHost, hostPreference, () => null);
  const host = hostTheme ?? "system";
  const systemDark = useSyncExternalStore(subscribeSystem, () => window.matchMedia(systemQuery).matches, () => false);
  const [selection, setSelection] = useState({ host, preference: host });
  if (selection.host !== host) setSelection({ host, preference: host });
  const preference = selection.host === host ? selection.preference : host;
  const theme = preference === "system" ? (systemDark ? "dark" : "light") : preference;
  const revealTheme = useThemeReveal();
  const loading = mode === "loading";

  function changeTheme(next: ThemePreference, origin: Element) {
    const nextDark = next === "system" ? systemDark : next === "dark";
    const apply = () => setSelection({ host, preference: next });
    if (nextDark === (theme === "dark")) apply();
    else void revealTheme(origin, apply);
  }

  return (
    <div className="d01-app" lang="zh-CN">
      <DashboardAnalyticsShell
        preference={preference}
        inheritTheme={hostTheme === null}
        theme={theme}
        onThemeChange={changeTheme}
      >
        {(notify) => mode === "empty" ? <EmptyRevenue onConnect={() => notify("店铺已连接")} /> : (
          <div className="d01-content">
            <DashboardStats range={range} loading={loading} />
            <div className="d01-main-grid">
              <DashboardChart range={range} loading={loading} kind="revenue" />
              <RevenueBreakdown range={range} loading={loading} />
            </div>
            <div className="d01-secondary-grid">
              <TopProducts range={range} loading={loading} />
              <DashboardChart range={range} loading={loading} kind="sessions" />
              <DashboardChart range={range} loading={loading} kind="order" />
              <SalesAnalysis range={range} loading={loading} />
            </div>
          </div>
        )}
      </DashboardAnalyticsShell>
    </div>
  );
}
