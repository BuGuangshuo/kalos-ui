"use client";
import { useEffect, useRef, useState } from "react";
import { Input } from "@base-ui/react/input";
import { controlStyles } from "@/components/ui/kalos-styles";
import { X, Search, Grid3X3, CalendarClock, BadgeCheck, CalendarDays, SlidersHorizontal } from "lucide-react";
import { Apps, Dots, Heading, Row, Shell, Toggle, useNav } from "../sidebar-shared";
const agents = ["线索评估", "发票登记"];
const hours = [3, 2, 2, 1, 2, 5, 9, 14, 18, 21, 19, 17, 21, 23, 22, 20, 17, 15, 12, 10, 8, 6, 5, 2];
function AgentSearch({ query, change }: { query: string; change: (value: string) => void }) {
  const { collapsed, expand } = useNav();
  const input = useRef<HTMLInputElement>(null);
  const pendingFocus = useRef(false);

  useEffect(() => {
    if (!collapsed && pendingFocus.current) {
      pendingFocus.current = false;
      input.current?.focus();
    }
    function shortcut(event: KeyboardEvent) {
      if (
        event.key !== "/" ||
        event.defaultPrevented ||
        event.isComposing ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        (event.target instanceof HTMLElement &&
          event.target.closest("input,textarea,select,[contenteditable=true]"))
      )
        return;
      event.preventDefault();
      if (collapsed) {
        pendingFocus.current = true;
        expand();
      } else {
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [collapsed, expand]);

  if (collapsed) {
    return (
      <Row
        name="查找智能体"
        icon={Search}
        onClick={() => {
          pendingFocus.current = true;
          expand();
        }}
      />
    );
  }

  return (
    <div className={`ksb-agent-search ${controlStyles.inputGroup}`}>
      <Search aria-hidden="true" />
      <Input
        ref={input}
        className={controlStyles.inputContent}
        aria-label="查找智能体"
        aria-keyshortcuts="/"
        placeholder="查找智能体"
        autoComplete="off"
        value={query}
        onChange={(event) => change(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && !event.nativeEvent.isComposing) {
            if (query) change("");
            else event.currentTarget.blur();
          }
        }}
      />
      {query && (
        <button
          type="button"
          aria-label="清空搜索"
          onClick={() => {
            change("");
            input.current?.focus();
          }}
        >
          <X aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function Chart({ total }: { total: number }) {
  return (
    <div className="ksb-chart">
      <div>
        最近 24 小时
        <span>
          <i />
          正常
        </span>
      </div>
      <div className="ksb-hours">
        {hours.map((h, i) => (
          <i
            title={i + " 时 · " + h + " 次运行" + (i === 9 ? "，1 次重试" : "")}
            key={i}
            style={{ height: (h / 23) * 100 + "%" }}
          />
        ))}
      </div>
      <div>
        {["00", "06", "12", "18", "23"].map((n) => (
          <small key={n}>{n}</small>
        ))}
      </div>
      <div>
        {total} 次运行<small>1 次重试</small>
      </div>
    </div>
  );
}
function Agent({ i, runs, on, change }: { i: number; runs: number; on: boolean; change: () => void }) {
  const { selected, select } = useNav();
  const name = agents[i];
  return (
    <div className="ksb-agent" data-agent={i} data-paused={!on} data-selected={selected.title === name}>
      <button
        aria-label={name}
        aria-current={selected.title === name ? "page" : undefined}
        title={name}
        onClick={() => select(name, "智能体")}
      >
        <span>
          <Dots />
          <span>{name}</span>
        </span>
        <span>
          <Apps names={i ? ["stripe", "notion"] : ["gmail", "hub", "slack"]} />
          <small>{on ? runs + " 次运行" : "已暂停"}</small>
        </span>
      </button>
      <Toggle label={name} value={on} change={change} />
    </div>
  );
}
export function KalosSidebarAgentOps() {
  const [enabled, set] = useState([true, false]);
  const [runs, update] = useState([214, 11]);
  const [onlyActive, filter] = useState(false);
  const [query, setQuery] = useState("");
  const matches = agents.map((name, i) => (!onlyActive || enabled[i]) && name.includes(query.trim()));
  useEffect(() => {
    if (!enabled.some(Boolean)) return;
    const timer = setInterval(() => update((prev) => prev.map((v, i) => v + Number(enabled[i]))), 5600);
    return () => clearInterval(timer);
  }, [enabled]);
  return (
    <Shell
      variant="ops"
      group="智能体"
      section="智能体平台"
      title={agents[0]}
      footer={<Chart total={runs[0] + runs[1]} />}
    >
      <AgentSearch query={query} change={setQuery} />
      <Row name="智能体" icon={Grid3X3} end={8} />
      <Row name="运行记录" icon={CalendarClock} />
      <Row name="审批" icon={BadgeCheck} end={<b>2</b>} />
      <Row name="定时任务" icon={CalendarDays} end={5} />
      <Heading
        icon={SlidersHorizontal}
        label={onlyActive ? "显示全部" : "只看运行中"}
        onClick={() => filter(!onlyActive)}
      >
        {onlyActive ? "运行中" : "置顶智能体"}
      </Heading>
      {agents.map(
        (name, i) =>
          matches[i] && (
            <Agent
              key={name}
              i={i}
              runs={runs[i]}
              on={enabled[i]}
              change={() => set((prev) => prev.map((v, j) => (i === j ? !v : v)))}
            />
          ),
      )}
      {!matches.some(Boolean) && (
        <small role="status">{query.trim() ? "未找到匹配的智能体" : "暂无运行中的智能体"}</small>
      )}
    </Shell>
  );
}
