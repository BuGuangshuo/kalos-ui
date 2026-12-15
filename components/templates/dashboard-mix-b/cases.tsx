import { useLayoutEffect, useRef, useState } from "react";
import { SelectPortalContainer } from "@/components/ui/select";
import { KalosPagination } from "@/registry/kalos/kalos-pagination";
import { Skel } from "../ai-chat-shell/app-shell";
import { Icon } from "../ai-chat-shell/icons";
import { cases, latest, versions } from "./data";

const pageSizes = [20, 50, 100];
const filters = ["all", "pass", "partial", "fail"] as const;
const labels = { all: "全部", pass: "通过", partial: "部分通过", fail: "失败", running: "运行中", queued: "排队中" };
export type Filter = typeof filters[number];

function Filters({ filter, onSelect, loading, empty }: {
  filter: Filter; onSelect: (value: Filter) => void; loading: boolean; empty: boolean;
}) {
  const group = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const container = group.current;
    const selected = container?.querySelector<HTMLElement>('[aria-checked="true"]');
    if (!container || !selected) return;
    function position() {
      if (!container || !selected) return;
      container.style.setProperty("--pos", selected.offsetLeft + "px");
      container.style.setProperty("--size", selected.offsetWidth + "px");
    }
    position();
    const resize = new ResizeObserver(position);
    resize.observe(container);
    return () => resize.disconnect();
  }, [filter, loading, empty]);

  return <div className="mb-filters" ref={group} role="radiogroup" aria-label="筛选评测结果"
    onKeyDown={event => {
      const i = filters.indexOf(filter);
      const directions: Record<string, number> = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: filters.length - 1 };
      const next = directions[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const index = (next + filters.length) % filters.length;
      group.current?.querySelectorAll("button")[index].focus();
      onSelect(filters[index]);
    }}>
    {filters.map(value => <button key={value} type="button" role="radio" aria-checked={filter === value}
      tabIndex={value === filter ? 0 : -1} onClick={() => onSelect(value)}>
      {labels[value]}
      {!loading && value !== "all" && <span>{empty ? 0 : cases.filter(row => row.result === value).length}</span>}
    </button>)}
  </div>;
}

function LoadingRows() {
  return Array.from({ length: 10 }, (_, i) => <tr key={i} aria-hidden="true">
    <td><div className="mb-input"><Skel width={36} height={8} /><Skel width={["78%", "62%", "84%", "70%"][i % 4]} height={10} /></div></td>
    <td><Skel width={60 + i % 3 * 8 + "%"} height={10} /></td>
    <td><Skel width={80 - i % 4 * 6 + "%"} height={10} /></td>
    <td><Skel width={68} height={20} /></td><td><Skel width={28} height={8} /></td>
  </tr>);
}

type CaseListProps = {
  loading: boolean;
  empty: boolean;
  filter: Filter;
  onSelect: (value: Filter) => void;
  page: number | null;
  onPageChange: (page: number) => void;
  completed: number;
  onAdd: () => void;
};

export function TestCases({ loading, empty, filter, onSelect, page, onPageChange, completed, onAdd }: CaseListProps) {
  const [selected, setSelected] = useState<string>();
  const [pageSize, setPageSize] = useState(pageSizes[0]);
  const filtered = filter === "all" ? cases : cases.filter(row => row.result === filter);
  // 评测从第一页开始跟随进度，手动翻页或筛选后保留用户的选择。
  const current = page ?? Math.floor(Math.min(completed, cases.length - 1) / pageSize) + 1;
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize);
  const pager = useRef<HTMLElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const active = useRef<HTMLTableRowElement>(null);
  const running = completed < cases.length;
  useLayoutEffect(() => {
    if (scroll.current) scroll.current.scrollTop = 0;
  }, [filter, current, pageSize]);
  useLayoutEffect(() => {
    const container = scroll.current;
    const row = active.current;
    if (!container || !row) return;
    // Only move the inner scroller when the next case reaches the lower edge.
    const bottom = row.offsetTop + row.offsetHeight + 8;
    const edge = bottom - container.clientHeight;
    if (!completed || row.offsetTop < container.scrollTop + 40) container.scrollTop = 0;
    if (edge > container.scrollTop) container.scrollTop = edge;
  }, [completed, filter, current, pageSize]);

  return <section className="mb-cases">
    <header>
      <h2>测试用例</h2>
      <Filters {...{ filter, onSelect, loading, empty }} />
    </header>
    <div className="mb-card mb-results">
      <div className="mb-scroll" ref={scroll}>
        {empty ? <div className="mb-empty">
          <span><Icon name="evalFlask" size={18} /></span>
          <h3>暂无测试用例</h3>
          <p>添加输入和预期回答后，每次评测都会按这些用例评分。</p>
          <button type="button" className="mb-secondary" onClick={onAdd}><Icon name="plus" size={14} />添加测试用例</button>
        </div> : <table aria-label="测试用例" aria-busy={loading || running}>
          <thead><tr>
            <th>输入</th><th>预期回答</th><th>{!loading && versions[latest].label + " "}输出</th><th>评分</th><th>延迟</th>
          </tr></thead>
          <tbody>{loading ? <LoadingRows /> : visible.map(row => {
            const i = row.index;
            const status = i < completed ? row.result : i === completed ? "running" : "queued";
            return <tr key={row.id} data-status={status} aria-selected={selected === row.id} tabIndex={0}
              ref={status === "running" ? active : undefined}
              onClick={() => setSelected(row.id)}
              onKeyDown={event => {
                if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelected(row.id); }
              }}>
              <td><div className="mb-input"><code>{row.id}</code><span title={row.input}>{row.input}</span></div></td>
              <td title={row.expected}>{row.expected}</td>
              <td title={i < completed ? row.output : undefined}>{i < completed ? row.output : "…"}</td>
              <td><span key={status} className="mb-badge">
                {status !== "queued" && <i />}{labels[status]}{i < completed && <span>{row.score}/5</span>}
              </span></td>
              <td>{i < completed ? row.latency : "–"}</td>
            </tr>;
          })}</tbody>
        </table>}
      </div>
      {!loading && !empty && <footer ref={pager} className="mb-pager">
        <SelectPortalContainer value={pager}>
          <KalosPagination aria-label="测试用例分页" total={filtered.length} page={current} onPageChange={onPageChange}
            pageSize={pageSize} pageSizes={pageSizes} onPageSizeChange={setPageSize} />
        </SelectPortalContainer>
      </footer>}
    </div>
  </section>;
}
