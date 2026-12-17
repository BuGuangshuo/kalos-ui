"use client";

import {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useId,
  type ReactNode,
  type KeyboardEvent,
} from "react";
import { Switch } from "@base-ui/react/switch";
import {
  FileText,
  FolderOpen,
  Plus,
  Trash2,
  X,
  ExternalLink,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  memoryGraphCss,
  memoryGraphHref,
} from "@/components/ui/kalos-memory-graph-styles";

export type Memory = {
  id: string;
  text: string;
  source?: string;
  tag?: string;
  artifact?: { name: string; kind?: string; logo?: ReactNode; href?: string };
  via?: string;
  replaces?: string;
  outdated?: boolean;
  related?: readonly string[];
  learned?: number;
  uses?: number;
  disabled?: boolean;
};
export type MemoryTool = {
  id: string;
  name: string;
  logo?: ReactNode;
  access?: string;
  scope?: string;
  note?: string;
  used?: number;
  calls?: number;
  disabled?: boolean;
};
type Side = "memory" | "tool";
export type KalosMemoryGraphProps = {
  agent: { id: string; name: string; subtitle?: string; logo?: ReactNode };
  memories: readonly Memory[];
  tools?: readonly MemoryTool[];
  using?: readonly string[];
  recalling?: readonly string[];
  onToggle?: (kind: Side, id: string, enabled: boolean) => void;
  onForget?: (memory: Memory) => void;
  catalog?: readonly MemoryTool[];
  onAddTool?: (tool: MemoryTool) => void;
  onAddFiles?: (files: File[]) => void;
  onSelect?: (memory: Memory | null) => void;
  title?: string;
  now?: number;
  formatDate?: (ms: number) => string;
  className?: string;
};

function documentIcon(kind: string) {
  if (kind === "pdf")
    return (
      <svg viewBox="0 0 16 16" fill="none">
        <rect x="1" y="1" width="14" height="14" rx="3" fill="#c20c00" />
        <path
          stroke="#fff"
          strokeWidth=".85"
          d="M4 12C2 11 12 7 12 10C12 12 6 4 8 4C10 4 5 13 4 12Z"
        />
      </svg>
    );
  if (kind === "md")
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <rect x=".6" y="3.6" width="14.8" height="8.8" rx="1.5" />
        <path d="M3 10V6.5L5 8.7 7 6.5V10M11 6V10M9 8L11 10 13 8" />
      </svg>
    );
  if (kind !== "xlsx" && kind !== "docx") return null;
  const excel = kind === "xlsx";
  return (
    <svg viewBox="0 0 16 16" fill={excel ? "#107c41" : "#185abd"}>
      <rect x="5" y="1" width="11" height="14" rx="1" />
      <path fill="white" opacity=".25" d="M5 1H16V8H5Z" />
      <path fill="black" opacity=".22" d="M5 11H16V15H5Z" />
      <path stroke="white" opacity=".18" d="M5 4.5H16M10 1V15" />
      <rect y="4" width="9" height="9" rx="1" />
      <path
        fill="none"
        stroke="white"
        strokeWidth="1.15"
        d={
          excel
            ? "M2.8 6L6.2 11M6.2 6L2.8 11"
            : "M1.6 6L3 10.8 4.5 7 6 10.8 7.4 6"
        }
      />
    </svg>
  );
}
function artifactInfo(a: NonNullable<Memory["artifact"]>) {
  const kind = a.kind || a.name.split(".").pop()?.toLowerCase() || "";
  const types: Record<string, [string, string, string]> = {
    docx: ["Word", "#2864be", "W"],
    xlsx: ["Excel", "#107c41", "X"],
    pdf: ["PDF", "#cc1100", "∿"],
    md: ["Markdown", "transparent", "M↓"],
    chat: ["聊天", "#18bcff", ""],
    email: ["邮件", "#e44537", "M"],
    link: ["链接", "#397cff", "↗"],
  };
  const type = types[kind];
  return {
    kind: type?.[0] || kind,
    logo:
      a.logo ??
      documentIcon(kind) ??
      (type ? (
        <span
          className="kmg-file"
          data-format={kind}
          style={{ background: type[1] }}
        >
          {type[2]}
        </span>
      ) : (
        <FileText />
      )),
  };
}
function icon(t: MemoryTool) {
  return <span className="kmg-icon">{t.logo ?? t.name.slice(0, 1)}</span>;
}
const scope = (t: MemoryTool) =>
  [t.access, t.scope].filter(Boolean).join(" · ");
function ago(ms: number | undefined, now: number) {
  if (ms === undefined || !Number.isFinite(ms)) return "";
  const m = Math.max(0, Math.floor((now - ms) / 60000));
  return m < 1
    ? "刚刚"
    : m < 60
      ? m + " 分钟前"
      : m < 1440
        ? Math.floor(m / 60) + " 小时前"
        : Math.floor(m / 1440) + " 天前";
}
function mark(id: string) {
  const seed = Array.from(id).reduce((n, c) => n + c.charCodeAt(0), 0);
  return (
    <span className="kmg-mark">
      {Array.from({ length: 9 }, (_, i) => (
        <i
          key={i}
          style={{
            opacity: (seed + i * 5) % 7 < 2 ? 0.12 : 1,
            animationDelay: -((i * 7 + seed) % 11) * 0.11 + "s",
          }}
        />
      ))}
    </span>
  );
}

// Keep the six ports fixed as the ring fills from the middle out.
const order = [4, 2, 0, 1, 3, 5];
type Point = [number, number];

// Reverse the same bends for the inbound leg of a newly learned memory.
function connector(points: Point[]) {
  function path(stops: Point[]) {
    let d = "M" + stops[0].join(" ");
    for (let i = 1; i < stops.length - 1; i++) {
      const [x, y] = stops[i];
      const toward = ([a, b]: Point) =>
        [x + Math.sign(a - x) * 8, y + Math.sign(b - y) * 8].join(" ");
      d +=
        "L" +
        toward(stops[i - 1]) +
        "Q" +
        x +
        " " +
        y +
        " " +
        toward(stops[i + 1]);
    }
    return d + "L" + stops[stops.length - 1].join(" ");
  }
  return {
    d: path(points),
    inbound: path([...points].reverse()),
    port: points[0][0],
    py: points[0][1],
  };
}

function position(index: number, right: boolean, w: number, stack: number) {
  const mid = w / 2,
    dir = right ? 1 : -1,
    sign = index % 2 ? 1 : -1,
    level = Math.floor(index / 2);
  if (w < 640) {
    const y = 164 + stack * 86;
    const port = Math.max(0, mid - 112);
    return {
      x: 32,
      y,
      width: Math.max(0, w - 36),
      port,
      py: 54,
      d: `M${port} 54H16V${y - 8}q0 8 8 8H32`,
      inbound: `M32 ${y}H24q-8 0 -8 -8V54H${port}`,
    };
  }
  const width = Math.min(208, Math.floor((w - 344) / 2));
  const y = 296 + sign * [51, 147, 255][level];
  const x =
    mid +
    dir * [mid - 6 - width / 2, mid - 39 - width / 2, 137][level] -
    width / 2;
  if (level === 2) {
    const port = mid + dir * 92,
      turn = y - sign * 51,
      center = x + width / 2;
    return {
      x,
      y,
      width,
      ...connector([
        [port, 296 + sign * 50],
        [port, turn],
        [center, turn],
        [center, y - sign * 37],
      ]),
    };
  }
  const port = mid + dir * 112,
    end = x + (right ? 0 : width),
    py = 296 + sign * (level ? 32 : 11),
    bend = Math.round((port + end) / 2);
  return {
    x,
    y,
    width,
    ...connector([
      [port, py],
      [bend, py],
      [bend, y],
      [end, y],
    ]),
  };
}

function Light({ d, targetId }: { d: string; targetId: string }) {
  const group = useRef<SVGGElement>(null);
  useLayoutEffect(() => {
    const paths = Array.from(group.current!.querySelectorAll("path"));
    const length = paths[0].getTotalLength();
    const duration = Math.min(1500, 380 + length * 1.6);
    // Match Agent Crew: start the card wave 140ms before the beam finishes.
    const node = group.current!.ownerDocument.getElementById(targetId);
    const arrival = duration - 140;
    node?.style.setProperty("--kmg-arrival", arrival + "ms");
    // Keep existing wires visible while the light travels to a new card.
    const wire = node?.hasAttribute("data-new")
      ? node.ownerDocument.getElementById(targetId + "-wire")
      : null;
    const reveal = wire?.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { delay: arrival, duration: 240, easing: "ease", fill: "backwards" },
    );
    const animations = paths.map((path, i) => {
      const half = 22 - i * 2.75;
      path.style.strokeDasharray = 2 * half + " " + (length + 88);
      return path.animate(
        [half + 22, half - length - 22].map((offset) => ({
          strokeDashoffset: offset + "px",
        })),
        { duration, easing: "cubic-bezier(.45,0,.3,1)", fill: "both" },
      );
    });
    return () => {
      reveal?.cancel();
      animations.forEach((animation) => animation.cancel());
      node?.style.removeProperty("--kmg-arrival");
    };
  }, [d, targetId]);
  return (
    <g ref={group} className="kmg-light">
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={d} strokeOpacity={0.2} />
      ))}
    </g>
  );
}
type Panel =
  { side: Side; id: string } | { side: "agent"; id: "add" | "prompt" };
const ease = [0.32, 0.72, 0.24, 1] as const;

export function KalosMemoryGraph({
  agent,
  memories,
  tools = [],
  using = [],
  recalling = [],
  onToggle,
  onForget,
  catalog = [],
  onAddTool,
  onAddFiles,
  onSelect,
  title,
  now,
  formatDate = (ms) =>
    new Date(ms).toLocaleDateString("zh-CN", {
      month: "short",
      day: "numeric",
    }),
  className = "",
}: KalosMemoryGraphProps) {
  const root = useRef<HTMLElement>(null),
    dialog = useRef<HTMLDivElement>(null),
    input = useRef<HTMLInputElement>(null);
  const uid = useId();
  const [w, setWidth] = useState(760),
    [clock, setClock] = useState(0);
  const [panel, setPanel] = useState<Panel | null>(null),
    [hover, setHover] = useState<string>(),
    [drag, setDrag] = useState(false);
  const [stops, setStops] = useState({ memory: 0, tool: 0 });
  const [arrival, setArrival] = useState<string[]>([]);
  const [learningIds, setLearningIds] = useState<string[]>([]);
  const keys = [
    ...memories.map((m) => "memory:" + m.id),
    ...tools.map((t) => "tool:" + t.id),
  ];
  const [previous, setPrevious] = useState(keys);
  if (
    keys.length !== previous.length ||
    keys.some((key, i) => key !== previous[i])
  ) {
    setPrevious(keys);
    const fresh = keys.filter((key) => !previous.includes(key));
    setArrival(fresh);
    setLearningIds(fresh);
  }
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([e]) =>
      setWidth(Math.round(e.contentRect.width)),
    );
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (now !== undefined) return;
    const update = () => setClock(Date.now());
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, [now]);
  useEffect(() => {
    if (!arrival.length) return;
    const timer = setTimeout(() => setArrival([]), 2350);
    const learned = setTimeout(() => setLearningIds([]), 1350);
    return () => {
      clearTimeout(timer);
      clearTimeout(learned);
    };
  }, [arrival]);
  const outdated = (m: Memory) =>
    m.outdated || memories.some((n) => n.replaces === m.id);
  const activeTools = tools.filter((t) => !t.disabled && using.includes(t.id));
  const recalled = memories.filter(
    (m) => !m.disabled && !outdated(m) && recalling.includes(m.id),
  );
  const learning = memories.filter(
    (m) => learningIds.includes("memory:" + m.id) && !m.disabled,
  );
  const status = activeTools.length
    ? "正在使用 " + activeTools.map((t) => t.name).join("、")
    : learning.length
      ? "正在学习…"
      : recalled.length
        ? "正在回忆 " + recalled.length + " 条记忆"
        : agent.subtitle;
  const busy = !!(activeTools.length || learning.length || recalled.length);
  const available = catalog.filter((c) => !tools.some((t) => c.id === t.id));
  const canAdd = !!(onAddFiles || (onAddTool && available.length));
  const narrow = w < 640;
  function sideNodes(side: Side, items: readonly (Memory | MemoryTool)[]) {
    return order
      .filter((i) => i < items.length)
      .map((i) => {
        const more = i === 5 && items.length > 6;
        const item = items[i],
          key = side + ":" + item.id;
        const m = "text" in item ? item : undefined,
          t = "name" in item ? item : undefined;
        const hot =
          !more && (m ? recalled.includes(m) : !!t && activeTools.includes(t));
        const quiet = !more && (item.disabled || !!(m && outdated(m)));
        const fresh = !quiet && arrival.includes(key);
        const illuminate = !more && (fresh || (hot && !!t));
        return {
          side,
          item,
          key,
          i,
          m,
          t,
          more,
          hot,
          quiet,
          fresh,
          illuminate,
          nodeId: uid + "-" + side + i,
          ...position(
            i,
            side === "tool",
            w,
            (side === "tool" ? Math.min(6, memories.length) : 0) + i,
          ),
        };
      });
  }
  const left = sideNodes("memory", memories),
    right = sideNodes("tool", tools),
    nodes = [...left, ...right];
  const memory =
    panel?.side === "memory"
      ? memories.find((m) => m.id === panel.id)
      : undefined;
  const tool =
    panel?.side === "tool" ? tools.find((t) => t.id === panel.id) : undefined;
  const item = memory || tool;
  const selected =
    nodes.find((n) => n.side === panel?.side && n.item.id === panel.id) ??
    (item ? nodes.find((n) => n.side === panel?.side && n.more) : undefined);
  const anchor = selected?.key ?? "agent";
  const target = left.find((n) => !n.more && n.key === (hover || anchor))?.m;
  const more =
    selected?.more &&
    panel?.id === selected.item.id &&
    panel?.side === selected.side;
  const [expanded, setExpanded] = useState(false);
  const listing = more && !expanded;
  function focus(key: string) {
    const button = Array.from(
      root.current?.querySelectorAll<HTMLButtonElement>("[data-kmg-key]") ?? [],
    ).find((b) => b.dataset.kmgKey === key);
    button?.focus();
  }
  function show(next: Panel | null, fromList = false) {
    setExpanded(fromList);
    setPanel(next);
    setDrag(false);
    const nextMemory =
      next?.side === "memory" &&
      (fromList || !left.some((n) => n.more && n.item.id === next.id))
        ? memories.find((m) => m.id === next.id)
        : null;
    if (nextMemory || (memory && !listing)) onSelect?.(nextMemory || null);
  }
  function close() {
    show(null);
    focus(anchor);
  }
  useLayoutEffect(() => {
    if (panel) dialog.current?.focus({ preventScroll: true });
  }, [panel]);
  useEffect(() => {
    if (!panel) return;
    function outside(e: PointerEvent) {
      if (
        !(e.target instanceof Element) ||
        !root.current?.contains(e.target) ||
        !e.target.closest("[data-kmg-key],.kmg-panel")
      )
        show(null);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  });
  function navigate(e: KeyboardEvent, side: Side | "agent", index = 0) {
    const list = side === "memory" ? left : right;
    let dest: string | undefined;
    if (e.key === "ArrowLeft" && side !== "memory")
      dest =
        side === "tool"
          ? "agent"
          : (left.find((n) => n.i === stops.memory) ?? left[0])?.key;
    if (e.key === "ArrowRight" && side !== "tool")
      dest =
        side === "memory"
          ? "agent"
          : (right.find((n) => n.i === stops.tool) ?? right[0])?.key;
    if (side !== "agent") {
      const i = list.findIndex((n) => n.i === index);
      if (e.key === "Home") dest = list[0]?.key;
      if (e.key === "End") dest = list.at(-1)?.key;
      if (e.key === "ArrowDown")
        dest = list[Math.min(list.length - 1, i + 1)]?.key;
      if (e.key === "ArrowUp") dest = list[Math.max(0, i - 1)]?.key;
    }
    if (dest) {
      e.preventDefault();
      focus(dest);
    }
  }
  function renderSide(list: typeof left, side: Side) {
    return (
      <div role="list" aria-label={side === "tool" ? "工具" : "记忆"}>
        {list.map((n) => {
          const { m, t, item, i, key, hot, quiet, fresh } = n;
          const label = n.more
            ? "另有 " +
              ((side === "memory" ? memories : tools).length - 5) +
              " 项"
            : [
                m?.text,
                t?.name,
                m?.source,
                m?.artifact?.name,
                t && scope(t),
                m && outdated(m) && "已过期",
                item.disabled && "已停用",
                hot && (m ? "正在回忆" : "使用中"),
              ]
                .filter(Boolean)
                .join("，");
          return (
            <div role="listitem" key={key}>
              <button
                type="button"
                className="kmg-node"
                id={n.nodeId}
                data-kmg-key={key}
                data-new={(fresh && !n.more) || undefined}
                style={{
                  left: n.x,
                  top: n.y - 37,
                  width: n.width,
                }}
                data-hot={hot || undefined}
                data-quiet={quiet || undefined}
                aria-label={label}
                aria-expanded={anchor === key}
                aria-haspopup="dialog"
                tabIndex={
                  i ===
                  (list.some((v) => v.i === stops[side]) ? stops[side] : 0)
                    ? 0
                    : -1
                }
                onFocus={(e) => {
                  setStops((s) => ({ ...s, [side]: i }));
                  if (e.currentTarget.matches(":focus-visible")) setHover(key);
                }}
                onBlur={() => setHover(undefined)}
                onMouseEnter={() => setHover(key)}
                onMouseLeave={() => setHover(undefined)}
                onKeyDown={(e) => navigate(e, side, i)}
                onClick={() =>
                  show(anchor === key ? null : { side, id: item.id })
                }
              >
                {n.more ? (
                  <strong>+ {label}</strong>
                ) : m ? (
                  <>
                    <strong title={m.text}>{m.text}</strong>
                    {m.source && (
                      <span className="kmg-muted" title={m.source}>
                        {m.source}
                      </span>
                    )}
                    {m.artifact && (
                      <span className="kmg-row kmg-artifact">
                        <span className="kmg-icon">
                          {artifactInfo(m.artifact).logo}
                        </span>
                        <span title={m.artifact.name}>{m.artifact.name}</span>
                      </span>
                    )}
                  </>
                ) : (
                  t && (
                    <>
                      <span className="kmg-row">
                        {icon(t)}
                        <strong title={t.name}>{t.name}</strong>
                        <small>
                          {hot ? "使用中" : ago(t.used, now ?? clock)}
                        </small>
                      </span>
                      {scope(t) && <span title={scope(t)}>{scope(t)}</span>}
                      {t.note && (
                        <span className="kmg-muted" title={t.note}>
                          {t.note}
                        </span>
                      )}
                    </>
                  )
                )}
                {n.illuminate && (
                  <span className="kmg-glow" aria-hidden="true">
                    <span
                      className="kmg-wave"
                      data-edge={
                        narrow
                          ? "left"
                          : i === 4
                            ? "bottom"
                            : i === 5
                              ? "top"
                              : t
                                ? "left"
                                : "right"
                      }
                    >
                      <i />
                      <i />
                    </span>
                  </span>
                )}
              </button>
            </div>
          );
        })}
      </div>
    );
  }
  const agentY = narrow ? 54 : 296;
  const panelX = selected
    ? Math.max(0, Math.min(w - 272, selected.x + selected.width / 2 - 136))
    : w / 2;
  const links = memory
    ? memories.filter(
        (m) => memory.related?.includes(m.id) || m.related?.includes(memory.id),
      )
    : [];
  const replacement =
    memory &&
    memories.find((m) => m.replaces === memory.id || m.id === memory.replaces);
  const via = tools.find((t) => t.id === memory?.via);
  function addFiles(files: FileList | null) {
    if (files?.length) {
      onAddFiles?.(Array.from(files));
      close();
    }
  }
  return (
    <section
      ref={root}
      className={"kalos-memory-graph " + className}
      aria-label={title || agent.name + "的记忆图谱"}
      onKeyDown={(e) => {
        if (e.key === "Escape" && panel) {
          e.stopPropagation();
          close();
        }
      }}
    >
      <style href={memoryGraphHref} precedence="kalos">
        {memoryGraphCss}
      </style>
      {title && (
        <div className="kmg-row kmg-head">
          <strong>{title}</strong>
          <span>
            {memories.filter((m) => !outdated(m)).length} 条记忆　{tools.length}{" "}
            个工具
          </span>
        </div>
      )}
      <div
        className="kmg-stage"
        style={{ height: narrow ? 130 + nodes.length * 86 : 592 }}
      >
        <svg
          className="kmg-lines"
          aria-hidden="true"
          width="100%"
          height="100%"
        >
          {nodes.map((n) => (
            <path
              key={n.key}
              id={n.nodeId + "-wire"}
              d={n.d}
              opacity={n.quiet ? 0.45 : 1}
              data-hot={n.hot || undefined}
            />
          ))}
          {nodes.map((n) => {
            if (!n.illuminate) return null;
            const source =
              n.fresh && n.m?.via
                ? right.find((t) => !t.quiet && !t.more && t.t?.id === n.m?.via)
                : undefined;
            const route = source ? source.inbound + "L" + n.d.slice(1) : n.d;
            return <Light key={n.key} d={route} targetId={n.nodeId} />;
          })}
          {!narrow &&
            target &&
            left.map((n) => {
              const m = n.m;
              if (!m || m === target) return null;
              const replaced =
                m.replaces === target.id || target.replaces === m.id;
              if (
                !replaced &&
                !m.related?.includes(target.id) &&
                !target.related?.includes(m.id)
              )
                return null;
              const a = left.find((v) => v.m === target)!,
                edge = Math.max(1, Math.min(n.x, a.x) - (replaced ? 21 : 14)),
                sign = Math.sign(n.y - a.y);
              return (
                <path
                  key={n.key}
                  className="kmg-link"
                  style={{
                    stroke: replaced ? "var(--kmg-replace)" : "var(--kmg-blue)",
                  }}
                  d={`M${a.x} ${a.y}H${edge + 6}q-6 0 -6 ${6 * sign}V${n.y - sign * 6}q0 ${6 * sign} 6 ${6 * sign}H${n.x}`}
                />
              );
            })}
        </svg>
        {renderSide(left, "memory")}
        <button
          type="button"
          className="kmg-agent kmg-node"
          data-kmg-key="agent"
          data-busy={busy || undefined}
          style={{ left: Math.max(0, w / 2 - 112), top: agentY - 50 }}
          aria-disabled={!canAdd || undefined}
          aria-expanded={canAdd ? panel?.side === "agent" : undefined}
          aria-haspopup={canAdd ? "dialog" : undefined}
          aria-label={[agent.name, status, canAdd && "添加文件或工具"]
            .filter(Boolean)
            .join("，")}
          onKeyDown={(e) => navigate(e, "agent")}
          onClick={(event) =>
            canAdd &&
            show(
              panel?.side === "agent"
                ? null
                : { side: "agent", id: event.detail === 0 ? "add" : "prompt" },
            )
          }
        >
          <span className="kmg-row">
            <span className="kmg-avatar">{agent.logo ?? mark(agent.id)}</span>
            <span className="kmg-who">
              <strong>{agent.name}</strong>
              <span key={status}>{status}</span>
            </span>
          </span>
          {!!tools.length && (
            <span className="kmg-row kmg-tools">
              {tools.slice(0, 7).map((t) => (
                <span
                  key={t.id}
                  data-live={activeTools.includes(t) || undefined}
                  title={t.name}
                >
                  {icon(t)}
                </span>
              ))}
            </span>
          )}
        </button>
        {renderSide(right, "tool")}
        <svg
          className="kmg-lines"
          aria-hidden="true"
          width="100%"
          height="100%"
        >
          {nodes.map((n) => (
            <circle key={n.key} cx={n.port} cy={n.py} r="3" />
          ))}
        </svg>
        <AnimatePresence>
          {panel && (panel.side === "agent" || item) && (
            <motion.div
              key={panel.side === "agent" ? "agent" : anchor}
              role="dialog"
              aria-label={
                listing
                  ? "更多"
                  : panel.side === "agent"
                    ? "添加到" + agent.name
                    : memory?.text || tool?.name
              }
              ref={dialog}
              tabIndex={-1}
              className="kmg-panel"
              data-prompt={
                (panel.side === "agent" && panel.id === "prompt") || undefined
              }
              layout="size"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{
                duration: 0.24,
                ease,
                layout: { duration: 0.38, ease },
              }}
              style={{
                left: panelX,
                top: selected
                  ? selected.y + (selected.y > 360 && !narrow ? -44 : 44)
                  : agentY + 56,
                translate:
                  (selected ? "0" : "-50%") +
                  (selected && selected.y > 360 && !narrow ? " -100%" : " 0"),
                transformOrigin:
                  selected && selected.y > 360 && !narrow ? "bottom" : "top",
              }}
              onBlur={(e) => {
                if (e.relatedTarget && !root.current?.contains(e.relatedTarget))
                  show(null);
              }}
            >
              {panel.side === "agent" && panel.id === "prompt" ? (
                <button
                  type="button"
                  className="kmg-row"
                  onClick={() => show({ side: "agent", id: "add" })}
                >
                  <Plus />
                  添加
                </button>
              ) : (
                <>
                  <div className="kmg-row">
                    {listing ? (
                      <strong>更多</strong>
                    ) : panel.side === "agent" ? (
                      <strong>添加到{agent.name}</strong>
                    ) : memory ? (
                      <>
                        <span className="kmg-chip">{memory.tag || "记忆"}</span>
                        {outdated(memory) && (
                          <span className="kmg-chip">已过期</span>
                        )}
                      </>
                    ) : (
                      tool && (
                        <>
                          {icon(tool)}
                          <strong>{tool.name}</strong>
                        </>
                      )
                    )}
                    <button
                      type="button"
                      className="kmg-close"
                      aria-label="关闭"
                      onClick={close}
                    >
                      <X />
                    </button>
                  </div>
                  {listing ? (
                    (panel.side === "memory" ? memories : tools)
                      .slice(5)
                      .map((v) => (
                        <button
                          type="button"
                          className="kmg-choice kmg-row"
                          key={v.id}
                          onClick={() =>
                            show(
                              {
                                side: "text" in v ? "memory" : "tool",
                                id: v.id,
                              },
                              true,
                            )
                          }
                        >
                          {"text" in v ? (
                            v.text
                          ) : (
                            <>
                              {icon(v)}
                              {v.name}
                            </>
                          )}
                        </button>
                      ))
                  ) : panel.side === "agent" ? (
                    <>
                      {onAddFiles && (
                        <>
                          <input
                            ref={input}
                            hidden
                            type="file"
                            multiple
                            onChange={(e) => {
                              addFiles(e.target.files);
                              e.target.value = "";
                            }}
                          />
                          <button
                            type="button"
                            className="kmg-row kmg-drop"
                            data-drag={drag || undefined}
                            onDragOver={(e) => {
                              e.preventDefault();
                              setDrag(true);
                            }}
                            onDragLeave={() => setDrag(false)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setDrag(false);
                              addFiles(e.dataTransfer.files);
                            }}
                            onClick={() => input.current?.click()}
                          >
                            <FolderOpen />
                            拖放文件或<span>浏览</span>
                          </button>
                        </>
                      )}
                      {onAddTool && !!available.length && (
                        <div>
                          连接工具
                          {available.map((t) => (
                            <button
                              type="button"
                              key={t.id}
                              className="kmg-row kmg-choice"
                              onClick={() => {
                                onAddTool(t);
                                close();
                              }}
                            >
                              <span className="kmg-avatar">{icon(t)}</span>
                              <span>
                                <strong>{t.name}</strong>
                                {scope(t)}
                              </span>
                              <Plus />
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    item && (
                      <>
                        {memory ? (
                          <>
                            <strong
                              data-outdated={outdated(memory) || undefined}
                            >
                              {memory.text}
                            </strong>
                            {memory.artifact && (
                              <div className="kmg-row kmg-source">
                                <span className="kmg-icon">
                                  {artifactInfo(memory.artifact).logo}
                                </span>
                                <span>
                                  <b>{memory.artifact.name}</b>
                                  <small>
                                    {[
                                      artifactInfo(memory.artifact).kind,
                                      via?.name,
                                    ]
                                      .filter(Boolean)
                                      .join(" · ")}
                                  </small>
                                </span>
                                {memory.artifact.href && (
                                  <a
                                    href={memory.artifact.href}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label="打开来源"
                                  >
                                    <ExternalLink />
                                  </a>
                                )}
                              </div>
                            )}
                            {memory.source && <div>{memory.source}</div>}
                            {replacement && (
                              <div>
                                {memory.replaces === replacement.id
                                  ? "替代"
                                  : "已被替代为"}{" "}
                                <span className="kmg-chip">
                                  {replacement.text}
                                </span>
                              </div>
                            )}
                            {!!links.length && (
                              <div className="kmg-related">
                                <span>关联</span>
                                <div className="kmg-tags">
                                  {links.map((m) => (
                                    <button
                                      type="button"
                                      key={m.id}
                                      className="kmg-chip"
                                      onClick={() =>
                                        show({ side: "memory", id: m.id }, true)
                                      }
                                    >
                                      {m.text}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </>
                        ) : (
                          tool && (
                            <div>
                              {[tool.access, tool.scope].map(
                                (v, i) =>
                                  v && (
                                    <span key={i} className="kmg-chip">
                                      {v}
                                    </span>
                                  ),
                              )}
                            </div>
                          )
                        )}
                        {onToggle && (
                          <label className="kmg-row kmg-toggle" htmlFor={uid}>
                            {memory ? "使用这条记忆" : "允许访问"}
                            <Switch.Root
                              id={uid}
                              checked={!item.disabled}
                              onCheckedChange={(enabled) =>
                                onToggle(panel.side, item.id, enabled)
                              }
                            >
                              <Switch.Thumb />
                            </Switch.Root>
                          </label>
                        )}
                        <div className="kmg-row kmg-foot">
                          {memory && Number.isFinite(memory.learned) && (
                            <span>学习于 {formatDate(memory.learned!)}</span>
                          )}
                          {tool && Number.isFinite(tool.used) && (
                            <span>使用于 {ago(tool.used, now ?? clock)}</span>
                          )}
                          {Number.isFinite(memory?.uses ?? tool?.calls) && (
                            <span>
                              {memory ? "使用" : "调用"}{" "}
                              {memory?.uses ?? tool?.calls} 次
                            </span>
                          )}
                          {memory && onForget && (
                            <button
                              type="button"
                              className="kmg-row"
                              onClick={() => {
                                close();
                                onForget(memory);
                                focus(
                                  left.find((n) => n.key !== anchor)?.key ??
                                    "agent",
                                );
                              }}
                            >
                              <Trash2 />
                              删除
                            </button>
                          )}
                        </div>
                      </>
                    )
                  )}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <span className="kmg-sr" aria-live="polite">
        {learning.length
          ? "已学习 " + learning.map((m) => m.text).join("、")
          : arrival.some((id) => id.startsWith("tool:"))
            ? "已连接 " +
              tools
                .filter((t) => arrival.includes("tool:" + t.id))
                .map((t) => t.name)
                .join("、")
            : status}
      </span>
    </section>
  );
}
