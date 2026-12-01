"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import type { IconName } from "./icons";
import { ContextMenu, useContextMenu, type MenuEntry } from "./menu";
import { MOD, SHIFT, Toolbar, ToolButton, ToolMenu, clamp, copyText, isMenuKey, readText, useAnnounce } from "./toolbar";
import {
  cellName,
  columnIndex,
  columnName,
  evaluator,
  isError,
  isPlainNumber,
  moveReferences,
  shiftFormula,
  type CellStyle,
  type Format,
  type Value,
} from "./formula";

export type SheetMeta = { widths?: number[]; styles?: Record<string, CellStyle> };
type Grid = { data: string[][]; style: (CellStyle | undefined)[][]; widths: number[] };
type Selection = { r: number; c: number; r2: number; c2: number };
type Edit = { r: number; c: number; text: string; mode: "enter" | "edit"; from: "cell" | "bar" };
type Patch = { r: number; c: number; v?: string; s?: CellStyle };
type Clip = { text: string; raw: string[][]; style: (CellStyle | undefined)[][]; r: number; c: number; cut: boolean };

const ROW = 26;
const HEAD = 22;
const GUTTER = 30;
const COLUMN = 76;

const FORMATS: Record<Format, { label: string; icon: IconName; format: Intl.NumberFormat }> = {
  general: { label: "常规", icon: "format", format: new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 10 }) },
  number: { label: "数字", icon: "number", format: new Intl.NumberFormat("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) },
  percent: { label: "百分比", icon: "percent", format: new Intl.NumberFormat("zh-CN", { style: "percent", maximumFractionDigits: 2 }) },
  currency: { label: "货币", icon: "dollar", format: new Intl.NumberFormat("zh-CN", { style: "currency", currency: "CNY" }) },
};
const short = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 4 });
const whole = new Intl.NumberFormat("zh-CN");

const range = (selection: Selection) => ({
  r1: Math.min(selection.r, selection.r2),
  r2: Math.max(selection.r, selection.r2),
  c1: Math.min(selection.c, selection.c2),
  c2: Math.max(selection.c, selection.c2),
});
const styled = (style?: CellStyle) => !!style && (style.bold !== undefined || (!!style.format && style.format !== "general"));

/** What a cell shows: typed numbers keep their text unless a format is applied, formulas show their value. */
const display = (raw: string, value: Value, format: Format = "general") =>
  isError(value)
    ? value.err
    : typeof value === "boolean"
      ? value ? "TRUE" : "FALSE"
      : value === null
        ? ""
        : typeof value === "number"
          ? !raw.startsWith("=") && (format === "general" || !isPlainNumber(raw))
            ? raw
            : FORMATS[format].format.format(value)
          : value;

const blanks = (length: number) => Array.from({ length }, () => "");

const build = (table: string[][], meta?: SheetMeta): Grid => {
  const width = Math.max(1, ...table.map((row) => row.length));
  const data = table.map((row) => Array.from({ length: width }, (_, column) => row[column] ?? ""));
  return { data, style: data.map((row, r) => row.map((_, c) => meta?.styles?.[`${r}:${c}`])), widths: meta?.widths ?? [] };
};

/** The table trimmed to what has content or style, with the styles keyed by "row:column". */
const serialize = (grid: Grid) => {
  let rows = 0;
  let columns = 0;
  grid.data.forEach((row, r) =>
    row.forEach((text, c) => {
      if (text !== "" || styled(grid.style[r]?.[c])) {
        rows = Math.max(rows, r + 1);
        columns = Math.max(columns, c + 1);
      }
    }),
  );
  const styles: Record<string, CellStyle> = {};
  grid.style.forEach((row, r) => row?.forEach((style, c) => style && styled(style) && (styles[`${r}:${c}`] = style)));
  return { table: rows ? grid.data.slice(0, rows).map((row) => row.slice(0, columns)) : [[""]], sheet: { widths: grid.widths, styles } };
};

const patch = (grid: Grid, changes: Patch[]): Grid => {
  const columns = Math.max(grid.data[0]?.length ?? 0, ...changes.map((change) => change.c + 1));
  const rows = Math.max(grid.data.length, ...changes.map((change) => change.r + 1));
  const data = Array.from({ length: rows }, (_, r) => {
    const row = grid.data[r] ?? [];
    return row.length < columns ? [...row, ...blanks(columns - row.length)] : row;
  });
  const style = Array.from({ length: rows }, (_, r) => grid.style[r] ?? []);
  const copied = new Set<number>();
  for (const change of changes) {
    if (!copied.has(change.r)) {
      data[change.r] = [...data[change.r]];
      style[change.r] = [...style[change.r]];
      copied.add(change.r);
    }
    if (change.v !== undefined) data[change.r][change.c] = change.v;
    if ("s" in change) style[change.r][change.c] = change.s;
  }
  return { ...grid, data, style };
};

const moveAll = (data: string[][], move: Parameters<typeof moveReferences>[1]) =>
  data.map((row) => (row.some((text) => text.startsWith("=")) ? row.map((text) => (text.startsWith("=") ? moveReferences(text, move) : text)) : row));

const insert = (grid: Grid, kind: "row" | "col", at: number): Grid => {
  const columns = grid.data[0]?.length ?? 1;
  const style = Array.from({ length: grid.data.length }, (_, r) => [...(grid.style[r] ?? [])]);
  if (kind === "row") {
    const data = [...grid.data];
    while (data.length < at) {
      data.push(blanks(columns));
      style.push([]);
    }
    data.splice(at, 0, blanks(columns));
    style.splice(at, 0, []);
    return { ...grid, data: moveAll(data, (r, c) => [r >= at ? r + 1 : r, c]), style };
  }
  const data = grid.data.map((row) => {
    const next = row.length < at ? [...row, ...blanks(at - row.length)] : [...row];
    next.splice(at, 0, "");
    return next;
  });
  style.forEach((row) => row.length >= at && row.splice(at, 0, undefined));
  const widths = [...grid.widths];
  if (widths.length >= at) widths.splice(at, 0, COLUMN);
  return { data: moveAll(data, (r, c) => [r, c >= at ? c + 1 : c]), style, widths };
};

const remove = (grid: Grid, kind: "row" | "col", from: number, to: number): Grid => {
  const size = to - from + 1;
  const shift = (index: number, part: string) => (index < from ? index : index > to ? index - size : part === "start" ? from : part === "end" ? from - 1 : null);
  const keep = (_: unknown, index: number) => index < from || index > to;
  if (kind === "row") {
    return {
      ...grid,
      data: moveAll(grid.data.filter(keep), (r, c, part) => {
        const next = shift(r, part);
        return next === null || next < 0 ? null : [next, c];
      }),
      style: Array.from({ length: grid.data.length }, (_, r) => grid.style[r] ?? []).filter(keep),
    };
  }
  const data = grid.data.map((row) => row.filter(keep));
  return {
    data: moveAll(data[0]?.length ? data : data.map(() => [""]), (r, c, part) => {
      const next = shift(c, part);
      return next === null || next < 0 ? null : [r, next];
    }),
    style: grid.style.map((row) => (row ?? []).filter(keep)),
    widths: grid.widths.filter(keep),
  };
};

/** Sort the rows under the header, down to the first empty row; empty cells go last. */
const sort = (grid: Grid, column: number, direction: 1 | -1, value: (row: number, column: number) => Value): Grid => {
  const gap = grid.data.findIndex((row, r) => r > 0 && row.every((text) => text === ""));
  const end = gap < 0 ? grid.data.length : gap;
  if (end < 3) return grid;
  const style = Array.from({ length: grid.data.length }, (_, r) => grid.style[r] ?? []);
  const read = (row: number) => {
    const result = value(row, column);
    return result === null || result === "" ? null : result;
  };
  const order = Array.from({ length: end - 1 }, (_, index) => index + 1).sort((a, b) => {
    const x = read(a);
    const y = read(b);
    if (x === null || y === null) return x === y ? a - b : x === null ? 1 : -1;
    if (typeof x === "number" && typeof y === "number") return (x - y) * direction || a - b;
    if ((typeof x === "number") !== (typeof y === "number")) return (typeof x === "number" ? -1 : 1) * direction;
    const left = isError(x) ? x.err : String(x);
    const right = isError(y) ? y.err : String(y);
    return left.localeCompare(right, "zh-CN", { numeric: true, sensitivity: "base" }) * direction || a - b;
  });
  return {
    ...grid,
    data: [grid.data[0], ...order.map((row) => grid.data[row]), ...grid.data.slice(end)],
    style: [style[0], ...order.map((row) => style[row]), ...style.slice(end)],
  };
};

let canvas: CanvasRenderingContext2D | null = null;
const fit = (cells: { text: string; bold: boolean }[], font: string, min = 40) => {
  canvas ??= document.createElement("canvas").getContext("2d");
  const measure = (text: string, bold: boolean) => {
    if (!canvas) return text.length * 7;
    canvas.font = `${bold ? 500 : 400} 12px ${font}`;
    return canvas.measureText(text).width;
  };
  return Math.round(clamp(Math.max(0, ...cells.map((cell) => measure(cell.text, cell.bold))) + 20, min, 320));
};

/** Keep an element inside its scrolling ancestor, vertically. */
const reveal = (element: HTMLElement | null) => {
  let scroller: HTMLElement | null = element?.parentElement ?? null;
  while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
  if (!element || !scroller) return;
  const frame = scroller.getBoundingClientRect();
  const box = element.getBoundingClientRect();
  if (box.top < frame.top + 4) scroller.scrollTop -= frame.top + 4 - box.top;
  else if (box.bottom > frame.bottom - 4) scroller.scrollTop += box.bottom - frame.bottom + 4;
};

export function SheetEditor({ name, table, meta, width, memo, onMemo, onChange }: {
  name: string;
  table: string[][];
  meta?: SheetMeta;
  width: number;
  memo?: unknown;
  onMemo: (value: unknown) => void;
  onChange: (table: string[][], sheet: SheetMeta) => void;
}) {
  const id = useId().replace(/:/g, "");
  const gridRef = useRef<HTMLTableElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const cellInput = useRef<HTMLInputElement>(null);
  const barInput = useRef<HTMLInputElement>(null);
  const [book, setBook] = useState<{ grid: Grid; past: Grid[]; future: Grid[] }>(() => ({ grid: build(table, meta), past: [], future: [] }));
  const grid = book.grid;
  /** A change that isn't an undo step (live column resizing, the first fit). */
  const setGrid = (next: Grid | ((current: Grid) => Grid)) =>
    setBook((current) => ({ ...current, grid: typeof next === "function" ? next(current.grid) : next }));
  const [sel, setSel] = useState<Selection>(() => (memo as { sel?: Selection } | undefined)?.sel ?? { r: 1, c: 0, r2: 1, c2: 0 });
  const [edit, setEditState] = useState<Edit | null>(null);
  const editRef = useRef<Edit | null>(null);
  const setEdit = (value: Edit | null | ((current: Edit | null) => Edit | null)) => {
    const next = typeof value === "function" ? value(editRef.current) : value;
    editRef.current = next;
    setEditState(next);
  };
  const [refText, setRefText] = useState<string | null>(null);
  const [fillTo, setFillToState] = useState<{ r: number; c: number } | null>(null);
  const fillRef = useRef(fillTo);
  const setFillTo = (value: { r: number; c: number } | null) => {
    fillRef.current = value;
    setFillToState(value);
  };
  const drag = useRef<"cells" | "cols" | "rows" | "fill" | null>(null);
  const clip = useRef<Clip | null>(null);
  const native = useRef(false);
  const [status, announce] = useAnnounce();
  const menu = useContextMenu();

  const rows = grid.data.length + 4;
  const columns = (grid.data[0]?.length ?? 1) + 2;
  const raw = (r: number, c: number) => grid.data[r]?.[c] ?? "";
  const styleOf = (r: number, c: number) => grid.style[r]?.[c];
  const bold = (r: number, c: number) => styleOf(r, c)?.bold ?? r === 0;
  const value = useMemo(() => evaluator((r, c) => grid.data[r]?.[c] ?? ""), [grid.data]);
  const shown = (r: number, c: number) => display(raw(r, c), value(r, c), styleOf(r, c)?.format);
  const widthOf = (c: number) => grid.widths[c] ?? COLUMN;
  const left = (c: number) => {
    let x = GUTTER;
    for (let index = 0; index < c; index++) x += widthOf(index);
    return x;
  };
  const cellId = (r: number, c: number) => `${id}-${r}-${c}`;
  const area = range(sel);
  const font = () => (gridRef.current ? getComputedStyle(gridRef.current).fontFamily : "Roboto, sans-serif");
  const fitColumn = (target: Grid, column: number, min = 40) => {
    const compute = evaluator((r, c) => target.data[r]?.[c] ?? "");
    return fit(
      target.data.map((row, r) => ({ text: display(row[column] ?? "", compute(r, column), target.style[r]?.[column]?.format), bold: target.style[r]?.[column]?.bold ?? r === 0 })),
      font(),
      min,
    );
  };

  useLayoutEffect(() => {
    if (meta?.widths?.length) return;
    // Columns start as wide as their content.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGrid((current) => ({ ...current, widths: (current.data[0] ?? []).map((_, column) => Math.max(COLUMN, fitColumn(current, column))) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selRef = useRef(sel);
  const memoRef = useRef(onMemo);
  useEffect(() => {
    selRef.current = sel;
    memoRef.current = onMemo;
  });
  useEffect(() => () => memoRef.current({ sel: selRef.current }), []);

  const save = (next: Grid) => {
    const result = serialize(next);
    onChange(result.table, result.sheet);
  };
  const commit = (before: Grid, next: Grid, message?: string) => {
    setBook((current) => ({ grid: next, past: [...current.past, before].slice(-100), future: [] }));
    save(next);
    if (message) announce(message);
  };
  const apply = (next: Grid, message?: string) => commit(grid, next, message);
  const undo = () => {
    const previous = book.past.at(-1);
    if (!previous) return announce("没有可撤销的操作");
    setBook({ grid: previous, past: book.past.slice(0, -1), future: [...book.future, grid] });
    save(previous);
    announce("已撤销");
  };
  const redo = () => {
    const next = book.future.at(-1);
    if (!next) return announce("没有可重做的操作");
    setBook({ grid: next, past: [...book.past, grid], future: book.future.slice(0, -1) });
    save(next);
    announce("已重做");
  };
  const go = (r: number, c: number) => {
    const row = clamp(r, 0, rows - 1);
    const column = clamp(c, 0, columns - 1);
    setSel({ r: row, c: column, r2: row, c2: column });
  };
  const extend = (r: number, c: number) => setSel((current) => ({ ...current, r2: clamp(r, 0, rows - 1), c2: clamp(c, 0, columns - 1) }));
  /** ⌘ + arrow: to the edge of the current block of cells, or to the next filled one. */
  const jump = (r: number, c: number, dr: number, dc: number): [number, number] => {
    const inside = (row: number, column: number) => row >= 0 && row < rows && column >= 0 && column < columns;
    const filled = (row: number, column: number) => raw(row, column) !== "";
    let row = r + dr;
    let column = c + dc;
    if (!inside(row, column)) return [r, c];
    if (filled(r, c) && filled(row, column)) {
      while (inside(row + dr, column + dc) && filled(row + dr, column + dc)) {
        row += dr;
        column += dc;
      }
      return [row, column];
    }
    while (inside(row, column) && !filled(row, column)) {
      row += dr;
      column += dc;
    }
    return inside(row, column) ? [row, column] : [clamp(row, 0, rows - 1), clamp(column, 0, columns - 1)];
  };

  useEffect(() => {
    const scroller = wrap.current;
    if (!scroller) return;
    const start = left(sel.c2) - GUTTER;
    const end = left(sel.c2) + widthOf(sel.c2);
    if (start < scroller.scrollLeft) scroller.scrollLeft = start;
    else if (end > scroller.scrollLeft + scroller.clientWidth) scroller.scrollLeft = end - scroller.clientWidth;
    if (gridRef.current?.contains(document.activeElement)) reveal(document.getElementById(cellId(sel.r2, sel.c2)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel]);

  const startEdit = (mode: Edit["mode"], text?: string) => setEdit({ r: sel.r, c: sel.c, text: text ?? raw(sel.r, sel.c), mode, from: "cell" });
  useLayoutEffect(() => {
    if (edit?.from !== "cell") return;
    const input = cellInput.current;
    if (input && document.activeElement !== input) {
      input.focus({ preventScroll: true });
      input.setSelectionRange(input.value.length, input.value.length);
    }
  }, [edit?.from, edit?.r, edit?.c]);

  const finish = (dr = 0, dc = 0, refocus = true) => {
    const current = editRef.current;
    if (!current) return;
    setEdit(null);
    if (current.text !== raw(current.r, current.c)) {
      const result = current.text.startsWith("=")
        ? `${cellName(current.r, current.c)}：${display(current.text, evaluator((r, c) => (r === current.r && c === current.c ? current.text : raw(r, c)))(current.r, current.c))}`
        : undefined;
      apply(patch(grid, [{ r: current.r, c: current.c, v: current.text }]), result);
    }
    if (dr || dc) go(current.r + dr, current.c + dc);
    if (refocus) gridRef.current?.focus({ preventScroll: true });
  };
  const cancel = () => {
    setEdit(null);
    gridRef.current?.focus({ preventScroll: true });
  };
  const editKeys = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    event.stopPropagation();
    const key = event.key;
    if (key === "Enter") {
      event.preventDefault();
      finish(event.shiftKey ? -1 : 1, 0);
    } else if (key === "Tab") {
      event.preventDefault();
      finish(0, event.shiftKey ? -1 : 1);
    } else if (key === "Escape") {
      event.preventDefault();
      cancel();
    } else if (editRef.current?.mode === "enter" && editRef.current.from === "cell" && key.startsWith("Arrow")) {
      event.preventDefault();
      finish(key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : 0, key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : 0);
    }
  };

  const clear = () => {
    const changes: Patch[] = [];
    for (let r = area.r1; r <= Math.min(area.r2, grid.data.length - 1); r++) for (let c = area.c1; c <= area.c2; c++) if (raw(r, c) !== "") changes.push({ r, c, v: "" });
    if (changes.length) apply(patch(grid, changes), "已清除");
  };
  const restyle = (change: (style: CellStyle | undefined) => CellStyle, message: string) => {
    const changes: Patch[] = [];
    for (let r = area.r1; r <= Math.min(area.r2, rows - 5); r++) for (let c = area.c1; c <= Math.min(area.c2, columns - 3); c++) changes.push({ r, c, s: change(styleOf(r, c)) });
    if (changes.length) apply(patch(grid, changes), message);
  };
  const toggleBold = () => {
    const next = !bold(sel.r, sel.c);
    restyle((style) => ({ ...style, bold: next }), next ? "已加粗" : "已取消加粗");
  };
  const setFormat = (format: Format) => restyle((style) => ({ ...style, format }), `已设为${FORMATS[format].label}格式`);
  const sortBy = (direction: 1 | -1) =>
    apply(sort(grid, sel.c, direction, value), `已按 ${columnName(sel.c)} 列${direction === 1 ? "升序" : "降序"}排序`);
  const insertAt = (kind: "row" | "col", after = false) => {
    const at = kind === "row" ? (after ? area.r2 + 1 : area.r1) : after ? area.c2 + 1 : area.c1;
    apply(
      insert(grid, kind, at),
      kind === "row"
        ? `已在第 ${(after ? area.r2 : area.r1) + 1} 行${after ? "下方" : "上方"}插入行`
        : `已在 ${columnName(after ? area.c2 : area.c1)} 列${after ? "右侧" : "左侧"}插入列`,
    );
    if (!after) setSel((current) => (kind === "row" ? { ...current, r: current.r + 1, r2: current.r2 + 1 } : { ...current, c: current.c + 1, c2: current.c2 + 1 }));
  };
  const removeAt = (kind: "row" | "col") => {
    const [from, to] = kind === "row" ? [area.r1, area.r2] : [area.c1, area.c2];
    if (!(kind === "row" ? from < grid.data.length : from < (grid.data[0]?.length ?? 0))) return announce("这里没有可删除的内容");
    apply(
      remove(grid, kind, from, to),
      kind === "row"
        ? from === to ? `已删除第 ${from + 1} 行` : `已删除第 ${from + 1} 至 ${to + 1} 行`
        : from === to ? `已删除 ${columnName(from)} 列` : `已删除 ${columnName(from)} 至 ${columnName(to)} 列`,
    );
    go(kind === "row" ? from : sel.r, kind === "row" ? sel.c : from);
  };
  const copy = (cut: boolean) => {
    const rawCells: string[][] = [];
    const styles: (CellStyle | undefined)[][] = [];
    const lines: string[] = [];
    for (let r = area.r1; r <= area.r2; r++) {
      rawCells.push([]);
      styles.push([]);
      const line: string[] = [];
      for (let c = area.c1; c <= area.c2; c++) {
        rawCells.at(-1)!.push(raw(r, c));
        styles.at(-1)!.push(styleOf(r, c));
        line.push(shown(r, c));
      }
      lines.push(line.join("\t"));
    }
    const text = lines.join("\n");
    clip.current = { text, raw: rawCells, style: styles, r: area.r1, c: area.c1, cut };
    const size = (area.r2 - area.r1 + 1) * (area.c2 - area.c1 + 1);
    announce(`已${cut ? "剪切" : "复制"}${size === 1 ? ` ${cellName(area.r1, area.c1)}` : ` ${whole.format(size)} 个单元格`}`);
    return text;
  };
  const paste = (input: string) => {
    const text = input.replace(/\r\n?/g, "\n").replace(/\n$/, "");
    const own = clip.current && clip.current.text === text ? clip.current : null;
    const cells = own ? own.raw : text.split("\n").map((line) => line.split("\t"));
    if (!cells.length || (!text && !own)) return;
    let next = grid;
    if (own?.cut) {
      const cleared: Patch[] = [];
      for (let r = 0; r < own.raw.length; r++) for (let c = 0; c < own.raw[r].length; c++) cleared.push({ r: own.r + r, c: own.c + c, v: "", s: undefined });
      next = patch(next, cleared);
    }
    const changes: Patch[] = [];
    for (let r = 0; r < cells.length; r++)
      for (let c = 0; c < cells[r].length; c++)
        changes.push({
          r: area.r1 + r,
          c: area.c1 + c,
          v: own && !own.cut ? shiftFormula(cells[r][c], area.r1 - own.r, area.c1 - own.c) : cells[r][c],
          ...(own ? { s: own.style[r]?.[c] } : {}),
        });
    const span = Math.max(...cells.map((row) => row.length));
    apply(patch(next, changes), `已粘贴 ${changes.length === 1 ? "1 个单元格" : `${whole.format(changes.length)} 个单元格`}`);
    setSel({ r: area.r1, c: area.c1, r2: area.r1 + cells.length - 1, c2: area.c1 + span - 1 });
    if (own?.cut) clip.current = null;
  };
  /** Dragging the handle repeats the selection down or across, moving relative references along. */
  const fillDone = () => {
    const target = fillRef.current;
    setFillTo(null);
    if (!target) return;
    const down = Math.max(target.r - area.r2, area.r1 - target.r, 0);
    const across = Math.max(target.c - area.c2, area.c1 - target.c, 0);
    if (!down && !across) return;
    const height = area.r2 - area.r1 + 1;
    const span = area.c2 - area.c1 + 1;
    const box =
      down >= across
        ? { r1: Math.min(area.r1, target.r), r2: Math.max(area.r2, target.r), c1: area.c1, c2: area.c2 }
        : { r1: area.r1, r2: area.r2, c1: Math.min(area.c1, target.c), c2: Math.max(area.c2, target.c) };
    const changes: Patch[] = [];
    for (let r = box.r1; r <= box.r2; r++)
      for (let c = box.c1; c <= box.c2; c++) {
        if (r >= area.r1 && r <= area.r2 && c >= area.c1 && c <= area.c2) continue;
        const sr = area.r1 + ((((r - area.r1) % height) + height) % height);
        const sc = area.c1 + ((((c - area.c1) % span) + span) % span);
        changes.push({ r, c, v: shiftFormula(raw(sr, sc), r - sr, c - sc), s: styleOf(sr, sc) });
      }
    apply(patch(grid, changes), `已填充 ${whole.format(changes.length)} 个单元格`);
    setSel({ r: area.r1, c: area.c1, r2: box.r1 < area.r1 ? box.r1 : box.r2, c2: box.c1 < area.c1 ? box.c1 : box.c2 });
  };
  useEffect(() => {
    const up = () => {
      if (drag.current === "fill") fillDone();
      drag.current = null;
    };
    window.addEventListener("pointerup", up);
    return () => window.removeEventListener("pointerup", up);
  });

  const resize = (column: number) => (event: ReactPointerEvent<HTMLSpanElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const before = grid;
    const startX = event.clientX;
    const startWidth = widthOf(column);
    const handle = event.currentTarget;
    const scroller = wrap.current;
    const scale = (scroller?.offsetWidth && scroller.getBoundingClientRect().width / scroller.offsetWidth) || 1;
    handle.setPointerCapture(event.pointerId);
    const widths = (size: number) => {
      const list = [...before.widths];
      while (list.length <= column) list.push(COLUMN);
      list[column] = Math.round(clamp(size, 32, 480));
      return list;
    };
    const move = (moveEvent: PointerEvent) => setGrid((current) => ({ ...current, widths: widths(startWidth + (moveEvent.clientX - startX) / scale) }));
    const up = (upEvent: PointerEvent) => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
      if (upEvent.clientX === startX) return setGrid(before);
      const next = { ...before, widths: widths(startWidth + (upEvent.clientX - startX) / scale) };
      commit(before, next, `${columnName(column)} 列宽 ${next.widths[column]} 像素`);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
  };
  const autoFit = (column: number) => {
    const list = [...grid.widths];
    while (list.length <= column) list.push(COLUMN);
    list[column] = fitColumn(grid, column);
    apply({ ...grid, widths: list }, `${columnName(column)} 列已适应内容宽度`);
  };

  const keys = (event: ReactKeyboardEvent<HTMLTableElement>) => {
    if (event.target !== gridRef.current) return;
    const mod = event.metaKey || event.ctrlKey;
    if (isMenuKey(event)) {
      event.preventDefault();
      menu.openOn(document.getElementById(cellId(sel.r, sel.c)), "cells", gridRef.current);
      return;
    }
    const key = event.key;
    const arrow = ({ ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] } as Record<string, [number, number]>)[key];
    if (arrow) {
      event.preventDefault();
      const [dr, dc] = arrow;
      if (event.shiftKey) {
        const [r, c] = mod ? jump(sel.r2, sel.c2, dr, dc) : [sel.r2 + dr, sel.c2 + dc];
        return extend(r, c);
      }
      const [r, c] = mod ? jump(sel.r, sel.c, dr, dc) : [sel.r + dr, sel.c + dc];
      return go(r, c);
    }
    if (key === "Tab") {
      const c = sel.c + (event.shiftKey ? -1 : 1);
      if (c < 0 || c >= columns) return;
      event.preventDefault();
      return go(sel.r, c);
    }
    if (key === "Enter") {
      event.preventDefault();
      return go(sel.r + (event.shiftKey ? -1 : 1), sel.c);
    }
    if (key === "F2") {
      event.preventDefault();
      return startEdit("edit");
    }
    if (key === "Delete" || key === "Backspace") {
      event.preventDefault();
      return clear();
    }
    if (key === "Home") {
      event.preventDefault();
      return go(mod ? 0 : sel.r, 0);
    }
    if (key === "End" && mod) {
      event.preventDefault();
      return go(grid.data.length - 1, (grid.data[0]?.length ?? 1) - 1);
    }
    if (mod && !event.altKey) {
      const letter = key.toLowerCase();
      if (letter === "a") {
        event.preventDefault();
        setSel({ r: 0, c: 0, r2: grid.data.length - 1, c2: (grid.data[0]?.length ?? 1) - 1 });
        announce("已选中全部单元格");
      } else if (letter === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
      } else if (letter === "y") {
        event.preventDefault();
        redo();
      } else if (letter === "b") {
        event.preventDefault();
        toggleBold();
      } else if (letter === "c" || letter === "x") {
        // The copy event writes the clipboard; this is the fallback when it doesn't fire.
        const text = copy(letter === "x");
        native.current = false;
        window.setTimeout(() => !native.current && copyText(text));
      } else if (letter === "v") {
        native.current = false;
        window.setTimeout(async () => {
          if (native.current) return;
          const text = await readText();
          paste(text ?? clip.current?.text ?? "");
        });
      }
      return;
    }
    if (key.length === 1 && !event.altKey) {
      event.preventDefault();
      startEdit("enter", key);
    }
  };

  /** While a formula waits for an operand, a click adds that cell's reference instead of moving. */
  const cellDown = (r: number, c: number, event: ReactPointerEvent) => {
    const current = editRef.current;
    if (current && current.text.startsWith("=") && /[=(+\-*/,:<>&^]$/.test(current.text) && (current.r !== r || current.c !== c)) {
      event.preventDefault();
      setEdit({ ...current, text: current.text + cellName(r, c) });
      (current.from === "bar" ? barInput : cellInput).current?.focus();
      return;
    }
    if (event.button !== 0) return;
    if (current && (current.r !== r || current.c !== c)) finish(0, 0, false);
    if (current && current.r === r && current.c === c) return;
    if (event.shiftKey) extend(r, c);
    else {
      setSel({ r, c, r2: r, c2: c });
      drag.current = "cells";
    }
  };
  const columnDown = (c: number, event: ReactPointerEvent) => {
    if (event.button !== 0) return;
    finish(0, 0, false);
    if (event.shiftKey) setSel((current) => ({ ...current, r: 0, r2: rows - 1, c2: c }));
    else setSel({ r: 0, c, r2: rows - 1, c2: c });
    drag.current = "cols";
  };
  const rowDown = (r: number, event: ReactPointerEvent) => {
    if (event.button !== 0) return;
    finish(0, 0, false);
    if (event.shiftKey) setSel((current) => ({ ...current, c: 0, c2: columns - 1, r2: r }));
    else setSel({ r, c: 0, r2: r, c2: columns - 1 });
    drag.current = "rows";
  };

  const multiple = area.r1 !== area.r2 || area.c1 !== area.c2;
  const totals = (() => {
    if (!multiple) return null;
    const list: number[] = [];
    for (let r = area.r1; r <= Math.min(area.r2, grid.data.length - 1); r++)
      for (let c = area.c1; c <= area.c2; c++) {
        const result = value(r, c);
        if (typeof result === "number") list.push(result);
      }
    if (!list.length) return null;
    const sum = list.reduce((total, item) => total + item, 0);
    return { sum, average: sum / list.length, count: list.length };
  })();
  const reference = multiple ? `${cellName(area.r1, area.c1)}:${cellName(area.r2, area.c2)}` : cellName(sel.r, sel.c);
  const format = styleOf(sel.r, sel.c)?.format ?? "general";
  const total = left(columns);
  const estimate = { left: left(area.c1), top: HEAD + area.r1 * ROW, width: left(area.c2 + 1) - left(area.c1), height: (area.r2 - area.r1 + 1) * ROW };
  const rangeRing = useRef<HTMLDivElement>(null);
  const cellRing = useRef<HTMLDivElement>(null);
  // The rings follow the cells as they really are – wrapped text and resized columns included.
  useLayoutEffect(() => {
    const scroller = wrap.current;
    if (!scroller) return;
    const rect = (r: number, c: number) => document.getElementById(cellId(r, c))?.getBoundingClientRect();
    const first = rect(area.r1, area.c1);
    const last = rect(area.r2, area.c2);
    const active = rect(sel.r, sel.c);
    if (!first || !last || !active) return;
    const frame = scroller.getBoundingClientRect();
    const scale = (scroller.offsetWidth && frame.width / scroller.offsetWidth) || 1;
    const place = (element: HTMLElement | null, from: DOMRect, to: DOMRect) => {
      if (!element) return;
      element.style.left = `${(from.left - frame.left) / scale + scroller.scrollLeft}px`;
      element.style.top = `${(from.top - frame.top) / scale + scroller.scrollTop}px`;
      element.style.width = `${(to.right - from.left) / scale}px`;
      element.style.height = `${(to.bottom - from.top) / scale}px`;
    };
    place(rangeRing.current, first, last);
    place(cellRing.current, active, active);
  });
  const fillBox = fillTo
    ? (() => {
        const vertical = Math.max(fillTo.r - area.r2, area.r1 - fillTo.r, 0) >= Math.max(fillTo.c - area.c2, area.c1 - fillTo.c, 0);
        const r1 = vertical ? Math.min(area.r1, fillTo.r) : area.r1;
        const r2 = vertical ? Math.max(area.r2, fillTo.r) : area.r2;
        const c1 = vertical ? area.c1 : Math.min(area.c1, fillTo.c);
        const c2 = vertical ? area.c2 : Math.max(area.c2, fillTo.c);
        return { left: left(c1), top: HEAD + r1 * ROW, width: left(c2 + 1) - left(c1), height: (r2 - r1 + 1) * ROW };
      })()
    : null;
  const column = columnName(sel.c);
  const roomy = width >= 360;
  const structure: MenuEntry[] = [
    { label: "在上方插入行", icon: "insertRowAbove", onSelect: () => insertAt("row") },
    { label: "在左侧插入列", icon: "insertColumnLeft", onSelect: () => insertAt("col") },
    { label: area.r1 === area.r2 ? "删除行" : "删除这些行", icon: "deleteRow", divider: !roomy, onSelect: () => removeAt("row") },
    { label: area.c1 === area.c2 ? "删除列" : "删除这些列", icon: "deleteColumn", onSelect: () => removeAt("col") },
  ];
  const refocus = () => window.setTimeout(() => gridRef.current?.focus({ preventScroll: true }));
  const within = (r: number, c: number) => r >= area.r1 && r <= area.r2 && c >= area.c1 && c <= area.c2;
  const contextItems = (): MenuEntry[] => [
    { label: "剪切", icon: "cut", shortcut: `${MOD}X`, onSelect: () => copyText(copy(true)) },
    { label: "复制", icon: "copy", shortcut: `${MOD}C`, onSelect: () => copyText(copy(false)) },
    {
      label: "粘贴",
      icon: "paste",
      shortcut: `${MOD}V`,
      onSelect: async () => {
        const text = await readText();
        if (text === null && !clip.current) return announce(`请按 ${MOD}V 粘贴，浏览器不允许在这里读取剪贴板`);
        paste(text ?? clip.current?.text ?? "");
      },
    },
    {
      label: "插入",
      icon: "plus",
      divider: true,
      submenu: [
        { label: "上方插入行", icon: "insertRowAbove", onSelect: () => insertAt("row") },
        { label: "下方插入行", icon: "insertRowBelow", onSelect: () => insertAt("row", true) },
        { label: "左侧插入列", icon: "insertColumnLeft", divider: true, onSelect: () => insertAt("col") },
        { label: "右侧插入列", icon: "insertColumnRight", onSelect: () => insertAt("col", true) },
      ],
    },
    {
      label: "删除",
      icon: "trash",
      submenu: [
        { label: "清除内容", icon: "eraser", shortcut: "⌫", onSelect: clear },
        { label: area.r1 === area.r2 ? "删除行" : "删除这些行", icon: "deleteRow", divider: true, onSelect: () => removeAt("row") },
        { label: area.c1 === area.c2 ? "删除列" : "删除这些列", icon: "deleteColumn", onSelect: () => removeAt("col") },
      ],
    },
    {
      label: "排序",
      icon: "sortAz",
      submenu: [
        { label: `按 ${column} 列升序`, icon: "sortAz", onSelect: () => sortBy(1) },
        { label: `按 ${column} 列降序`, icon: "sortZa", onSelect: () => sortBy(-1) },
      ],
    },
    {
      label: "格式",
      icon: "format",
      submenu: [
        { label: "粗体", icon: "bold", shortcut: `${MOD}B`, checked: bold(sel.r, sel.c), onSelect: toggleBold },
        ...(Object.keys(FORMATS) as Format[]).map((key, index) => ({
          label: FORMATS[key].label,
          icon: FORMATS[key].icon,
          checked: key === format,
          divider: index === 0,
          onSelect: () => setFormat(key),
        })),
      ],
    },
  ];

  return (
    <div className="ac-sh">
      <Toolbar label="表格" className="ac-sh-tools">
        <span className="ac-tb-group">
          <ToolButton icon="undo" label="撤销" keys={`${MOD}Z`} disabled={!book.past.length} onClick={undo} />
          <ToolButton icon="redo" label="重做" keys={`${SHIFT}${MOD}Z`} disabled={!book.future.length} onClick={redo} />
        </span>
        <span className="ac-tb-group">
          <ToolButton icon="bold" label="粗体" keys={`${MOD}B`} pressed={bold(sel.r, sel.c)} onClick={toggleBold} />
          <ToolMenu
            icon={FORMATS[format].icon}
            label="数字格式"
            text={width >= 400 ? FORMATS[format].label : undefined}
            items={(Object.keys(FORMATS) as Format[]).map((key) => ({ label: FORMATS[key].label, icon: FORMATS[key].icon, checked: key === format, onSelect: () => setFormat(key) }))}
            after={refocus}
          />
        </span>
        <span className="ac-tb-group">
          <ToolButton icon="sortAz" label={`按 ${column} 列升序排序`} onClick={() => sortBy(1)} />
          <ToolButton icon="sortZa" label={`按 ${column} 列降序排序`} onClick={() => sortBy(-1)} />
        </span>
        <span className="ac-tb-group">
          {roomy ? (
            <>
              <ToolButton icon="insertRowAbove" label="在上方插入行" onClick={() => insertAt("row")} />
              <ToolButton icon="insertColumnLeft" label="在左侧插入列" onClick={() => insertAt("col")} />
              <ToolMenu icon="trash" label="删除" items={structure.slice(2)} align="end" after={refocus} />
            </>
          ) : (
            <ToolMenu icon="rowsColumns" label="行和列" items={structure} align="end" after={refocus} />
          )}
        </span>
      </Toolbar>
      <div className="ac-sh-bar">
        <input
          className="ac-sh-ref ac-num"
          aria-label="单元格引用，输入引用可跳转"
          value={refText ?? reference}
          spellCheck={false}
          onFocus={(event) => {
            setRefText(reference);
            event.currentTarget.select();
          }}
          onChange={(event) => setRefText(event.target.value)}
          onBlur={() => setRefText(null)}
          onKeyDown={(event) => {
            event.stopPropagation();
            if (event.key === "Escape") {
              event.preventDefault();
              gridRef.current?.focus();
            }
            if (event.key !== "Enter") return;
            event.preventDefault();
            const match = /^\s*([A-Za-z]{1,3})(\d+)(?::([A-Za-z]{1,3})(\d+))?\s*$/.exec(refText ?? "");
            if (!match) return announce("不是有效的单元格引用");
            const r = Number(match[2]) - 1;
            const c = columnIndex(match[1]);
            setSel({
              r: clamp(r, 0, rows - 1),
              c: clamp(c, 0, columns - 1),
              r2: clamp(match[4] ? Number(match[4]) - 1 : r, 0, rows - 1),
              c2: clamp(match[3] ? columnIndex(match[3]) : c, 0, columns - 1),
            });
            gridRef.current?.focus();
          }}
        />
        <span className="ac-sh-fx" aria-hidden="true">fx</span>
        <input
          ref={barInput}
          className="ac-sh-formula"
          aria-label={`${cellName(sel.r, sel.c)} 的内容`}
          value={edit ? edit.text : raw(sel.r, sel.c)}
          spellCheck={false}
          onFocus={() => !editRef.current && setEdit({ r: sel.r, c: sel.c, text: raw(sel.r, sel.c), mode: "edit", from: "bar" })}
          onChange={(event) => {
            const text = event.target.value;
            setEdit((current) => ({ ...(current ?? { r: sel.r, c: sel.c, mode: "edit" }), from: "bar", text }));
          }}
          onKeyDown={editKeys}
          onBlur={() => finish(0, 0, false)}
        />
      </div>
      <div ref={wrap} className="ac-sh-wrap">
        <table
          ref={gridRef}
          className="ac-sh-grid"
          role="grid"
          tabIndex={0}
          aria-label={`${name}，表格`}
          aria-multiselectable="true"
          aria-rowcount={rows + 1}
          aria-colcount={columns + 1}
          aria-activedescendant={cellId(sel.r, sel.c)}
          style={{ width: `max(100%, ${total}px)` }}
          onKeyDown={keys}
          onContextMenu={(event) => {
            if ((event.target as HTMLElement).closest("input")) return;
            event.preventDefault();
            finish(0, 0, false);
            gridRef.current?.focus({ preventScroll: true });
            menu.open(event.clientX, event.clientY, "cells", gridRef.current);
          }}
          onCopy={(event) => {
            if (event.target !== gridRef.current) return;
            event.preventDefault();
            native.current = true;
            try {
              event.clipboardData.setData("text/plain", clip.current?.text ?? copy(false));
            } catch {}
          }}
          onCut={(event) => {
            if (event.target !== gridRef.current) return;
            event.preventDefault();
            native.current = true;
            try {
              event.clipboardData.setData("text/plain", clip.current?.text ?? copy(true));
            } catch {}
          }}
          onPaste={(event) => {
            if (event.target !== gridRef.current) return;
            event.preventDefault();
            native.current = true;
            let text = "";
            try {
              text = event.clipboardData.getData("text/plain");
            } catch {
              text = clip.current?.text ?? "";
            }
            paste(text || clip.current?.text || "");
          }}
        >
          <colgroup>
            <col style={{ width: GUTTER }} />
            {Array.from({ length: columns }, (_, c) => (
              <col key={c} style={{ width: widthOf(c) }} />
            ))}
            <col />
          </colgroup>
          <thead>
            <tr role="row" aria-rowindex={1}>
              <th
                className="ac-sh-corner"
                role="columnheader"
                aria-label="全选"
                onPointerDown={(event) => {
                  if (event.button !== 0) return;
                  finish(0, 0, false);
                  setSel({ r: 0, c: 0, r2: rows - 1, c2: columns - 1 });
                }}
              />
              {Array.from({ length: columns }, (_, c) => (
                <th
                  key={c}
                  className="ac-sh-col"
                  role="columnheader"
                  aria-label={`${columnName(c)} 列`}
                  data-on={(c >= area.c1 && c <= area.c2) || undefined}
                  onPointerDown={(event) => columnDown(c, event)}
                  onContextMenu={() => (!within(0, c) || area.r1 !== 0 || area.r2 !== rows - 1 ? setSel({ r: 0, c, r2: rows - 1, c2: c }) : undefined)}
                  onPointerEnter={() => drag.current === "cols" && setSel((current) => ({ ...current, c2: c }))}
                >
                  {columnName(c)}
                  <span className="ac-sh-resize" aria-hidden="true" onPointerDown={resize(c)} onDoubleClick={() => autoFit(c)} />
                </th>
              ))}
              <th className="ac-sh-pad" aria-hidden="true" />
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, r) => (
              <tr key={r} role="row" aria-rowindex={r + 2}>
                <th
                  className="ac-sh-row ac-num"
                  role="rowheader"
                  aria-label={`第 ${r + 1} 行`}
                  data-on={(r >= area.r1 && r <= area.r2) || undefined}
                  onPointerDown={(event) => rowDown(r, event)}
                  onContextMenu={() => (!within(r, 0) || area.c1 !== 0 || area.c2 !== columns - 1 ? setSel({ r, c: 0, r2: r, c2: columns - 1 }) : undefined)}
                  onPointerEnter={() => drag.current === "rows" && setSel((current) => ({ ...current, r2: r }))}
                >
                  {r + 1}
                </th>
                {Array.from({ length: columns }, (_, c) => {
                  const result = value(r, c);
                  const text = display(raw(r, c), result, styleOf(r, c)?.format);
                  const selected = within(r, c);
                  const editing = edit && edit.r === r && edit.c === c;
                  return (
                    <td
                      key={c}
                      id={cellId(r, c)}
                      role="gridcell"
                      className="ac-sh-cell"
                      aria-selected={selected}
                      aria-label={`${text || "空"}，${cellName(r, c)}`}
                      data-num={typeof result === "number" || undefined}
                      data-err={isError(result) || undefined}
                      data-bold={bold(r, c) || undefined}
                      data-sel={(selected && multiple && (r !== sel.r || c !== sel.c)) || undefined}
                      onPointerDown={(event) => cellDown(r, c, event)}
                      onContextMenu={() => !within(r, c) && setSel({ r, c, r2: r, c2: c })}
                      onPointerEnter={() => {
                        if (drag.current === "cells") extend(r, c);
                        else if (drag.current === "fill") setFillTo({ r, c });
                      }}
                      onDoubleClick={() => {
                        setSel({ r, c, r2: r, c2: c });
                        setEdit({ r, c, text: raw(r, c), mode: "edit", from: "cell" });
                      }}
                    >
                      {editing && edit.from === "cell" ? (
                        <input
                          ref={cellInput}
                          className="ac-sh-input"
                          aria-label={`编辑 ${cellName(r, c)}`}
                          value={edit.text}
                          spellCheck={false}
                          style={{ minWidth: widthOf(c) }}
                          size={Math.max(1, edit.text.length + 2)}
                          onChange={(event) => {
                            const next = event.target.value;
                            setEdit((current) => current && { ...current, text: next });
                          }}
                          onKeyDown={editKeys}
                          onBlur={(event) => {
                            if (event.relatedTarget === barInput.current) setEdit((current) => current && { ...current, from: "bar" });
                            else finish(0, 0, false);
                          }}
                        />
                      ) : editing ? (
                        edit.text
                      ) : (
                        text
                      )}
                    </td>
                  );
                })}
                <td className="ac-sh-pad" aria-hidden="true" />
              </tr>
            ))}
          </tbody>
        </table>
        {multiple ? <div ref={cellRing} className="ac-sh-ring ac-sh-ring--cell" aria-hidden="true" /> : null}
        <div ref={rangeRing} className="ac-sh-ring" data-range={multiple || undefined} style={estimate} aria-hidden="true">
          <span
            className="ac-sh-handle"
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              event.preventDefault();
              event.stopPropagation();
              finish(0, 0, false);
              drag.current = "fill";
              gridRef.current?.focus({ preventScroll: true });
            }}
          />
        </div>
        {fillBox ? <div className="ac-sh-fill" style={fillBox} aria-hidden="true" /> : null}
      </div>
      <ContextMenu menu={menu} label={reference} items={contextItems} />
      <div className="ac-sh-status ac-num" aria-hidden={!totals || undefined}>
        {totals ? (
          <>
            <span>求和 <b>{short.format(totals.sum)}</b></span>
            <span>平均值 <b>{short.format(totals.average)}</b></span>
            <span>计数 <b>{whole.format(totals.count)}</b></span>
          </>
        ) : null}
      </div>
      {status}
    </div>
  );
}
