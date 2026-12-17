"use client";
import { Menu } from "@base-ui/react/menu";
import { ChevronDown, FoldVertical, Check, Minus, Loader } from "lucide-react";
import {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useId,
  useMemo,
  type ReactNode,
} from "react";
import {
  contextMapCss,
  contextMapHref,
  contextMapGap as gap,
} from "@/components/ui/kalos-context-map-styles";

const names = {
  system: "系统提示词",
  tools: "工具",
  memory: "记忆",
  file: "文件",
  chat: "对话",
  result: "工具结果",
  summary: "摘要",
  free: "可用空间",
};
export type ContextBlock = {
  id: string;
  label: string;
  kind: Exclude<keyof typeof names, "free">;
  tokens: number;
  detail?: string;
  icon?: ReactNode;
  items?: readonly { label: string; icon?: ReactNode }[];
};
export type ContextAgent = {
  id: string;
  name: string;
  limit: number;
  model?: string;
  icon?: ReactNode;
};
export type ContextCompaction = {
  before: readonly ContextBlock[];
  summarized?: readonly string[];
  dropped?: readonly string[];
  summary?: string;
};
type View = "before" | "after";
export type KalosContextMapProps = {
  blocks: readonly ContextBlock[];
  limit: number;
  model?: string;
  modelIcon?: ReactNode;
  agents?: readonly ContextAgent[];
  agent?: string;
  onAgentChange?: (id: string) => void;
  compaction?: ContextCompaction | null;
  view?: View;
  onViewChange?: (view: View) => void;
  status?: string;
  onSelect?: (block: ContextBlock | null) => void;
  title?: string;
  className?: string;
};
type Part = { block: ContextBlock | null; tokens: number; opacity: number };
type Box = { x: number; y: number; w: number; h: number };
type Tile = Part & Box;
const count = (blocks: readonly ContextBlock[]) =>
  blocks.reduce((s, b) => s + Math.max(0, b.tokens), 0);
const fmt = (n: number) =>
  n < 1000
    ? String(Math.round(n))
    : Number((n / 1000).toFixed(n < 100000 ? 1 : 0)) + "k";

// Split at the first block reaching half the total weight, preserving source order.
function partition(parts: Part[], width: number, height: number) {
  const sums = [0],
    tiles: Tile[] = [];
  for (const part of parts) sums.push(sums.at(-1)! + part.tokens);
  function split(
    start: number,
    end: number,
    x: number,
    y: number,
    w: number,
    h: number,
  ) {
    if (end - start === 1) {
      tiles.push({ ...parts[start], x, y, w, h });
      return;
    }
    const total = sums[end] - sums[start],
      mid = sums[start] + total / 2;
    let i = start + 1;
    while (i + 1 < end && sums[i] < mid) i++;
    const f = (sums[i] - sums[start]) / total;
    if (w >= h) {
      split(start, i, x, y, w * f, h);
      split(i, end, x + w * f, y, w * (1 - f), h);
    } else {
      split(start, i, x, y, w, h * f);
      split(i, end, x, y + h * f, w, h * (1 - f));
    }
  }
  if (parts.length && width > 2 * gap && height > 2 * gap)
    split(0, parts.length, gap, gap, width - 2 * gap, height - 2 * gap);
  return tiles;
}
// Animate weights only. Independent rectangle tweens cross when a split
// changes direction, so every frame must share one set of partition edges.
function useAnimatedParts(target: Part[]) {
  const [parts, setParts] = useState(target);
  const live = useRef(target);
  const lastFrame = useRef<number | null>(null);

  useLayoutEffect(() => {
    const past = new Map(live.current.map((part) => [part.block?.id, part]));
    const transitions = target.map((to) => {
      const from = past.get(to.block?.id) ?? { ...to, tokens: 0, opacity: 0 };
      past.delete(to.block?.id);
      return { from, to };
    });

    // Keep exiting parts beside their original neighbors until they collapse.
    let insertAt = transitions.length;
    for (let i = live.current.length - 1; i >= 0 && past.size; i--) {
      const from = live.current[i];
      if (past.delete(from.block?.id)) {
        if (from.opacity > 0.01)
          transitions.splice(insertAt, 0, {
            from,
            to: { ...from, tokens: 0, opacity: 0 },
          });
      } else {
        insertAt = transitions.findIndex(
          ({ to }) => to.block?.id === from.block?.id,
        );
      }
    }

    let frame = 0;
    const start = lastFrame.current ?? performance.now();
    function tick(now: number) {
      const remaining = Math.exp(-Math.max(0, now - start) / 86);
      const settled = remaining < 0.002;
      lastFrame.current = settled ? null : now;
      live.current = settled
        ? target
        : transitions
            .map(({ from, to }) => ({
              block: to.block,
              tokens: to.tokens + (from.tokens - to.tokens) * remaining,
              opacity: to.opacity + (from.opacity - to.opacity) * remaining,
            }))
            .filter((part) => part.tokens > 0);
      setParts(live.current);
      if (!settled) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return parts;
}
function Roll({ value, children }: { value: string; children: ReactNode }) {
  const previous = useRef<ReactNode>(null);
  const [old, setOld] = useState<ReactNode>(null);
  useLayoutEffect(() => {
    setOld(previous.current);
  }, [value]);
  useLayoutEffect(() => {
    previous.current = children;
  }, [children]);
  return (
    <span
      className="kcm-roll"
      key={value}
      onAnimationEnd={(e) => {
        if (e.animationName === "kcm-arrive") setOld(null);
      }}
    >
      {old && (
        <span aria-hidden="true" className="kcm-depart">
          {old}
        </span>
      )}
      <span className={old ? "kcm-arrive" : undefined}>{children}</span>
    </span>
  );
}
const outcomes = {
  kept: "保留",
  summarized: "归入摘要",
  dropped: "移除",
  summary: "压缩摘要",
};
type Fate = keyof typeof outcomes;
function fateOf(c: ContextCompaction, id: string): Fate {
  return c.dropped?.includes(id)
    ? "dropped"
    : c.summarized?.includes(id)
      ? "summarized"
      : "kept";
}
function Details({
  tile,
  limit,
  fate,
  id,
}: {
  tile: Tile;
  limit: number;
  fate?: Fate;
  id: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const block = tile.block!;
  useLayoutEffect(() => {
    const el = ref.current!,
      box = el.parentElement!.getBoundingClientRect();
    const x = tile.x + tile.w / 2 - el.offsetWidth / 2;
    const above = tile.y - el.offsetHeight - 8;
    const top =
      above + box.top >= 8 &&
      (above >= -100 ||
        box.top + tile.y + tile.h + 8 + el.offsetHeight > innerHeight)
        ? above
        : tile.y + tile.h + 8;
    el.style.left =
      Math.max(
        8 - box.left,
        Math.min(x, innerWidth - box.left - el.offsetWidth - 8),
      ) + "px";
    el.style.top = top + "px";
  }, [tile]);
  return (
    <div className="kcm-tip" role="tooltip" ref={ref} id={id}>
      <div className="kcm-heading">
        {block.icon ? (
          <span className="kcm-logo">{block.icon}</span>
        ) : (
          <i data-kind={block.kind} />
        )}
        {block.label}
      </div>
      <span>
        {names[block.kind]} · {fmt(block.tokens)} tokens ·{" "}
        {Number(((100 * block.tokens) / limit).toFixed(1))}%
      </span>
      {block.detail && <div className="kcm-detail">{block.detail}</div>}
      {!!block.items?.length && (
        <div className="kcm-items">
          {block.items.map(({ label, icon }, i) => (
            <span key={i}>
              {icon && <span className="kcm-logo">{icon}</span>}
              <span className="kcm-cut">{label}</span>
            </span>
          ))}
        </div>
      )}
      {fate && (
        <span className="kcm-state" data-state={fate}>
          {fate === "kept" ? (
            <Check />
          ) : fate === "dropped" ? (
            <Minus />
          ) : (
            <FoldVertical />
          )}
          {outcomes[fate]}
        </span>
      )}
    </div>
  );
}
export function KalosContextMap({
  blocks,
  limit,
  agents,
  agent,
  onAgentChange,
  model,
  modelIcon,
  compaction,
  view,
  onViewChange,
  status,
  onSelect,
  title = "上下文",
  className = "",
}: KalosContextMapProps) {
  const id = useId(),
    tipId = id + "-tip";
  const [choice, setChoice] = useState<string>();
  const active = agents?.find((a) => a.id === (agent ?? choice)) ?? agents?.[0];
  const capacity = Math.max(1, active?.limit ?? limit);
  const [side, setSide] = useState<View>("after");
  const before = !!compaction && (view ?? side) === "before";
  const shown = before ? compaction.before : blocks;
  const used = count(shown),
    pct = Math.round((100 * used) / capacity);
  const area = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState([0, 0]);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([{ contentRect: r }]) =>
      setSize([r.width, r.height]),
    );
    observer.observe(area.current!);
    return () => observer.disconnect();
  }, []);
  const target = useMemo(() => {
    const parts: Part[] = shown
      .filter((b) => b.tokens > 0)
      .map((block) => ({ block, tokens: block.tokens, opacity: 1 }));
    if (used < capacity)
      parts.push({ block: null, tokens: capacity - used, opacity: 1 });
    return parts;
  }, [shown, used, capacity]);
  const parts = useAnimatedParts(target);
  const tiles = useMemo(
    () => partition(parts, size[0], size[1]),
    [parts, size],
  );
  const present = new Set(target.map((t) => t.block?.id));
  const [pin, setPin] = useState<string>(),
    [hover, setHover] = useState<string>();
  const selected = pin ?? hover;
  const detail =
    selected === undefined || !present.has(selected)
      ? undefined
      : tiles.find((t) => t.block?.id === selected);
  if (hover !== undefined && !present.has(hover)) setHover(undefined);
  if (pin !== undefined && !present.has(pin)) setPin(undefined);
  useEffect(() => {
    if (selected === undefined) return;
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setPin(undefined);
        setHover(undefined);
      }
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [selected]);
  const summary = blocks.find(
    (b) =>
      b.id === compaction?.summary ||
      (!compaction?.summary && b.kind === "summary"),
  );
  function outcome(block: ContextBlock | null) {
    if (!block || !compaction) return;
    if (before) return fateOf(compaction, block.id);
    if (block.id === summary?.id) return "summary" as const;
  }
  const root = useRef<HTMLDivElement>(null);
  const icon = active?.icon ?? modelIcon;
  return (
    <div ref={root} className={"kalos-context-map " + className}>
      <style href={contextMapHref} precedence="kalos">
        {contextMapCss}
      </style>
      <div className="kcm-bar">
        <svg
          className="kcm-mark"
          aria-hidden="true"
          width="16"
          height="16"
          fill="currentColor"
        >
          <rect x="1.8" y="1.8" width="7" height="12.4" rx="1.6" />
          <rect x="10" y="1.8" width="4.2" height="6" rx="1.4" opacity=".6" />
          <rect x="10" y="9" width="4.2" height="5.2" rx="1.4" opacity=".3" />
        </svg>
        <span id={id} className="kcm-title kcm-cut">
          {title}
        </span>
        {active ? (
          <Menu.Root modal={false}>
            <Menu.Trigger className="kcm-agent">
              {icon && <span className="kcm-logo">{icon}</span>}
              <span className="kcm-cut">{active.name}</span>
              <span className="kcm-limit">{fmt(capacity)}</span>
              <ChevronDown size={12} />
            </Menu.Trigger>
            <Menu.Portal container={root}>
              <Menu.Positioner
                align="start"
                sideOffset={2}
                className="kcm-position"
              >
                <Menu.Popup className="kcm-menu">
                  <Menu.RadioGroup
                    value={active.id}
                    onValueChange={(value) => {
                      setChoice(value);
                      onAgentChange?.(value);
                      setPin(undefined);
                      setHover(undefined);
                      setSide("after");
                    }}
                  >
                    {agents?.map((a) => (
                      <Menu.RadioItem
                        key={a.id}
                        value={a.id}
                        closeOnClick
                        className="kcm-option"
                      >
                        {a.icon && <span className="kcm-logo">{a.icon}</span>}
                        <span className="kcm-option-text">
                          <span className="kcm-cut">{a.name}</span>
                          {a.model && (
                            <span className="kcm-cut">{a.model}</span>
                          )}
                        </span>
                        <span className="kcm-limit">{fmt(a.limit)}</span>
                      </Menu.RadioItem>
                    ))}
                  </Menu.RadioGroup>
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        ) : (
          model && (
            <span className="kcm-model">
              {icon && <span className="kcm-logo">{icon}</span>}
              <span className="kcm-cut">{model}</span>
              <span className="kcm-limit">{fmt(capacity)}</span>
            </span>
          )
        )}
        {status && (
          <span className="kcm-status">
            <Loader size={12} />
            {status}
          </span>
        )}
        <div className="kcm-sum">
          {compaction && (
            <div className="kcm-switch" role="group" aria-label="压缩对比">
              {(["before", "after"] as const).map((v) => (
                <button
                  type="button"
                  key={v}
                  aria-pressed={before === (v === "before")}
                  onClick={() => {
                    setSide(v);
                    onViewChange?.(v);
                  }}
                >
                  {v === "before" ? "压缩前" : "压缩后"}
                </button>
              ))}
            </div>
          )}
          <span>
            <span className="kcm-used">{fmt(used)}</span> / {fmt(capacity)}
          </span>
          <span
            className="kcm-pct"
            data-level={
              used >= capacity * 0.95
                ? "full"
                : used >= capacity * 0.8
                  ? "high"
                  : undefined
            }
          >
            {pct}%
          </span>
        </div>
      </div>
      <div className="kcm-area" ref={area} role="list" aria-labelledby={id}>
        {tiles.map((tile) => {
          const { block, x, y, w, h, tokens, opacity } = tile;
          const kind = block?.kind ?? "free",
            label = block?.label ?? names.free;
          const fate = outcome(block),
            pinned = !!block && block.id === pin;
          const leaving = !present.has(block?.id);
          return (
            <div
              role="listitem"
              key={block ? "b" + block.id : "free"}
              className="kcm-tile"
              data-kind={kind}
              data-fate={fate}
              data-dim={(!!detail && detail !== tile) || undefined}
              aria-hidden={leaving || undefined}
              style={{
                transform:
                  "translate(" + (x + gap / 2) + "px," + (y + gap / 2) + "px)",
                width: Math.max(0, w - gap),
                height: Math.max(0, h - gap),
                borderRadius: Math.min(6, w / 4, h / 4),
                opacity: opacity < 0.995 ? opacity : undefined,
                transition: opacity < 0.995 ? "none" : undefined,
                pointerEvents: leaving ? "none" : undefined,
              }}
            >
              <button
                type="button"
                tabIndex={leaving ? -1 : 0}
                aria-label={[
                  label,
                  block && names[kind],
                  fmt(tokens) + " tokens",
                  fate && outcomes[fate],
                ]
                  .filter(Boolean)
                  .join("，")}
                aria-pressed={block ? pinned : undefined}
                aria-describedby={tile === detail ? tipId : undefined}
                onMouseEnter={() => setHover(block?.id)}
                onMouseLeave={() => setHover(undefined)}
                onFocus={(e) => {
                  if (e.currentTarget.matches(":focus-visible"))
                    setHover(block?.id);
                }}
                onBlur={() => setHover(undefined)}
                onClick={() => {
                  setPin(pinned ? undefined : block?.id);
                  if (pinned) setHover(undefined);
                  onSelect?.(block);
                }}
              >
                <span className="kcm-label" aria-hidden="true">
                  <span style={{ opacity: w >= 56 && h >= 26 ? 1 : 0 }}>
                    {block?.icon && (
                      <span className="kcm-icon">{block.icon}</span>
                    )}
                    {label}
                  </span>
                  <span style={{ opacity: w >= 56 && h >= 45 ? 0.7 : 0 }}>
                    {fmt(tokens)}
                    {block && (
                      <span style={{ opacity: w >= 123 ? 1 : 0 }}>
                        {" "}
                        · {fate && before ? outcomes[fate] : names[kind]}
                      </span>
                    )}
                  </span>
                </span>
                {fate === "summarized" && w >= 70 && h >= 35 && (
                  <span className="kcm-badge">
                    <FoldVertical size={11} />
                  </span>
                )}
              </button>
            </div>
          );
        })}
        {detail && (
          <Details
            key={selected}
            tile={detail}
            fate={outcome(detail.block)}
            limit={capacity}
            id={tipId}
          />
        )}
      </div>
      {compaction !== undefined && (
        <Roll value={compaction ? String(count(compaction.before)) : "none"}>
          {compaction ? (
            <span className="kcm-foot">
              <span>
                {fmt(count(compaction.before))} → {fmt(count(blocks))}
              </span>
              {(["kept", "summarized", "dropped"] as const).map((fate) => {
                const group = compaction.before.filter(
                  (b) => fateOf(compaction, b.id) === fate,
                );
                return group.length ? (
                  <span data-state={fate} key={fate}>
                    {outcomes[fate]} {group.length} 项 · {fmt(count(group))}
                    {fate === "summarized" && summary
                      ? " → " + fmt(summary.tokens)
                      : ""}
                  </span>
                ) : null;
              })}
            </span>
          ) : (
            <span className="kcm-foot kcm-empty">
              尚未压缩，压缩后可对比前后的用量。
            </span>
          )}
        </Roll>
      )}
    </div>
  );
}
