"use client";

import { Select } from "@base-ui/react/select";
import {
  ArrowUp,
  Check,
  ChevronDown,
  CircleAlert,
  CornerDownRight,
  Folder,
  Pause,
  X,
} from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  crewCss,
  crewDefaults,
  crewStyleHref,
} from "@/components/ui/kalos-agent-crew-styles";

const labels = {
  active: "运行中",
  idle: "空闲",
  paused: "已暂停",
  waiting: "待确认",
  done: "已完成",
  failed: "失败",
};
const actions = {
  message: "发消息",
  pause: "暂停",
  resume: "继续",
  stop: "停止",
  approve: "批准",
  decline: "拒绝",
  retry: "重试",
};
export type CrewAction = keyof typeof actions;
export type CrewAgent = {
  id: string;
  name: string;
  status: keyof typeof labels;
  activity: string;
  model?: string;
  modelLogo?: ReactNode;
  logo?: ReactNode;
  task?: string;
  context?: number;
  contextLimit?: number;
  started?: number;
  ended?: number;
  cost?: number;
  tools?: readonly { name: string; logo: ReactNode }[];
  last?: { from: string; text: string };
  children?: readonly CrewAgent[];
};
export type CrewHandoff = {
  id: string;
  from: string;
  to: string;
  label?: string;
};
export type CrewProject = {
  id: string;
  name: string;
  working?: number;
  needsYou?: number;
};
export type KalosAgentCrewProps = {
  root: CrewAgent;
  title?: string;
  className?: string;
  handoffs?: readonly CrewHandoff[];
  projects?: readonly CrewProject[];
  project?: string;
  onProjectChange?: (id: string) => void;
  onSteer?: (agent: CrewAgent, action: CrewAction, message?: string) => void;
  onSelect?: (agent: CrewAgent) => void;
  formatCost?: (amount: number) => string;
};

const cardWidth = parseFloat(crewDefaults.width),
  indent = parseFloat(crewDefaults.indent);
const patterns = [
  "000111101",
  "111010101",
  "010111111",
  "101101010",
  "000101111",
  "101111010",
  "010111101",
  "111010111",
];
const tones = ["purple", "cyan", "green", "orange", "red"];
const context = (a: CrewAgent) =>
  Math.max(0, Math.min(1, Number.isFinite(a.context) ? a.context! : 0));
const tokens = (n: number) =>
  n >= 1000 ? Math.round(n / 1000) + "k" : Math.round(n).toString();
const dollars = (n: number) =>
  n > 0 && n < 0.01 ? "<$0.01" : "$" + n.toFixed(2);
function elapsed(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  if (s >= 86400)
    return Math.floor(s / 86400) + "天 " + (Math.floor(s / 3600) % 24) + "时";
  if (s >= 3600)
    return Math.floor(s / 3600) + "时 " + (Math.floor(s / 60) % 60) + "分";
  return (s >= 60 ? Math.floor(s / 60) + "分 " : "") + (s % 60) + "秒";
}
function Status({
  status,
  small,
}: {
  status: CrewAgent["status"];
  small: boolean;
}) {
  return (
    <span className="kcr-status" title={labels[status]} data-state={status}>
      {status === "active" ? (
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="kcr-spin"
        >
          <circle cx="12" cy="12" r="8.5" opacity=".25" />
          <path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5" strokeLinecap="round" />
        </svg>
      ) : status === "idle" ? (
        <svg width="12" height="12">
          <circle cx="6" cy="6" r="1.7" fill="currentColor" />
        </svg>
      ) : status === "done" ? (
        <Check size={12} />
      ) : status === "paused" ? (
        <Pause size={12} />
      ) : (
        <CircleAlert size={12} />
      )}
      {!small && labels[status]}
    </span>
  );
}

function Card({
  a,
  index,
  small,
}: {
  a: CrewAgent;
  index: number;
  small: boolean;
}) {
  const pct = context(a),
    tools = a.tools ?? [],
    limit =
      Number.isFinite(a.contextLimit) && a.contextLimit! > 0
        ? a.contextLimit
        : undefined;
  return (
    <>
      <span className="kcr-glow" aria-hidden />
      <span className="kcr-row">
        <span className="kcr-icon">
          {a.logo ?? (
            <span className="kcr-pixels">
              {patterns[index % patterns.length].split("").map((pixel, i) => (
                <i
                  key={i}
                  data-lit={pixel}
                  style={{
                    animationDelay: ((i % 3) + Math.floor(i / 3)) * 120 + "ms",
                  }}
                />
              ))}
            </span>
          )}
        </span>
        <span className="kcr-who">
          <strong title={a.name}>{a.name}</strong>
          {!small && <span title={a.model}>{a.model}</span>}
        </span>
        <Status status={a.status} small={small} />
      </span>
      <span className="kcr-activity" title={a.activity}>
        {a.activity}
      </span>
      <span
        className="kcr-context"
        data-level={pct >= 0.95 ? "high" : pct >= 0.8 ? "warn" : undefined}
      >
        <span>
          <i style={{ width: pct * 100 + "%" }} />
        </span>
        {limit
          ? tokens(pct * limit) + " / " + tokens(limit)
          : Math.round(pct * 100) + "%"}
      </span>
      {!small && (
        <span className="kcr-row kcr-foot">
          {tools.length > 0 && (
            <span className="kcr-tools">
              {tools.slice(0, tools.length > 4 ? 3 : 4).map((t) => (
                <span key={t.name} title={t.name}>
                  {t.logo}
                </span>
              ))}
              {tools.length > 4 && (
                <span
                  title={tools
                    .slice(3)
                    .map((t) => t.name)
                    .join("、")}
                >
                  +{tools.length - 3}
                </span>
              )}
            </span>
          )}
          {a.last && (
            <span
              className="kcr-last"
              title={a.last.from + " · " + a.last.text}
            >
              <CornerDownRight size={11} />
              <b>{a.last.from}</b>
              <span>{a.last.text}</span>
            </span>
          )}
        </span>
      )}
    </>
  );
}

const buttons: Record<CrewAgent["status"], CrewAction[]> = {
  active: ["pause", "stop"],
  paused: ["stop", "resume"],
  failed: ["retry"],
  waiting: ["decline", "approve"],
  idle: [],
  done: [],
};
function Details({
  a,
  anchor,
  close,
  onSteer,
  formatCost = dollars,
}: {
  a: CrewAgent;
  anchor: HTMLElement;
  close: (restore: boolean) => void;
} & Pick<KalosAgentCrewProps, "onSteer" | "formatCost">) {
  const ref = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(Date.now),
    [note, setNote] = useState<string | null>(null);
  const running = a.status === "active" && a.ended == null;
  useEffect(() => {
    if (!running || a.started == null) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running, a.started]);
  useLayoutEffect(() => {
    const panel = ref.current!;
    panel.showPopover();
    function position() {
      const r = anchor.getBoundingClientRect(),
        bounds = anchor.closest(".kalos-agent-crew")!.getBoundingClientRect();
      panel.style.width = r.width + "px";
      const h = panel.offsetHeight;
      const up =
        (r.bottom + 6 + h > Math.min(bounds.bottom, innerHeight - 8) &&
          r.top - 6 - h >= Math.max(8, bounds.top)) ||
        (r.bottom + 6 + h > innerHeight - 8 && r.top > innerHeight - r.bottom);
      panel.dataset.up = String(up);
      panel.style.left =
        Math.max(8, Math.min(innerWidth - r.width - 8, r.left)) + "px";
      panel.style.top =
        Math.max(
          8,
          Math.min(innerHeight - h - 8, up ? r.top - h - 6 : r.bottom + 6),
        ) + "px";
    }
    position();
    panel.focus({ preventScroll: true });
    const observer = new ResizeObserver(position);
    observer.observe(panel);
    observer.observe(anchor);
    window.addEventListener("scroll", position, true);
    window.addEventListener("resize", position);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", position, true);
      window.removeEventListener("resize", position);
      panel.hidePopover();
    };
  }, [anchor]);
  useEffect(() => {
    const outside = (e: Event) => {
      if (
        e.target instanceof Node &&
        !ref.current?.contains(e.target) &&
        !anchor.contains(e.target)
      )
        close(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [anchor, close]);
  const metrics = [
    [
      "用时",
      Number.isFinite(a.started)
        ? elapsed((Number.isFinite(a.ended) ? a.ended! : now) - a.started!)
        : null,
    ],
    ["费用", Number.isFinite(a.cost) ? formatCost(a.cost!) : null],
    [
      "Tokens",
      Number.isFinite(a.contextLimit) && a.contextLimit! > 0
        ? tokens(context(a) * a.contextLimit!)
        : null,
    ],
  ].filter(([, v]) => v != null);
  return (
    <div
      ref={ref}
      className="kcr-panel"
      popover="manual"
      tabIndex={-1}
      role="dialog"
      aria-label={a.name}
      onKeyDown={(e) => {
        if (
          e.target === e.currentTarget &&
          (e.key === "Enter" || e.key === " ")
        ) {
          e.preventDefault();
          close(true);
        } else if (e.key === "Escape") {
          e.stopPropagation();
          if (note !== null) {
            setNote(null);
            ref.current?.focus();
          } else close(true);
        }
      }}
    >
      <div className="kcr-row">
        <strong title={a.name}>{a.name}</strong>
        <button
          type="button"
          className="kcr-close"
          aria-label="关闭"
          onClick={() => close(true)}
        >
          <X size={12} />
        </button>
      </div>
      {a.task && (
        <span className="kcr-task" title={a.task}>
          {a.task}
        </span>
      )}
      {a.model && (
        <div className="kcr-chips">
          <span>
            {a.modelLogo}
            <span>{a.model}</span>
          </span>
        </div>
      )}
      {!!metrics.length && (
        <dl>
          {metrics.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {!!a.tools?.length && (
        <div className="kcr-chips">
          {a.tools.map((t) => (
            <span key={t.name}>
              {t.logo}
              <span>{t.name}</span>
            </span>
          ))}
        </div>
      )}
      {a.last && (
        <div className="kcr-message">
          <CornerDownRight size={11} />
          <span>
            <b>{a.last.from}</b> {a.last.text}
          </span>
        </div>
      )}
      {onSteer &&
        (note === null ? (
          <div className="kcr-actions">
            <button type="button" onClick={() => setNote("")}>
              发消息
            </button>
            {buttons[a.status].map((key) => (
              <button
                type="button"
                key={key}
                data-primary={["approve", "resume", "retry"].includes(key)}
                onClick={() => {
                  ref.current?.focus();
                  onSteer(a, key);
                }}
              >
                {actions[key]}
              </button>
            ))}
          </div>
        ) : (
          <form
            className="kcr-actions"
            onSubmit={(e) => {
              e.preventDefault();
              if (note.trim()) {
                ref.current?.focus();
                onSteer(a, "message", note.trim());
                setNote(null);
              }
            }}
          >
            <input
              autoFocus
              aria-label={"给" + a.name + "发消息"}
              placeholder={"告诉" + a.name + "…"}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button
              aria-label="发送"
              data-primary="true"
              disabled={!note.trim()}
            >
              <ArrowUp size={14} />
            </button>
          </form>
        ))}
    </div>
  );
}

function Switcher({
  projects,
  project,
  onProjectChange,
  title,
}: KalosAgentCrewProps) {
  const name = projects?.find((p) => p.id === project)?.name ?? title;
  if (!projects?.length) return <strong>{name}</strong>;
  return (
    <Select.Root
      value={project}
      onValueChange={(v) => {
        if (v != null) onProjectChange?.(v);
      }}
    >
      <Select.Trigger className="kcr-trigger">
        <Folder size={14} />
        <span>{name}</span>
        <ChevronDown size={12} />
      </Select.Trigger>
      <Select.Positioner
        align="start"
        sideOffset={6}
        alignItemWithTrigger={false}
        className="kcr-position"
      >
        <Select.Popup className="kcr-menu">
          {projects.map((p) => (
            <Select.Item key={p.id} value={p.id} className="kcr-option">
              <Folder size={14} />
              <Select.ItemText>{p.name}</Select.ItemText>
              <small>
                {p.needsYou ? (
                  <span>{p.needsYou} 待确认</span>
                ) : p.working ? (
                  p.working + " 运行中"
                ) : (
                  ""
                )}
              </small>
              <span>
                <Select.ItemIndicator>
                  <Check size={12} />
                </Select.ItemIndicator>
              </span>
            </Select.Item>
          ))}
        </Select.Popup>
      </Select.Positioner>
    </Select.Root>
  );
}

type Link = {
  child: string;
  parent: string;
  d: string;
  x: number;
  y: number;
  side: boolean;
  color: string;
};
function depth(a: CrewAgent): number {
  return 1 + Math.max(0, ...(a.children ?? []).map(depth));
}
function flatten(a: CrewAgent): CrewAgent[] {
  return [a, ...(a.children ?? []).flatMap(flatten)];
}

// Walk up to the common ancestor, then descend to the recipient.
function route(links: Link[], event: CrewHandoff) {
  const parents = new Map(links.map((l) => [l.child, l]));
  function lineage(id: string) {
    const result = [id];
    while (parents.has(id)) {
      id = parents.get(id)!.parent;
      result.push(id);
    }
    return result;
  }
  const from = lineage(event.from),
    to = lineage(event.to),
    common = from.find((id) => to.includes(id));
  if (!common) return [];
  return [
    ...from
      .slice(0, from.indexOf(common))
      .map((id) => ({ link: parents.get(id)!, reverse: true })),
    ...to
      .slice(0, to.indexOf(common))
      .reverse()
      .map((id) => ({ link: parents.get(id)!, reverse: false })),
  ];
}

function CrewTree(props: KalosAgentCrewProps) {
  const {
    root,
    handoffs = [],
    onSelect,
    onSteer,
    title,
    project,
    projects,
  } = props;
  const tree = useRef<HTMLDivElement>(null);
  const agents = flatten(root),
    branches = root.children ?? [];
  const [wide, setWide] = useState(true),
    [links, setLinks] = useState<Link[]>([]);
  const [selected, setSelected] = useState<{
    id: string;
    anchor: HTMLElement;
  } | null>(null);
  const [current, setCurrent] = useState(root.id),
    [notice, setNotice] = useState("");
  const active = agents.find((a) => a.id === selected?.id);
  const required = Math.max(
    cardWidth + indent,
    branches.reduce(
      (sum, b) => sum + cardWidth + indent * Math.max(0, depth(b) - 1) + 8,
      -8,
    ),
  );
  const structure = JSON.stringify(
    agents.map((a) => [a.id, a.children?.map((c) => c.id)]),
  );
  useLayoutEffect(() => {
    const el = tree.current!;
    function measure() {
      const isWide = el.clientWidth >= required;
      if (isWide !== wide) {
        setWide(isWide);
        return;
      }
      const cards = Array.from(el.querySelectorAll<HTMLElement>(".kcr-card"));
      const next: Link[] = [];
      for (const card of cards.slice(1)) {
        const parent = cards.find((c) => c.dataset.id === card.dataset.parent)!;
        const side = !wide || card.getAttribute("aria-level") !== "2";
        const x = parent.offsetLeft + (side ? 21 : parent.offsetWidth / 2),
          y = parent.offsetTop + parent.offsetHeight;
        const tx = card.offsetLeft + (side ? 0 : card.offsetWidth / 2),
          ty = card.offsetTop + (side ? 21 : 0);
        const sign = Math.sign(tx - x),
          mid = (ty + y) / 2;
        const d = side
          ? `M${x} ${y}V${ty - 3.5}q0 3.5 3.5 3.5H${tx}`
          : sign
            ? `M${x} ${y}V${mid - 8}q0 8 ${8 * sign} 8H${tx - 8 * sign}q${8 * sign} 0 ${8 * sign} 8V${ty}`
            : `M${x} ${y}V${ty}`;
        next.push({
          child: card.dataset.id!,
          parent: parent.dataset.id!,
          d,
          x,
          y,
          side,
          color: parent.style.getPropertyValue("--tone"),
        });
      }
      setLinks(next);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    return () => observer.disconnect();
  }, [structure, required, wide]);
  const seen = useRef(new Set(handoffs.map((h) => h.id)));
  const animations = useRef(new Set<Animation>());
  useEffect(() => {
    const running = animations.current;
    return () => {
      running.forEach((a) => a.cancel());
      running.clear();
    };
  }, []);
  useEffect(() => {
    if (!handoffs.length) {
      seen.current.clear();
      return;
    }
    if (!links.length) return;
    const el = tree.current!;
    function play(
      target: Element,
      frames: Keyframe[],
      duration: number,
      delay: number,
    ) {
      const animation = target.animate(frames, { duration, delay });
      animations.current.add(animation);
      animation.onfinish = () => animations.current.delete(animation);
    }
    for (const event of handoffs) {
      if (seen.current.has(event.id)) continue;
      seen.current.add(event.id);
      const path = route(links, event);
      let delay = 0;
      for (const { link, reverse } of path) {
        const group =
          el.querySelectorAll<SVGGElement>(".kcr-lines g")[links.indexOf(link)];
        const beams = group.querySelectorAll<SVGPathElement>(".kcr-beam");
        const length = beams[0].getTotalLength();
        const duration = Math.min(750, 350 + length * 1.45);
        // Overlap increasingly short strokes to give the moving light a soft tail.
        const tail = Math.min(60, length * 0.55);
        beams.forEach((beam, i) => {
          const size = tail * (1 - i / beams.length);
          beam.style.strokeDasharray = size + " " + (length + 2 * tail);
          const offsets = reverse
            ? [-length, tail]
            : [size, -length - tail + size];
          play(
            beam,
            offsets.map((strokeDashoffset) => ({
              strokeDashoffset: String(strokeDashoffset),
              opacity: 0.2,
            })),
            duration,
            delay,
          );
        });
        delay += duration;
      }
      const last = path.at(-1);
      if (!last) continue;
      const card = Array.from(
        el.querySelectorAll<HTMLElement>(".kcr-card"),
      ).find((c) => c.dataset.id === event.to)!;
      // Each arrival owns a wave so overlapping transfers can enter from different edges.
      const wave = document.createElement("span");
      wave.className = "kcr-wave";
      wave.dataset.edge = last.reverse
        ? "bottom"
        : last.link.side
          ? "left"
          : "top";
      wave.style.setProperty("--arrival", delay - 140 + "ms");
      wave.append(document.createElement("i"), document.createElement("i"));
      wave.onanimationend = (e) => {
        if (e.target === wave) wave.remove();
      };
      card.querySelector(".kcr-glow")?.append(wave);
      const name = (id: string) => agents.find((a) => a.id === id)?.name;
      queueMicrotask(() =>
        setNotice(
          name(event.from) +
            " 交给 " +
            name(event.to) +
            " " +
            (event.label ?? ""),
        ),
      );
    }
  }, [agents, handoffs, links]);
  function close(restore: boolean) {
    if (restore) selected?.anchor.focus({ preventScroll: true });
    setSelected(null);
  }
  const tabId = agents.some((a) => a.id === current) ? current : root.id;
  function branch(
    a: CrewAgent,
    level = 1,
    parent?: string,
    tone = "blue",
  ): ReactNode {
    const index = agents.indexOf(a),
      small = level > 2;
    return (
      <div
        className="kcr-branch"
        key={a.id}
        role="none"
        style={
          wide && level === 2
            ? { width: cardWidth + indent * (depth(a) - 1) }
            : undefined
        }
      >
        <button
          type="button"
          role="treeitem"
          aria-level={level}
          data-parent={parent}
          data-id={a.id}
          className="kcr-card"
          data-state={a.status}
          data-small={small}
          style={{ "--tone": "var(--kcr-" + tone + ")" } as CSSProperties}
          aria-label={
            a.name +
            "，" +
            labels[a.status] +
            "，" +
            a.activity +
            "，上下文 " +
            Math.round(context(a) * 100) +
            "%"
          }
          aria-selected={selected?.id === a.id}
          aria-expanded={selected?.id === a.id}
          aria-haspopup="dialog"
          tabIndex={tabId === a.id ? 0 : -1}
          onFocus={() => setCurrent(a.id)}
          onClick={(e) => {
            if (selected?.id === a.id) close(true);
            else {
              setCurrent(a.id);
              setSelected({ id: a.id, anchor: e.currentTarget });
              onSelect?.(a);
            }
          }}
          onKeyDown={(e) => {
            const target: Record<string, number> = {
              ArrowDown: index + 1,
              ArrowRight: index + 1,
              ArrowLeft: index - 1,
              ArrowUp: index - 1,
              Home: 0,
              End: agents.length - 1,
            };
            if (e.key === "Escape") close(true);
            if (Object.hasOwn(target, e.key)) {
              e.preventDefault();
              tree.current
                ?.querySelectorAll<HTMLElement>(".kcr-card")
                [target[e.key]]?.focus();
            }
          }}
        >
          <Card a={a} index={index} small={small} />
        </button>
        {!!a.children?.length && (
          <div className={level === 1 ? "kcr-level" : "kcr-below"} role="group">
            {a.children.map((child, i) =>
              branch(
                child,
                level + 1,
                a.id,
                level === 1 ? tones[i % tones.length] : tone,
              ),
            )}
          </div>
        )}
      </div>
    );
  }
  const working = agents.filter((a) => a.status === "active").length,
    waiting = agents.filter((a) => a.status === "waiting").length;
  return (
    <>
      <header className="kcr-bar">
        <Switcher {...props} />
        <span className="kcr-summary">
          {working > 0 && <span>{working} 运行中</span>}
          {waiting > 0 && <b>{waiting} 待确认</b>}
          {agents.length} 个智能体
        </span>
      </header>
      <div
        ref={tree}
        className="kcr-tree"
        data-wide={wide}
        role="tree"
        aria-label={
          projects?.find((p) => p.id === project)?.name ?? title ?? "智能体团队"
        }
      >
        <svg aria-hidden="true" className="kcr-lines">
          {links.map((l) => (
            <g key={l.child} style={{ color: l.color }}>
              <path
                className="kcr-link"
                d={l.d}
                pathLength="1"
                opacity={
                  agents.find((a) => a.id === l.child)?.status === "active"
                    ? 1
                    : 0.55
                }
              />
              {Array.from({ length: 7 }, (_, i) => (
                <path key={i} className="kcr-beam" d={l.d} />
              ))}
            </g>
          ))}
        </svg>
        {branch(root)}
        <svg aria-hidden="true" className="kcr-dots">
          {links
            .filter(
              (l, i) => links.findIndex((n) => n.parent === l.parent) === i,
            )
            .map((l) => (
              <circle
                key={l.parent}
                cx={l.x}
                cy={l.y}
                r="3"
                style={{ color: l.color }}
              />
            ))}
        </svg>
      </div>
      {active && selected && (
        <Details
          key={active.id}
          a={active}
          anchor={selected.anchor}
          close={close}
          formatCost={props.formatCost}
          onSteer={
            onSteer &&
            ((a, action, message) => {
              setNotice(a.name + " " + actions[action]);
              onSteer(a, action, message);
            })
          }
        />
      )}
      <span className="kcr-sr" aria-live="polite">
        {notice}
      </span>
    </>
  );
}
export function KalosAgentCrew(props: KalosAgentCrewProps) {
  return (
    <div
      className={["kalos-agent-crew", props.className]
        .filter(Boolean)
        .join(" ")}
    >
      <style href={crewStyleHref} precedence="kalos">
        {crewCss}
      </style>
      <CrewTree key={props.project ?? props.root.id} {...props} />
    </div>
  );
}
