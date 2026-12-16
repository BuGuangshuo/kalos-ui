"use client";

import { KalosPortalClass } from "@/components/ui/kalos-portal-class";
import { useId, useRef, useState } from "react";
import { AppShell, ChatFrame, useFrame, SETUP, type NavItem } from "../ai-chat-shell/app-shell";
import { ShellMenu } from "../ai-chat-shell/menu";
import { Icon } from "../ai-chat-shell/icons";
import { useTemplateMode } from "../template-mode-context";
import { Brand } from "./brand";
import { views } from "./data";
import { RecordDialog } from "./create";
import { EditableTable, type TableActions } from "./table";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "../ai-chat-shell/tokens.css";
import "../ai-chat-shell/shell.css";
import "../ai-chat-shell/menu.css";
import "../ai-chat-shell/command.css";
import "../ai-chat-shell/side-cards.css";
import "../ai-chat-shell/workspace.css";
import "./colors.css";
import "./screen.css";

const navigation = (count: number): NavItem[] => [
  { label: "首页", icon: "home" },
  { label: "公司", icon: "building", count },
  { label: "联系人", icon: "users" },
  { label: "交易", icon: "dollar" },
  { label: "报表", icon: "chartColumn" },
];
const pipelines = {
  label: "销售管道",
  items: [
    { label: "新业务", icon: "target" },
    { label: "续约", icon: "renew" },
    { label: "合作伙伴", icon: "users" },
  ] satisfies NavItem[],
};
const setup = [
  SETUP[0],
  {
    id: "customers",
    title: "管理客户",
    tasks: [
      { id: "company", label: "查看公司资料" },
      { id: "contact", label: "编辑联系人" },
      { id: "deal", label: "更新交易阶段" },
    ],
  },
  SETUP[2],
];
const roles = ["销售主管", "客户经理", "合作伙伴经理"];
type Mode = "loading" | "empty" | "data";

function Screen({ mode }: { mode: Mode }) {
  const id = useId();
  const { notify, theme } = useFrame();
  const [companyCount, setCompanyCount] = useState(mode === "data" ? views[0].rows.length : 0);
  const table = useRef<TableActions>(null);
  const [active, setActive] = useState(0);
  const [role, setRole] = useState(roles[0]);
  const navigate = (label: string) => {
    const target = views.findIndex((v) => v.entity === label || v.label === label);
    if (target >= 0) setActive(target);
    else if (label === "首页") setActive(0);
    else notify(label + "即将推出");
  };
  return (
    <KalosPortalClass.Provider value={"crm-controls " + theme}>
      <AppShell
        workspace="Fieldwork"
        setup={setup}
        nav={navigation(companyCount)}
        navGroup={pipelines}
        active={["公司", "交易", "联系人", "续约"][active]}
        onNavigate={navigate}
      >
        <header className="crm-head">
          <div className="crm-crumb">
            <Icon name="folder" size={15} />
            销售<span>/</span>
            <ShellMenu
              title="视图"
              trigger={
                <button type="button">
                  {role}
                  <Icon name="chevronDown" size={13} />
                </button>
              }
              items={roles.map((label, i) => ({
                label,
                icon: (["analytics", "card", "users"] as const)[i],
                checked: label === role,
                onSelect: () => setRole(label),
              }))}
            />
          </div>
          <div className="crm-toolbar">
            <div className="crm-views" role="tablist" aria-label="客户视图">
              {views.map((v, i) => (
                <button
                  type="button"
                  role="tab"
                  id={id + "tab" + i}
                  key={v.label}
                  aria-controls={id + i}
                  aria-selected={active === i}
                  tabIndex={active === i ? 0 : -1}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => {
                    const next = (
                      {
                        ArrowRight: (i + 1) % views.length,
                        ArrowLeft: (i + views.length - 1) % views.length,
                        Home: 0,
                        End: views.length - 1,
                      } as Record<string, number>
                    )[e.key];
                    if (next === undefined) return;
                    e.preventDefault();
                    setActive(next);
                    document.getElementById(id + "tab" + next)?.focus();
                  }}
                >
                  <Brand name={v.brand} tab />
                  {v.label}
                </button>
              ))}
            </div>
            <RecordDialog
              view={views[active]}
              disabled={mode === "loading"}
              onUndo={(redo) => table.current?.undo(redo)}
              onSave={(cells) => table.current?.create(cells)}
            />
          </div>
        </header>
        {views.map((view, i) => (
          <section
            key={i}
            role="tabpanel"
            id={id + i}
            aria-labelledby={id + "tab" + i}
            className="crm-card"
            hidden={active !== i}
          >
            <EditableTable
              ref={active === i ? table : null}
              onCountChange={i === 0 ? setCompanyCount : undefined}
              key={mode}
              view={view}
              mode={mode}
            />
          </section>
        ))}
      </AppShell>
    </KalosPortalClass.Provider>
  );
}
export function KalosDashboardTable({ mode }: { mode?: Mode } = {}) {
  const preview = useTemplateMode();
  return (
    <ChatFrame className="crm-screen">
      <Screen mode={mode ?? (preview.mode === "empty" || preview.mode === "loading" ? preview.mode : "data")} />
    </ChatFrame>
  );
}
