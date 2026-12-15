import { Fragment, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { Skel } from "../ai-chat-shell/app-shell";
import { Icon } from "../ai-chat-shell/icons";
import { calendar, calendarHeader, groups, steps, tableFor, title } from "./data";
import { Divider, Sheets, Tile, Tool } from "./elements";
import type { Run } from "./run";

function Table({ data }: { data: string[][] }) {
  const [columns, ...rows] = data;
  return <table className="cw-table">
    <thead><tr>{columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
    <tbody>{rows.map(row => <tr key={row[0]}>{row.map((cell, i) => {
      const status = ["状态", "status"].includes(columns[i]);
      const tone = cell === "已排期" || cell === "已发布" ? "green" : cell === "创意" && columns[i] === "状态" ? "blue" : undefined;
      return <td key={columns[i]} dir="auto" title={cell}>
        {status ? <span className="cw-tag" data-tone={tone}>{cell}</span> : cell}
      </td>;
    })}</tr>)}</tbody>
  </table>;
}

export function Calendar({ updated, close }: { updated: boolean; close: () => void }) {
  const [copyStatus, setCopyStatus] = useState("");
  const ref = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const data = [calendarHeader, ...calendar(updated)];
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const root = dialog.parentElement!;
    const work = root.querySelector<HTMLElement>(".cw-work")!;
    const place = () => {
      const rect = (work.inert ? root : work).getBoundingClientRect();
      dialog.style.left = (expanded ? 0 : rect.left) + 8 + "px";
      dialog.style.top = (expanded ? 0 : rect.top) + 8 + "px";
      dialog.style.width = (expanded ? window.innerWidth : rect.width) - 16 + "px";
      dialog.style.height = (expanded ? window.innerHeight : rect.height) - 16 + "px";
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(work);
    observer.observe(root);
    window.addEventListener("resize", place);
    return () => { observer.disconnect(); window.removeEventListener("resize", place); };
  }, [expanded]);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>('[aria-label="关闭"]')?.focus();
    return () => dialog.close();
  }, []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(data.map(row => row.join("\t")).join("\n"));
      setCopyStatus("已复制内容日历");
    } catch { setCopyStatus("复制失败，请检查剪贴板权限"); }
  }
  return <dialog ref={ref} className="cw-calendar" aria-label="内容日历" onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => {
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
        if (event.target === event.currentTarget) close();
      }
    }}>
    <header>
      <span className="cw-tile"><Sheets /></span>
      <div><b>内容日历</b><small>Google Sheets · {title} · {updated ? "已更新 2 行" : "读取源"}</small></div>
      <Tool label="复制" icon="copy" onClick={copy} />
      <Tool label={expanded ? "还原" : "展开"} icon="openWindow" onClick={() => setExpanded(!expanded)} />
      <Tool label="关闭" icon="close" onClick={close} />
    </header>
    <div className="cw-scroll" tabIndex={0} role="region" aria-label="内容日历数据"><Table data={data} /></div>
    <footer role="status">{copyStatus || "每周一 9:00 读取标记为「创意」的行"}</footer>
  </dialog>;
}

function Lines({ widths }: { widths: number[] }) {
  return <div className="cw-lines">{widths.map(width => <Skel key={width} width={width} height={8} />)}</div>;
}

function Details({ run, loading, open }: { run: Run; loading: boolean; open: () => void }) {
  const [input, setInput] = useState(false);
  const step = run.selected === null ? null : steps[run.selected];
  const status = run.selected === null ? "idle" : run.status(run.selected);
  const data = step && (status === "done" || status === "warning" || (input && status === "running"))
    ? tableFor(step.id, input, run.failed) : null;
  function switchTab(event: KeyboardEvent<HTMLButtonElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" || (event.key !== "End" && !input);
    setInput(next);
    event.currentTarget.parentElement!.querySelectorAll("button")[Number(!next)].focus();
  }
  return <section className="cw-detail">
    <header>
      <b title={step?.name}>{step?.name ?? (input ? "输入" : "输出")}</b>
      {step?.source === "Google Sheets" && <button type="button" className="cw-sheet" onClick={open}><Sheets />内容日历</button>}
      <span role="tablist" aria-label="步骤数据">
        {["输入", "输出"].map((name, i) => <button key={name} type="button" role="tab" tabIndex={input === (i === 0) ? 0 : -1}
          aria-selected={input === (i === 0)} onKeyDown={switchTab} onClick={() => setInput(i === 0)}>{name}</button>)}
      </span>
      {data && <small>{data.length - 1} 条</small>}
    </header>
    <div className="cw-scroll" key={`${run.selected}-${input}`} role="tabpanel" tabIndex={0} aria-label={`${step?.name ?? "步骤"}${input ? "输入" : "输出"}`}>
      {loading ? <Lines widths={[260, 220, 240]} /> : data ? <Table data={data} /> :
        <p>{step?.id === "start" && input ? "触发器负责启动工作流，无需输入。" : status === "running" ? "运行中…" : status === "skipped" ? "已跳过，此分支没有数据。" : "运行工作流后，可查看每个步骤的输入与输出。"}</p>}
    </div>
  </section>;
}

export function Logs({ run, loading, open, narrow, visible }: { visible: boolean; run: Run; loading: boolean; open: () => void; narrow: boolean }) {
  const [width, setWidth] = useState<number | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const { selected, collapsed, visited, running } = run;
  useLayoutEffect(() => {
    const el = list.current;
    const button = el?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!button || !el || collapsed || !visible) return;
    if (narrow) el.scrollTo({ left: button.offsetLeft + button.offsetWidth / 2 - el.clientWidth / 2, behavior: "smooth" });
    else el.scrollTo({ top: button.offsetTop + button.offsetHeight / 2 - el.clientHeight / 2, behavior: "smooth" });
  }, [selected, collapsed, narrow, visible, visited.length]);
  return <div className="cw-logs" data-narrow={narrow || undefined} data-folded={collapsed || undefined}>
    <aside style={{ width: narrow ? "100%" : width ?? 232 }}>
      <header>
        <button type="button" className="cw-toggle" aria-expanded={!collapsed} onClick={() => run.setCollapsed(!collapsed)}>
          <Icon name="chevronDown" size={12} />日志
        </button>
        {!!visited.length && <span className="cw-tag" data-tone={run.live ? "blue" : undefined}>{run.live ? "实测" : "样例数据"}</span>}
      </header>
      {loading ? <Lines widths={[120, 90, 140]} /> : !visited.length ? <p>尚未运行。点击「测试工作流」使用样例数据试跑。</p> : <>
        <p className="cw-summary" data-warning={run.failed && !running || undefined}>
          {running ? <i className="cw-spin" /> : <Icon name={run.failed ? "alert" : "tick"} size={12} />}
          {running ? "运行中…" : run.failed ? "2 篇帖子待审核 · 2.9s" : "运行成功 · 3.0s"}
        </p>
        <ul ref={list}>{visited.map((index, i) => {
          const step = steps[index];
          const status = run.status(index);
          return <Fragment key={step.id}>
            {!narrow && steps[visited[i - 1]]?.group !== step.group &&
              <li className="cw-section"><span className="cw-tag" data-tone={step.group}>{groups[step.group]}</span></li>}
            <li><button type="button" title={step.name} aria-pressed={selected === index} onClick={() => run.select(index)}>
              <Tile id={step.id} /><span>{step.name}</span>
              {status === "running" ? <i className="cw-spin" /> : status === "warning" ? <Icon name="alert" size={12} /> : <small>{step.ms}</small>}
            </button></li>
          </Fragment>;
        })}</ul>
      </>}
      {!narrow && <Divider label="调整步骤列表宽度" min={180} max={360} value={width ?? 232} onChange={setWidth} />}
    </aside>
    <Details {...{ run, loading, open }} />
  </div>;
}
