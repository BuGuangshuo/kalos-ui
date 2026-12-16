import {
  useImperativeHandle,
  type Ref,
  useEffect,
  useId,
  useRef,
  useState,
  useLayoutEffect,
  type KeyboardEvent,
} from "react";
import { Building2, Check, Minus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { KalosPagination } from "@/registry/kalos/kalos-pagination";
import { TableTagSelect } from "@/components/ui/kalos-table-tag-select";
import { portraits } from "./avatars";
import { Skel } from "../ai-chat-shell/app-shell";
import { Brand } from "./brand";
import { OwnerCell } from "./owners";
import { RowActions } from "./actions";
import { recordDate, type Column, type Row, type View } from "./data";

type Snapshot = { rows: Row[]; offset: number; sort: Sort | null };
type Point = { r: number; c: number };
type Range = { start: Point; end: Point };
type Sort = { column: number; descending: boolean };
const between = (n: number, a: number, b: number) => n >= Math.min(a, b) && n <= Math.max(a, b);
function compare(a: string, b: string, kind: Column["kind"]) {
  if (kind === "number") return Number(a.replace(/[$,%]/g, "")) - Number(b.replace(/[$,%]/g, ""));
  if (kind === "date") {
    return (recordDate(a)?.getTime() ?? 0) - (recordDate(b)?.getTime() ?? 0);
  }
  return a.localeCompare(b, "zh-CN", { numeric: true });
}

function Tick({ checked, label, toggle }: { checked: boolean | "mixed"; label: string; toggle: () => void }) {
  return (
    <button
      type="button"
      className="crm-tick"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={toggle}
    >
      {checked === "mixed" ? <Minus /> : checked ? <Check /> : null}
    </button>
  );
}
function Editor({
  column,
  value,
  commit,
  cancel,
  initial,
}: {
  column: Column;
  value: string;
  initial?: string;
  commit: (s: string, move?: number) => void;
  cancel: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    input.current?.focus();
    if (initial === undefined) input.current?.select();
  }, [initial]);
  return (
    <div className="crm-editor" onMouseDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
      <input
        ref={input}
        aria-label={column.label}
        defaultValue={initial ?? value}
        onBlur={(e) => commit(e.currentTarget.value)}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Escape") {
            e.preventDefault();
            cancel();
          }
          if (e.key === "Enter" || e.key === "Tab") {
            e.preventDefault();
            commit(e.currentTarget.value, e.key === "Tab" ? (e.shiftKey ? -1 : 1) : 0);
          }
        }}
      />
    </div>
  );
}

export type TableActions = { create: (cells: string[]) => void; undo: (redo: boolean) => void };

export function EditableTable({
  ref,
  view,
  mode,
  onCountChange,
}: {
  ref: Ref<TableActions>;
  view: View;
  onCountChange?: (count: number) => void;
  mode: "loading" | "empty" | "data";
}) {
  const ownerId = useId();
  const { columns } = view;
  const loading = mode === "loading";
  const [rows, setRows] = useState<Row[]>(mode === "data" ? view.rows : []);
  useEffect(() => {
    onCountChange?.(rows.length);
  }, [onCountChange, rows.length]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const currentPage = Math.min(page, Math.max(1, Math.ceil(rows.length / pageSize)));
  const offset = (currentPage - 1) * pageSize;
  const [selected, select] = useState<number[]>([]);
  const [range, setRange] = useState<Range | null>(null);
  const [editing, edit] = useState<{ initial?: string } | null>(null);
  const [sort, setSort] = useState<Sort | null>(null);
  const history = useRef<{ past: Snapshot[]; future: Snapshot[] }>({ past: [], future: [] });
  const container = useRef<HTMLDivElement>(null);
  const table = useRef<HTMLTableElement>(null);
  // Removing the menu trigger can leave focus on the document after Base UI closes.
  const restoreFocus = useRef(false);
  useEffect(() => {
    if (!restoreFocus.current) return;
    restoreFocus.current = false;
    const frame = requestAnimationFrame(() => {
      if (document.activeElement === document.body) container.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [rows]);
  const nextId = useRef(view.rows.length);
  const dragging = useRef(false);
  const active = range?.end;
  const sorted = sort
    ? [...rows].sort(
        (a, b) =>
          compare(a.cells[sort.column], b.cells[sort.column], columns[sort.column].kind) *
          (sort.descending ? -1 : 1),
      )
    : rows;
  const visible = sorted.slice(offset, offset + pageSize);
  const snapshot = { rows, offset, sort };
  function changePage(next: number) {
    reset();
    setPage(next);
    if (container.current) container.current.scrollTop = 0;
  }
  function update(next: Row[]) {
    history.current = { past: [...history.current.past.slice(-49), snapshot], future: [] };
    setRows(next);
  }
  useImperativeHandle(ref, () => ({
    undo,
    create(cells) {
      const id = nextId.current++;
      setSort(null);
      changePage(1);
      update([{ id, cells }, ...rows]);
    },
  }));
  function reset() {
    setRange(null);
    select([]);
    edit(null);
  }
  function undo(redo: boolean) {
    const { past, future } = history.current;
    const next = (redo ? future : past).pop();
    if (!next) return;
    (redo ? past : future).push(snapshot);
    container.current?.focus({ preventScroll: true });
    setSort(next.sort);
    changePage(Math.floor(next.offset / pageSize) + 1);
    setRows(next.rows);
  }
  function focusCell(r: number, c: number, extend = false) {
    const end = {
      r: Math.min(Math.max(0, r), visible.length - 1),
      c: Math.min(Math.max(0, c), columns.length - 1),
    };
    setRange({ start: extend && range ? range.start : end, end });
  }
  useLayoutEffect(() => {
    if (!active) return;
    const cell = table.current?.rows[active.r + 1]?.cells[active.c + 1];
    if (!editing) cell?.focus({ preventScroll: true });
    cell?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active, editing]);
  function write(matrix: string[][], clear = false) {
    if (!range) return;
    const top = Math.min(range.start.r, range.end.r),
      left = Math.min(range.start.c, range.end.c);
    const next = visible.map((row, r) => ({
      ...row,
      cells: row.cells.map((value, c) => {
        if (clear)
          return between(r, range.start.r, range.end.r) && between(c, range.start.c, range.end.c) ? "" : value;
        return matrix[r - top]?.[c - left] ?? value;
      }),
    }));
    const byId = new Map(next.map((row) => [row.id, row]));
    update(rows.map((row) => byId.get(row.id) ?? row));
  }
  function keyboard(e: KeyboardEvent<HTMLDivElement>) {
    if (loading || editing || !e.currentTarget.contains(e.target as Node)) return;
    const mod = e.metaKey || e.ctrlKey;
    const key = e.key.toLowerCase();
    if (mod && key === "z") {
      e.preventDefault();
      undo(e.shiftKey);
      return;
    }
    if (!active || !(e.target as HTMLElement).closest("td[data-cell]")) return;
    const { r, c } = active;
    if (mod && key === "a") {
      e.preventDefault();
      setRange({ start: { r: 0, c: 0 }, end: { r: visible.length - 1, c: columns.length - 1 } });
      return;
    }
    if (mod || e.altKey || e.nativeEvent.isComposing) return;
    const moves: Record<string, number[]> = {
      ArrowDown: [1, 0],
      ArrowUp: [-1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
      Tab: [0, e.shiftKey ? -1 : 1],
    };
    if (moves[e.key]) {
      const [dr, dc] = moves[e.key];
      if (key === "tab" && !columns[c + dc]) return;
      e.preventDefault();
      focusCell(r + dr, c + dc, e.shiftKey && key !== "tab");
    } else if (key === "escape") {
      setRange(null);
      table.current?.focus();
    } else if (key === "delete" || key === "backspace") {
      e.preventDefault();
      write([], true);
    } else if (key === "enter" || key === "f2" || e.key.length === 1) {
      e.preventDefault();
      focusCell(r, c);
      edit({ initial: e.key.length === 1 ? e.key : undefined });
    }
  }
  return (
    <div className="crm-body" onKeyDown={keyboard}>
      <div className="crm-scroll" ref={container} tabIndex={-1}>
        {!rows.length && !loading ? (
          <div className="crm-empty">
            <span>
              <Building2 size={18} />
            </span>
            <strong>暂无{view.entity}</strong>
          </div>
        ) : (
          <>
            <table
              ref={table}
              tabIndex={-1}
              aria-label={view.label}
              aria-busy={loading}
              onCopy={(e) => {
                if (!range || editing || !e.currentTarget.contains(e.target as Node)) return;
                const { start: a, end: b } = range;
                e.preventDefault();
                e.clipboardData.setData(
                  "text/plain",
                  visible
                    .filter((_, i) => between(i, a.r, b.r))
                    .map((row) => row.cells.filter((_, i) => between(i, a.c, b.c)).join("\t"))
                    .join("\n"),
                );
              }}
              onPaste={(e) => {
                if (!range || editing || !e.currentTarget.contains(e.target as Node)) return;
                e.preventDefault();
                write(
                  e.clipboardData
                    .getData("text/plain")
                    .replace(/\r/g, "")
                    .replace(/\n$/, "")
                    .split("\n")
                    .map((line) => line.split("\t")),
                );
              }}
            >
              <colgroup>
                <col style={{ width: 40 }} />
                {columns.map((col) => (
                  <col key={col.label} style={{ width: col.width ? col.width + "%" : undefined }} />
                ))}
                <col style={{ width: 84 }} />
              </colgroup>
              <thead>
                <tr>
                  <th>
                    {!loading && (
                      <Tick
                        checked={selected.length === visible.length ? true : selected.length ? "mixed" : false}
                        label="全选"
                        toggle={() =>
                          select(selected.length === visible.length ? [] : visible.map((row) => row.id))
                        }
                      />
                    )}
                  </th>
                  {columns.map(({ label, icon: Glyph }, c) => (
                    <th
                      key={label}
                      aria-sort={sort?.column === c ? (sort.descending ? "descending" : "ascending") : "none"}
                      data-active={active?.c === c}
                    >
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => {
                          changePage(1);
                          setSort(
                            sort?.column !== c
                              ? { column: c, descending: false }
                              : sort.descending
                                ? null
                                : { column: c, descending: true },
                          );
                        }}
                      >
                        <Glyph size={14} />
                        {label}
                        {sort?.column === c ? (
                          sort.descending ? (
                            <ArrowDown size={12} />
                          ) : (
                            <ArrowUp size={12} />
                          )
                        ) : null}
                      </button>
                    </th>
                  ))}
                  <th scope="col" className="crm-options">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className={loading ? "ac-loading" : undefined}>
                {loading
                  ? view.rows.slice(0, pageSize).map((row, r) => (
                      <tr key={r}>
                        <td />
                        {columns.map((col, c) => (
                          <td key={c}>
                            <div className="crm-content">
                              {c === 0 && <Skel width={16} height={16} radius={5} />}
                              <Skel
                                height={col.options ? 20 : 10}
                                radius={5}
                                width={36 + ((r * 23 + c * 13 + 43) % 52)}
                              />
                            </div>
                          </td>
                        ))}
                        <td>
                          <div className="crm-content">
                            <Skel width={42} height={10} />
                          </div>
                        </td>
                      </tr>
                    ))
                  : visible.map((row, r) => {
                      const { cells, id, brand } = row;
                      return (
                        <tr key={id} data-selected={selected.includes(id)}>
                          <td>
                            <Tick
                              label={"选择 " + (cells[0] || r + 1)}
                              checked={selected.includes(id)}
                              toggle={() =>
                                select(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])
                              }
                            />
                          </td>
                          {cells.map((value, c) => {
                            const col = columns[c],
                              current = active?.r === r && active.c === c;
                            const commit = (text: string, move?: number) => {
                              if (text !== value)
                                update(
                                  rows.map((row) =>
                                    row.id === id
                                      ? { ...row, cells: row.cells.map((s, i) => (i === c ? text : s)) }
                                      : row,
                                  ),
                                );
                              edit(null);
                              if (move) focusCell(r, c + move);
                            };
                            const inside =
                              range &&
                              between(r, range.start.r, range.end.r) &&
                              between(c, range.start.c, range.end.c);
                            return (
                              <td
                                key={c}
                                data-cell=""
                                data-tag={col.options ? true : undefined}
                                tabIndex={current || (!active && !r && !c) ? 0 : -1}
                                data-current={current}
                                data-range={!!inside && !current}
                                onFocus={(e) => {
                                  if (e.target === e.currentTarget && !current) focusCell(r, c);
                                }}
                                onMouseDown={(e) => {
                                  if (e.button !== 0 || !e.currentTarget.contains(e.target as Node)) return;
                                  if (col.options && !e.shiftKey) return;
                                  e.preventDefault();
                                  if (editing && document.activeElement instanceof HTMLElement)
                                    document.activeElement.blur();
                                  dragging.current = true;
                                  focusCell(r, c, e.shiftKey);
                                }}
                                onMouseEnter={(e) => {
                                  if (!e.buttons) dragging.current = false;
                                  if (dragging.current && e.buttons === 1 && !editing) focusCell(r, c, true);
                                }}
                                onMouseUp={() => (dragging.current = false)}
                                onDoubleClick={() => {
                                  if (col.options || col.kind === "owner") return;
                                  focusCell(r, c);
                                  edit({});
                                }}
                              >
                                {col.kind === "owner" ? (
                                  <OwnerCell
                                    value={value}
                                    editing={current && !!editing}
                                    onChange={commit}
                                    onEdit={() => {
                                      focusCell(r, c);
                                      edit({});
                                    }}
                                  />
                                ) : col.options ? (
                                  <TableTagSelect
                                    ownerId={ownerId}
                                    label={col.label + "，第 " + (offset + r + 1) + " 行"}
                                    options={Object.keys(col.options)}
                                    tagTones={col.options}
                                    value={value}
                                    open={current && !!editing}
                                    onOpenChange={(open) => {
                                      if (open) {
                                        focusCell(r, c);
                                        edit({});
                                      } else if (current) edit(null);
                                    }}
                                    onChange={commit}
                                  />
                                ) : (
                                  <div className="crm-content">
                                    {value &&
                                      c === 0 &&
                                      (col.kind === "avatar" ? (
                                        <span
                                          className="crm-avatar"
                                          aria-hidden
                                          style={
                                            brand
                                              ? { backgroundImage: "url(" + portraits[id % portraits.length] + ")" }
                                              : undefined
                                          }
                                        >
                                          {brand ? null : value.trim().slice(0, 1)}
                                        </span>
                                      ) : (
                                        <Brand name={brand ?? value} />
                                      ))}
                                    <span className={col.kind === "link" ? "crm-link" : undefined}>{value}</span>
                                  </div>
                                )}
                                {!col.options && col.kind !== "owner" && current && editing && (
                                  <Editor
                                    column={col}
                                    value={value}
                                    initial={editing.initial}
                                    cancel={() => edit(null)}
                                    commit={commit}
                                  />
                                )}
                              </td>
                            );
                          })}
                          <td>
                            <RowActions
                              row={row}
                              view={view}
                              onSave={(next) => update(rows.map((item) => (item.id === id ? next : item)))}
                              onDuplicate={() => {
                                const copy = {
                                  ...row,
                                  id: nextId.current++,
                                  starred: false,
                                  cells: [(cells[0] || view.entity) + " 副本", ...cells.slice(1)],
                                };
                                setSort(null);
                                changePage(1);
                                restoreFocus.current = true;
                                update([copy, ...rows]);
                              }}
                              onDelete={() => {
                                restoreFocus.current = true;
                                reset();
                                update(rows.filter((item) => item.id !== id));
                              }}
                            />
                          </td>
                        </tr>
                      );
                    })}
              </tbody>
            </table>
            {!loading && selected.length > 0 && (
              <footer className="crm-foot">
                <b>已选 {selected.length} 行</b>
                <button
                  type="button"
                  className="crm-delete"
                  onClick={() => {
                    container.current?.focus({ preventScroll: true });
                    update(rows.filter((row) => !selected.includes(row.id)));
                    reset();
                  }}
                >
                  <Trash2 size={13} />
                  删除
                </button>
                <button type="button" onClick={() => select([])}>
                  清除
                </button>
              </footer>
            )}
          </>
        )}
      </div>
      {!loading && rows.length > 0 && (
        <div className="crm-pager">
          <KalosPagination
            aria-label={view.label + "分页"}
            total={rows.length}
            page={currentPage}
            pageSize={pageSize}
            pageSizes={[20, 50, 100]}
            onPageChange={changePage}
            onPageSizeChange={setPageSize}
          />
        </div>
      )}
    </div>
  );
}
