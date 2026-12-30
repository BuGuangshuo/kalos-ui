"use client";

import { useState, useRef, useSyncExternalStore, type DragEvent } from "react";
import { Bug, Boxes, Layers, Star, Plus, Columns3 } from "lucide-react";
import { AppShell, ChatFrame, Skel, useFrame, SETUP, type NavItem } from "../ai-chat-shell/app-shell";
import { Icon } from "../ai-chat-shell/icons";
import { ShellMenu } from "../ai-chat-shell/menu";
import { useTemplateMode } from "../template-mode-context";
import { initialTasks, columns, changePriority, type Task } from "./data";
import { Priority, Status, Counts } from "./fields";
import { CreateTask, Detail } from "./editor";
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

const nav: NavItem[] = [
  { label: "收件箱", icon: "inbox", count: 3 },
  { label: "动态", icon: "bell", count: 2 },
  { label: "我的任务", icon: "user" },
  { label: "看板", icon: "grid", glyph: <Layers size={16} /> },
  { label: "项目", icon: "folder", glyph: <Boxes size={16} /> },
];
const problems = {
  label: "问题",
  items: [
    { label: "重置密码邮件发送失败", icon: "mail" },
    { label: "部分用户付款失败", icon: "card" },
    { label: "仪表盘加载缓慢", icon: "alert", glyph: <Bug size={16} /> },
  ] satisfies NavItem[],
};
const setup = [
  SETUP[0],
  {
    id: "tasks",
    title: "管理任务",
    tasks: [
      { id: "create", label: "新建任务" },
      { id: "move", label: "拖动卡片调整优先级" },
      { id: "assign", label: "分配负责人" },
    ],
  },
  SETUP[2],
];
const sorts = ["手动排序", "标题", "评论最多"];
type Mode = "data" | "loading" | "empty";
type Target = { column: number; before?: number };
function Board({ mode, list, setList }: { mode: Mode; list: boolean; setList: (list: boolean) => void }) {
  const loading = mode === "loading";
  const [tasks, setTasks] = useState(mode === "data" ? initialTasks : []);
  const [tab, setTab] = useState(0),
    [sort, setSort] = useState(0);
  const [hidden, setHidden] = useState<number[]>([]);
  const [page, setPage] = useState("看板");
  const [star, setStar] = useState(false);
  const linkedId = useSyncExternalStore(subscribeTask, locationHash, () => null);
  const [selection, select] = useState<number | null | undefined>();
  const selected = selection === undefined ? linkedId : selection;
  const returnTo = useRef<number | null>(null);
  const [creating, create] = useState<number | null>(null);
  const [dragged, drag] = useState<number | null>(null),
    [target, mark] = useState<Target | null>(null);
  const { notify } = useFrame();
  const next = useRef(112);
  const scoped = tasks.filter((t) =>
    page === "我的任务"
      ? t.owner === 5
      : page === "收件箱"
        ? t.status === 1
        : page === "项目"
          ? t.project > 0
          : page === "动态"
            ? t.comments > 0
            : true,
  );
  const done = scoped.filter((t) => t.priority === 3).length;
  const visible = columns
    .map((_, i) => i)
    .filter((i) => !hidden.includes(i) && (tab === 0 || (tab === 1 ? i !== 3 : i === 3)));
  const groups = visible.map((i) => {
    const rows = scoped.filter((t) => t.priority === i);
    if (sort === 1) rows.sort((a, b) => a.title.localeCompare(b.title, "zh-CN"));
    if (sort === 2) rows.sort((a, b) => b.comments - a.comments);
    return { i, rows };
  });
  const ordered = groups.flatMap((g) => g.rows);
  const current = tasks.find((t) => t.id === selected);
  const update = (task: Task) => setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
  function open(id: number | null) {
    if (id === null && current && ordered.includes(current)) returnTo.current = current.id;
    select(id);
    if (linkedId) {
      const url = new URL(location.href);
      const params = new URLSearchParams(url.hash.slice(1));
      params.delete("task");
      url.hash = params.toString();
      history.replaceState(history.state, "", url);
    }
  }
  function navigate(label: string) {
    const problem = problems.items.findIndex((item) => item.label === label);
    if (problem !== -1) {
      const id = [105, 107, 106][problem];
      if (tasks.some((t) => t.id === id)) open(id);
      else notify("暂无相关任务");
      return;
    }
    setPage(label);
    open(null);
    returnTo.current = null;
    setList(label === "动态" || label === "项目");
    setTab(0);
    setHidden([]);
  }
  function resetDrag() {
    drag(null);
    mark(null);
  }
  function over(e: DragEvent<HTMLElement>, column: number) {
    if (dragged === null) return;
    e.preventDefault();
    const before = sort
      ? undefined
      : Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-task]")).find((el) => {
          const r = el.getBoundingClientRect();
          return e.clientY < r.top + r.height / 2;
        });
    mark({ column, before: before ? Number(before.dataset.task) : undefined });
  }
  function drop(e: DragEvent) {
    e.preventDefault();
    resetDrag();
    const task = tasks.find((t) => t.id === dragged);
    if (!task || !target || target.before === task.id || (sort && target.column === task.priority)) return;
    const rest = tasks.filter((t) => t !== task);
    const index = rest.findIndex((t) => t.id === target.before);
    rest.splice(index < 0 ? rest.length : index, 0, changePriority(task, target.column));
    setTasks(rest);
    if (task.priority !== target.column) notify("已移至" + columns[target.column]);
  }
  const empty = !scoped.length && !loading;
  const title = page === "看板" ? "概览" : page;
  return (
    <AppShell
      workspace="Kalos UI"
      active={page}
      nav={nav}
      navGroup={problems}
      onNavigate={navigate}
      setup={setup}
    >
      {current ? (
        <Detail
          key={current.id}
          task={current}
          tasks={ordered.includes(current) ? ordered : tasks}
          update={update}
          open={open}
          title={title}
        />
      ) : (
        <>
          <header className="tb-head">
            <div className="tb-bar">
              <span>收件箱</span>
              <span className="tb-slash">/</span>
              <b>{title}</b>
              <button aria-label="收藏看板" aria-pressed={star} className="tb-star" onClick={() => setStar(!star)}>
                <Star size={15} />
              </button>
              <span className="tb-spacer" />
              <ShellMenu
                align="end"
                className="tb-screen tb-menu"
                title="显示列"
                trigger={
                  <button data-active={!!hidden.length}>
                    <Icon name="filter" size={15} />
                    筛选{hidden.length > 0 && <small>{hidden.length}</small>}
                  </button>
                }
                items={columns.map((label, i) => ({
                  label,
                  logo: <Priority value={i} />,
                  shortcut: hidden.includes(i) ? undefined : "✓",
                  onSelect: () => setHidden(hidden.includes(i) ? hidden.filter((x) => x !== i) : [...hidden, i]),
                }))}
              />
              <ShellMenu
                align="end"
                className="tb-menu"
                title="卡片排序"
                trigger={
                  <button data-active={!!sort}>
                    <Icon name="sortAz" size={15} />
                    {sort ? sorts[sort] : "排序"}
                    <Icon name="chevronDown" size={13} />
                  </button>
                }
                items={sorts.map((label, i) => ({
                  label,
                  icon: i === 0 ? "list" : i === 1 ? "sortAz" : "comment",
                  checked: i === sort,
                  onSelect: () => setSort(i),
                }))}
              />
              <div className="tb-switch" data-list={list}>
                {["看板", "列表"].map((label, i) => (
                  <button key={label} aria-pressed={list === !!i} onClick={() => setList(!!i)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="tb-tabs">
              {["全部任务", "未完成", "已完成"].map((label, i) => (
                <button key={label} aria-pressed={tab === i} onClick={() => setTab(i)}>
                  {label}
                  {!loading && <span>{[scoped.length, scoped.length - done, done][i]}</span>}
                </button>
              ))}
              <span className="tb-spacer" />
              <button className="tb-primary" disabled={loading} onClick={() => create(visible[0] ?? 0)}>
                <Plus size={15} />
                新建任务
              </button>
            </div>
          </header>
          {empty || !visible.length ? (
            <div className="tb-empty">
              <Columns3 size={42} />
              <b>{empty ? "暂无任务" : "没有可见的列"}</b>
              <button
                onClick={() => {
                  if (empty) create(visible[0] ?? 0);
                  else setHidden([]);
                }}
              >
                {empty ? (
                  <>
                    <Plus size={14} />
                    新建任务
                  </>
                ) : (
                  "显示全部列"
                )}
              </button>
            </div>
          ) : (
            <div
              key={String(list)}
              aria-busy={loading}
              className={list ? "tb-list" : "tb-board"}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) mark(null);
              }}
            >
              {groups.map(({ i, rows }) => (
                <section key={i} data-over={target?.column === i} onDragOver={(e) => over(e, i)} onDrop={drop}>
                  <h3>
                    <Priority value={i} />
                    {columns[i]}
                    {loading ? <span /> : <small>{rows.length}</small>}
                  </h3>
                  <div className="tb-stack">
                    {loading
                      ? Array.from({ length: i === 3 ? 2 : 3 }, (_, j) => (
                          <div key={j} className="tb-card tb-skeleton ac-loading">
                            {list ? (
                              <>
                                <Skel width={28} height={8} />
                                <Skel width={140} height={10} />
                                <Skel width={["80%", "65%", "73%"][j]} height={9} />
                                <Skel width={90} height={9} />
                                <Skel width={60} height={9} />
                              </>
                            ) : (
                              <>
                                <Priority value={i} />
                                <Skel width={["78%", "61%", "70%"][j]} height={10} />
                                <Skel width="92%" height={9} />
                                <Skel width={["60%", "42%", "54%"][j]} height={9} />
                                <span className="tb-skeleton-foot">
                                  <Skel width={12} />
                                  <Skel width="36%" height={9} />
                                  <Skel width="26%" height={9} />
                                </span>
                              </>
                            )}
                          </div>
                        ))
                      : rows.map((t) => (
                          <button
                            key={t.id}
                            ref={(node) => {
                              if (node && returnTo.current === t.id) {
                                node.focus({ preventScroll: true });
                                returnTo.current = null;
                              }
                            }}
                            data-task={t.id}
                            data-before={target?.before === t.id}
                            data-drag={dragged === t.id}
                            className="tb-card"
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.effectAllowed = "move";
                              e.dataTransfer.setData("text/plain", String(t.id));
                              drag(t.id);
                            }}
                            onDragEnd={resetDrag}
                            onClick={() => open(t.id)}
                          >
                            {list ? <span className="tb-id">#{t.id}</span> : <Priority value={i} />}
                            <b>{t.title}</b>
                            <span className="tb-description">{t.description}</span>
                            <Status task={t} />
                            <Counts task={t} />
                          </button>
                        ))}
                    {!loading && (
                      <button
                        data-before={target?.column === i && target.before === undefined}
                        className="tb-add"
                        aria-label={"新建任务，" + columns[i]}
                        onClick={() => create(i)}
                      >
                        <Plus size={16} />
                      </button>
                    )}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      )}
      {creating !== null && (
        <CreateTask
          priority={creating}
          close={() => create(null)}
          save={(task) => {
            const id = next.current++;
            setTasks((prev) => [{ ...task, id }, ...prev]);
            setPage("看板");
            setTab(0);
            setHidden((prev) => prev.filter((p) => p !== task.priority));
            notify("任务已创建");
          }}
        />
      )}
    </AppShell>
  );
}
function subscribeTask(change: () => void) {
  window.addEventListener("hashchange", change);
  return () => window.removeEventListener("hashchange", change);
}
function locationHash() {
  return Number(new URLSearchParams(window.location.hash.slice(1)).get("task")) || null;
}
export function KalosDashboardTaskBoard({ mode }: { mode?: Mode } = {}) {
  const preview = useTemplateMode();
  const [list, setList] = useState(false);
  const state = mode ?? (preview.mode === "empty" || preview.mode === "loading" ? preview.mode : "data");
  return (
    <ChatFrame className="tb-screen">
      <Board key={state} mode={state} list={list} setList={setList} />
    </ChatFrame>
  );
}
