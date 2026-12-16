"use client";

import { KalosButton } from "@/registry/kalos/kalos-button";
import { FlaskConical, Layers, Pencil, Search, Settings, SquareTerminal, Wrench } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  compactionDefaults as defaults,
  compactionCss,
  compactionStyleHref,
} from "@/components/ui/kalos-context-compaction-styles";

export type ContextApp = { name: string; path?: string; icon?: ReactNode; color?: string; tile?: string };
export type ContextEntry = {
  id: string;
  kind: "user" | "assistant" | "tool" | "tools" | "system" | "summary" | "file";
  label: string;
  tokens: number;
  replaces?: readonly string[];
  before?: number;
  count?: number;
  apps?: readonly ContextApp[];
  total?: number;
};
export type KalosContextCompactionProps = {
  entries: readonly ContextEntry[];
  limit: number;
  threshold?: number;
  compacting?: readonly string[];
  title?: string;
  model?: string;
  rows?: number;
  onCompact?: () => void;
  className?: string;
};
const keys = { user: "你", assistant: "智能体", tool: "工具", file: "文件", summary: "摘要" };
const names = { ...keys, tools: "工具定义", system: "系统" };
const sum = (entries: readonly ContextEntry[]) => entries.reduce((n, e) => n + e.tokens, 0);
function fmt(n: number) {
  const rounded = Math.round(n);
  if (rounded < 1000) return String(rounded);
  const unit = rounded >= 1e6 ? 1e6 : 1000;
  return Number((rounded / unit).toFixed(rounded >= 100 * unit ? 0 : 1)) + (unit === 1000 ? "K" : "M");
}
function Dots() {
  return (
    <span className="kcc-dots">
      {Array.from({ length: 9 }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  );
}
function Mark({ entry: { kind, label } }: { entry: ContextEntry }) {
  if (kind === "assistant" || kind === "user") return <Dots />;
  if (kind === "file") {
    const ext = label.split(".").at(-1)?.slice(0, 4).toLowerCase() || "";
    const color =
      ({ tsx: "ts", jsx: "js", ts: "ts", js: "js", md: "md", json: "json", css: "css" } as Record<string, string>)[
        ext
      ] || "file";
    return (
      <span className="kcc-doc">
        <span style={{ color: "var(--kcc-" + color + ")" }}>{ext.toUpperCase()}</span>
      </span>
    );
  }
  const Icon =
    kind === "system"
      ? Settings
      : kind === "tools"
        ? Wrench
        : kind === "summary"
          ? Layers
          : /search/i.test(label)
            ? Search
            : /test/i.test(label)
              ? FlaskConical
              : /edit|write/i.test(label)
                ? Pencil
                : SquareTerminal;
  return <Icon size={16} strokeWidth={1.25} />;
}
function Tile({ app }: { app: ContextApp }) {
  return (
    <span className="kcc-tile" style={{ backgroundColor: app.tile, color: app.color }}>
      {app.icon ??
        (app.path ? (
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d={app.path} />
          </svg>
        ) : (
          app.name[0]
        ))}
    </span>
  );
}
function Line({ entry, small = false }: { entry: ContextEntry; small?: boolean }) {
  const { kind, label, tokens, apps, total = apps?.length ?? 0, count, before } = entry;
  return (
    <div className="kcc-line" data-kind={kind}>
      <span aria-hidden className="kcc-icon" style={{ color: "var(--kcc-" + kind + ")" }}>
        <Mark entry={entry} />
      </span>
      <span className="kcc-label">{label}</span>
      {!small && !!apps?.length && (
        <span className="kcc-apps">
          {apps.slice(0, 3).map((a) => (
            <Tile app={a} key={a.name} />
          ))}
          {total > 3 && <span>+{total - 3}</span>}
        </span>
      )}
      {!small && kind === "summary" && (
        <span className="kcc-before">
          {count != null && count + " 条"}
          {before != null && (
            <>
              {" "}
              · <s>{fmt(before)}</s>
            </>
          )}
        </span>
      )}
      <span className="kcc-number">{fmt(tokens)}</span>
    </div>
  );
}
function Details({ entry, items, id, top }: { entry: ContextEntry; items: ContextEntry[]; id: string; top: number }) {
  const summary = entry.kind === "summary";
  return (
    <div id={id} className="kcc-details" style={{ top }}>
      <div className="kcc-heading">
        <strong>{summary ? (entry.count ?? items.length) + " 条记录合并为一条摘要" : entry.label}</strong>
        <span>
          {summary && entry.before != null
            ? fmt(entry.before) + " → " + fmt(entry.tokens)
            : fmt(entry.tokens) + " tokens"}
        </span>
      </div>
      {summary ? (
        <>
          {items.slice(0, 8).map((item) => (
            <Line key={item.id} entry={item} small />
          ))}
          {items.length > 8 && <div className="kcc-more">另有 {items.length - 8} 条</div>}
        </>
      ) : (
        <div className="kcc-grid">
          {entry.apps?.map((app) => (
            <div key={app.name}>
              <Tile app={app} />
              <span>{app.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
type Fold = { id: string; progress: number };
type History = {
  entries: readonly ContextEntry[];
  groups: Map<string, ContextEntry[]>;
  fold?: Fold;
  announcement?: string;
};
function reconcile(old: History, entries: readonly ContextEntry[]): History {
  const groups = new Map<string, ContextEntry[]>();
  let fold = old.fold && entries.some((e) => e.id === old.fold?.id) ? old.fold : undefined;
  for (const e of entries) {
    if (e.kind !== "summary") continue;
    const existing = old.groups.get(e.id);
    if (existing) {
      groups.set(e.id, existing);
      continue;
    }
    const ids = new Set(e.replaces);
    const items = old.entries.filter((row) => ids.has(row.id));
    if (items.length) {
      groups.set(e.id, items);
      fold = { id: e.id, progress: 0 };
    }
  }
  return { entries, groups, fold, announcement: old.announcement };
}

export function KalosContextCompaction({
  entries,
  limit,
  compacting = [],
  threshold = 0.8,
  rows = 7,
  title = "Context",
  model,
  onCompact,
  className = "",
}: KalosContextCompactionProps) {
  const [history, setHistory] = useState<History>({ entries, groups: new Map() });
  const [hover, setHover] = useState<string>();
  const [focus, setFocus] = useState<string>();
  const [pinned, setPinned] = useState<string>();
  const [dismissed, setDismissed] = useState<string>();
  const [scroll, setScroll] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const detailId = useId();
  if (history.entries !== entries) setHistory(reconcile(history, entries));
  const { groups, fold } = history;
  const folding = fold?.id;
  useLayoutEffect(() => {
    if (!folding) return;
    const start = performance.now();
    let frame: number;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / defaults.foldDuration));
      setHistory((h) => {
        if (h.fold?.id !== folding) return h;
        if (t < 1) return { ...h, fold: { id: folding, progress: 1 - (1 - t) ** 2 } };
        const source = h.groups.get(folding) ?? [];
        const target = h.entries.find((e) => e.id === folding);
        return {
          ...h,
          fold: undefined,
          announcement:
            "已压缩 " + source.length + " 条记录，" + fmt(sum(source)) + " → " + fmt(target?.tokens ?? 0) + " tokens",
        };
      });
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [folding]);
  const busy = compacting.length > 0;
  const last = entries.at(-1)?.id;
  const height = Math.max(1, rows) * defaults.row;
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    if (busy || folding) el.scrollTo({ top: 0, behavior: folding ? "instant" : "smooth" });
    else if (!el.contains(document.activeElement)) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [last, busy, folding, height]);
  useEffect(() => {
    if (!pinned) return;
    function outside(e: PointerEvent) {
      if (!(
        e.target instanceof Element &&
        root.current?.contains(e.target) &&
        e.target.closest(".kcc-row,.kcc-details")
      ))
        setPinned(undefined);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [pinned]);
  const shown = entries.map((e) => {
    const items = groups.get(e.id);
    if (!items) return e;
    const before = e.before ?? sum(items);
    return {
      ...e,
      before,
      count: e.count ?? items.length,
      tokens: fold?.id === e.id ? e.tokens + (before - e.tokens) * (1 - fold.progress) : e.tokens,
    };
  });
  if (pinned && !shown.some((e) => e.id === pinned)) setPinned(undefined);
  const active = [hover, focus].find((id) => id && shown.some((e) => e.id === id));
  const index = shown.findIndex((e) => e.id === (pinned ?? active));
  const selected = shown[index];
  const canOpen = (e: ContextEntry) => e.kind === "summary" || !!e.apps?.length;
  const top = (index + 1) * defaults.row - scroll;
  const open =
    selected && canOpen(selected) && selected.id !== dismissed && top > 0 && top <= height + defaults.row / 2;
  const used = sum(shown);
  const capacity = Math.max(1, limit);
  const near = used >= threshold * capacity;
  const tab = shown.some((e) => e.id === focus) ? focus : last;
  const openId = open ? selected.id : undefined;
  useEffect(() => {
    if (!openId) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPinned(undefined);
        setDismissed(openId);
      }
    }
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [openId]);
  function toggle(id: string) {
    const close = pinned === id;
    setPinned(close ? undefined : id);
    setDismissed(close ? id : undefined);
  }
  const meter = shown.flatMap((e) => {
    if (e.id !== fold?.id) return [e];
    const items = groups.get(e.id) ?? [];
    const before = sum(items) || 1;
    return items.map((item) => ({
      ...item,
      kind: fold.progress > 0.48 ? e.kind : item.kind,
      tokens: (item.tokens / before) * e.tokens,
    }));
  });
  return (
    <div
      className={"kalos-context-compaction " + className}
      ref={root}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setPinned(undefined);
          setDismissed(selected.id);
          e.stopPropagation();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setPinned(undefined);
          setFocus(undefined);
        }
      }}
    >
      <style href={compactionStyleHref} precedence="kalos">
        {compactionCss}
      </style>
      <div className="kcc-heading">
        <strong>{title}</strong>
        {model && <span className="kcc-model">{model}</span>}
        <div className="kcc-state" data-near={near}>
          {busy ? (
            <span className="kcc-status">
              <Dots />
              正在压缩 {compacting.length} 条
            </span>
          ) : (
            near && <span className="kcc-status">接近上限</span>
          )}
          <b>{Math.round((used / capacity) * 100)}%</b>
        </div>
      </div>
      <div
        className="kcc-meter"
        role="meter"
        aria-label="上下文用量"
        aria-valuenow={Math.min(used, capacity)}
        aria-valuemax={capacity}
        aria-valuetext={fmt(used) + " / " + fmt(capacity) + " tokens"}
      >
        <div className="kcc-track" onMouseLeave={() => setHover(undefined)}>
          {meter.map((e) => (
            <span
              key={e.id}
              className="kcc-slice"
              data-summary={groups.has(e.id)}
              onMouseEnter={() => {
                setHover(e.id);
                setDismissed(undefined);
              }}
              data-active={active ? active === e.id : undefined}
              data-busy={compacting.includes(e.id)}
              style={{ width: (e.tokens / capacity) * 100 + "%", backgroundColor: "var(--kcc-" + e.kind + ")" }}
            />
          ))}
        </div>
        <i style={{ left: threshold * 100 + "%" }} />
      </div>
      <div className="kcc-meta">
        <span>
          <b>{fmt(used)}</b> / {fmt(capacity)}
        </span>
        <span>
          剩余 {fmt(Math.max(0, capacity - used))}{" "}
          <span className="kcc-limit">· 达到 {fmt(capacity * threshold)} 时压缩</span>
        </span>
      </div>
      <div className="kcc-body" onMouseLeave={() => setHover(undefined)}>
        <div className="kcc-list" ref={list} style={{ height }} onScroll={(e) => setScroll(e.currentTarget.scrollTop)}>
          {shown.map((entry, i) => {
            const { id } = entry;
            const items = groups.get(id) ?? [];
            const progress = fold?.id === id ? fold.progress : 1;
            return (
              <div
                key={id}
                className="kcc-row"
                data-summary={items.length > 0}
                role={canOpen(entry) ? "button" : "group"}
                aria-expanded={canOpen(entry) ? !!open && selected.id === id : undefined}
                aria-describedby={open && selected.id === id ? detailId : undefined}
                aria-label={[
                  names[entry.kind],
                  entry.label,
                  entry.before != null ? fmt(entry.before) + " → " : "",
                  fmt(entry.tokens) + " tokens",
                ].join(" ")}
                tabIndex={id === tab ? 0 : -1}
                data-active={active === id}
                data-busy={compacting.includes(id)}
                style={progress < 1 ? { height: defaults.row * (1 + (items.length - 1) * (1 - progress)) } : undefined}
                onMouseEnter={() => {
                  setHover(id);
                  setDismissed(undefined);
                }}
                onFocus={(e) => {
                  if (e.currentTarget.matches(":focus-visible")) {
                    setHover(undefined);
                    setFocus(id);
                    setPinned(undefined);
                    setDismissed(undefined);
                  }
                }}
                onBlur={() => setFocus(undefined)}
                onClick={() => (canOpen(entry) ? toggle(id) : setPinned(undefined))}
                onKeyDown={(e) => {
                  if ((e.key === "Enter" || e.key === " ") && canOpen(entry)) {
                    e.preventDefault();
                    toggle(id);
                    return;
                  }
                  const next = (
                    { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: shown.length - 1 } as Record<string, number>
                  )[e.key];
                  if (next === undefined) return;
                  e.preventDefault();
                  setHover(undefined);
                  const row = list.current?.children[next] as HTMLElement | undefined;
                  row?.focus({ preventScroll: true });
                  row?.scrollIntoView({ block: "nearest" });
                }}
              >
                <div style={progress < 1 ? { opacity: Math.min(1, progress * 1.5) } : undefined}>
                  <Line entry={entry} />
                </div>
                {progress < 1 && (
                  <div aria-hidden className="kcc-fold" style={{ opacity: (1 - progress) ** 2 }}>
                    {items.map((item, j) => (
                      <div key={item.id} style={{ transform: "translateY(" + -j * defaults.row * progress + "px)" }}>
                        <Line entry={item} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {open && (
          <Details
            key={selected.id}
            entry={selected}
            id={detailId}
            top={top + 2}
            items={groups.get(selected.id) ?? []}
          />
        )}
      </div>
      {onCompact && (
        <div className="kcc-footer">
          <div className="kcc-keys">
            {Object.entries(keys).map(([kind, label]) => (
              <span key={kind}>
                <i style={{ backgroundColor: "var(--kcc-" + kind + ")" }} />
                {label}
              </span>
            ))}
          </div>
          <KalosButton
            type="button"
            variant="default"
            size="sm"
            className="h-7 px-2.5 font-normal"
            disabled={busy || !!fold}
            onClick={onCompact}
          >
            立即压缩
          </KalosButton>
        </div>
      )}
      <span className="kcc-live" aria-live="polite">
        {history.announcement}
      </span>
    </div>
  );
}
