"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  boardCss,
  boardDefaults,
  boardStyleHref,
} from "@/components/ui/kalos-agent-board-styles";

const gap = parseFloat(boardDefaults.gap);
const lane = parseFloat(boardDefaults.lane);

type Item = { id: string; name: string };
export type BoardAgent = Item & {
  logo?: ReactNode;
  tone?: string;
  status?: "working" | "idle";
};
export type BoardProject = Item & {
  source?: string;
  logo?: ReactNode;
  needs?: { agent?: string; text: string };
};
export type BoardOutput = Item & { icon?: ReactNode };
export type BoardLead = BoardAgent & { agents: readonly string[] };
export type BoardDestination = BoardOutput & { from: readonly string[] };
export type BoardUpdate = {
  id: string;
  agent: string;
  project: string;
  text: string;
  output?: string;
  ref?: string;
};
type Kind = "lead" | "agent" | "project" | "output" | "destination";
export type KalosAgentBoardProps = {
  agents: readonly BoardAgent[];
  projects: readonly BoardProject[];
  updates: readonly BoardUpdate[];
  outputs?: readonly BoardOutput[];
  leads?: readonly BoardLead[];
  destinations?: readonly BoardDestination[];
  onReview?: (project: BoardProject) => void;
  onOpen?: (card: { kind: Kind; id: string }) => void;
  highlight?: string | null;
  selected?: string | null;
  onHighlight?: (id: string | null) => void;
  title?: string;
  className?: string;
};

function Swap({ value, children }: { value: string; children: ReactNode }) {
  return (
    <span className="kab-swap">
      <AnimatePresence initial={false}>
        <motion.span
          key={value}
          initial={{ opacity: 0, y: 6, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.46, ease: [0.32, 0.72, 0.24, 1] }}
          exit={{
            opacity: 0,
            y: -6,
            filter: "blur(6px)",
            transition: { duration: 0.26, ease: "easeOut" },
          }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Folder() {
  return (
    <svg viewBox="0 0 20 20" fill="none">
      <path fill="#399fee" d="M0 4Q0 2 2 2h5l2 2h9q2 0 2 2v10H0Z" />
      <path stroke="#fff" d="M1 6h18" />
      <rect y="6" width="20" height="12" rx="1.5" fill="#56b6f5" />
      <path fill="#fff" opacity=".18" d="M0 7q0-1 1-1h18q1 0 1 1v4H0z" />
    </svg>
  );
}

function mark(agent: BoardAgent) {
  const seed = Array.from(agent.id).reduce(
    (n, c) => (n * 31 + c.charCodeAt(0)) | 0,
    1,
  );
  return (
    agent.logo ?? (
      <svg viewBox="0 0 7 7" fill={agent.tone || "currentColor"}>
        {Array.from({ length: 25 }, (_, i) =>
          (seed >> (Math.floor(i / 5) * 3 + Math.abs((i % 5) - 2))) & 1 ? (
            <rect
              key={i}
              x={1 + (i % 5)}
              y={1 + Math.floor(i / 5)}
              width="1"
              height="1"
            />
          ) : null,
        )}
      </svg>
    )
  );
}

type Link = {
  from: string;
  to: string;
  tone: string;
  active: boolean;
  event?: string;
};

// Each row owns its lanes. Keep the bends circular even when the columns resize.
function Wires({
  top,
  bottom,
  links,
  highlight,
}: {
  top: readonly Item[];
  bottom: readonly Item[];
  links: Link[];
  highlight?: string | null;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  const x = (i: number, n: number) => ((i + 0.5) * (width + gap)) / n - gap / 2;
  const paths = new Map<string, Link>();
  for (const link of links) {
    const key = JSON.stringify([link.from, link.to]);
    const existing = paths.get(key);
    if (
      !existing ||
      (!existing.active && link.active) ||
      (existing.active === link.active && link.event)
    )
      paths.set(key, link);
  }
  const ports = new Map<
    string,
    { x: number; y: number; tone: string; active: boolean }
  >();
  const lines = Array.from(paths, ([key, link]) => {
    const i = top.findIndex((a) => a.id === link.from),
      j = bottom.findIndex((b) => b.id === link.to);
    if (i < 0 || j < 0) return null;
    const a = x(i, top.length),
      b = x(j, bottom.length),
      y = (lane * (i + 1)) / (top.length + 1);
    const r = Math.min(6, Math.abs(b - a) / 2, y, lane - y),
      dx = Math.sign(b - a) * r;
    const d =
      a === b
        ? `M${a} 0V${lane}`
        : `M${a} 0V${y - r}Q${a} ${y} ${a + dx} ${y}H${b - dx}Q${b} ${y} ${b} ${y + r}V${lane}`;
    for (const [id, cx, cy] of [
      [link.from, a, 0],
      [link.to, b, lane],
    ] as const) {
      const prev = ports.get(id);
      if (prev?.active && !link.active) continue;
      const tone =
        cy === lane &&
        (prev?.tone === "var(--kab-danger)" ||
          link.tone === "var(--kab-danger)")
          ? "var(--kab-danger)"
          : prev && prev.active === link.active && prev.tone !== link.tone
            ? "var(--kab-neutral)"
            : link.tone;
      ports.set(id, { x: cx, y: cy, tone, active: link.active });
    }
    return (
      <g key={key} data-dim={!link.active} style={{ color: link.tone }}>
        <path
          className="kab-line"
          d={d}
          pathLength="1"
          strokeWidth={highlight && link.active ? 1.6 : 1}
        />
        {link.event && (
          <g key={link.event} className="kab-spark">
            {Array.from({ length: 10 }, (_, k) => (
              <path
                key={k}
                d={d}
                pathLength="1"
                strokeDasharray=".045 2"
                style={
                  {
                    "--tail": 1 - k / 10,
                    animationDelay: k * 30 + "ms",
                  } as React.CSSProperties
                }
              />
            ))}
          </g>
        )}
      </g>
    );
  });
  return (
    <svg
      ref={ref}
      aria-hidden="true"
      className="kab-wires"
      fill="none"
      stroke="currentColor"
    >
      {width > 0 && (
        <>
          {lines}
          {Array.from(ports, ([key, port]) => (
            <circle
              key={key}
              data-dim={!port.active}
              cx={port.x}
              cy={port.y}
              r="3.25"
              fill="var(--kab-card)"
              stroke={
                port.tone === "var(--kab-neutral)"
                  ? port.tone
                  : `color-mix(in srgb, ${port.tone} 70%,var(--kab-card))`
              }
              strokeWidth="1.4"
            />
          ))}
        </>
      )}
    </svg>
  );
}

// A phase is the index of the row the spark has reached. Existing history
// starts at the end. New entries keep their own clock across prop changes.
function useBoardProgress(
  updates: readonly BoardUpdate[],
  hasLeads: boolean,
  hasDestinations: boolean,
) {
  const [initial] = useState(() => new Set(updates.map((u) => u.id)));
  const [progress, setProgress] = useState(new Map<string, number>());
  const timers = useRef(new Map<string, number[]>());
  useEffect(() => {
    const running = timers.current;
    return () => {
      running.forEach((group) => group.forEach(window.clearTimeout));
      running.clear();
    };
  }, []);
  useEffect(() => {
    const current = new Set(updates.map((u) => u.id));
    for (const [id, group] of timers.current)
      if (!current.has(id)) {
        group.forEach(window.clearTimeout);
        timers.current.delete(id);
      }
    for (const { id, output } of updates) {
      if (initial.has(id) || timers.current.has(id)) continue;
      const start = hasLeads ? 0 : 1;
      const end = output ? (hasDestinations ? 4 : 3) : 2;
      const group = Array.from({ length: end - start }, (_, index) =>
        window.setTimeout(
          () => {
            const live = new Set(timers.current.keys());
            setProgress((prev) => {
              const next = new Map(prev);
              for (const key of next.keys())
                if (!live.has(key)) next.delete(key);
              next.set(id, start + index + 1);
              return next;
            });
          },
          (index + 1) * 950,
        ),
      );
      timers.current.set(id, group);
    }
  }, [updates, initial, hasLeads, hasDestinations]);
  return {
    initial,
    phase: (id: string) =>
      initial.has(id) ? 4 : (progress.get(id) ?? (hasLeads ? 0 : 1)),
  };
}

export function KalosAgentBoard({
  agents,
  projects,
  outputs = [],
  leads = [],
  destinations = [],
  updates,
  highlight: hovered,
  selected,
  onHighlight,
  onReview,
  onOpen,
  title = "智能体看板",
  className = "",
}: KalosAgentBoardProps) {
  const highlight = selected ?? hovered;
  const { phase, initial } = useBoardProgress(
    updates,
    leads.length > 0,
    destinations.length > 0,
  );
  const arrived = updates.filter((u) => phase(u.id) >= 2);
  const byId = new Map(agents.map((a) => [a.id, a]));
  const tone = (id: string) => byId.get(id)?.tone || "var(--kab-blue)";
  const visible = new Set([highlight]);
  const wires: Link[][] = [[], [], [], []];
  for (const u of updates) {
    const parents = leads.filter((l) => l.agents.includes(u.agent));
    const targets = destinations.filter(
      (d) => u.output && d.from.includes(u.output),
    );
    const route = [
      ...parents.map((l) => l.id),
      u.agent,
      u.project,
      u.output,
      ...targets.map((d) => d.id),
    ];
    const active = !highlight || route.includes(highlight);
    if (active) route.forEach((id) => id && visible.add(id));
    const event = (row: number) => (phase(u.id) === row ? u.id : undefined);
    const link = { tone: tone(u.agent), active };
    const needs = projects.find((p) => p.id === u.project)?.needs;
    for (const lead of parents)
      wires[0].push({
        ...link,
        event: event(0),
        from: lead.id,
        to: u.agent,
        tone: lead.tone || link.tone,
      });
    wires[1].push({
      ...link,
      tone:
        needs && (!needs.agent || needs.agent === u.agent)
          ? "var(--kab-danger)"
          : link.tone,
      event: event(1),
      from: u.agent,
      to: u.project,
    });
    if (u.output) {
      wires[2].push({
        ...link,
        event: event(2),
        from: u.project,
        to: u.output,
      });
      for (const dest of targets)
        wires[3].push({
          ...link,
          event: event(3),
          from: u.output,
          to: dest.id,
        });
    }
  }
  function card(
    kind: Kind,
    item: Item,
    label: string,
    children: ReactNode,
    review?: ReactNode,
  ) {
    const { id } = item;
    return (
      <li
        key={id}
        className={"kab-card kab-" + kind}
        data-dim={!!highlight && !visible.has(id)}
        data-active={highlight === id}
        onPointerEnter={() => onHighlight?.(id)}
        onPointerLeave={() => onHighlight?.(null)}
        onFocus={(e) => {
          if (e.target.matches(":focus-visible")) onHighlight?.(id);
        }}
        onBlur={() => onHighlight?.(null)}
      >
        {onOpen ? (
          <button
            type="button"
            title={label}
            className="kab-hit"
            aria-label={label}
            aria-pressed={selected === undefined ? undefined : selected === id}
            onClick={() => onOpen({ kind, id })}
          />
        ) : (
          <span
            title={label}
            className="kab-hit"
            tabIndex={0}
            role="group"
            aria-label={label}
          />
        )}
        {children}
        {review}
      </li>
    );
  }
  function heading(item: Item, logo: ReactNode, detail: ReactNode) {
    return (
      <>
        <span className="kab-icon" aria-hidden="true">
          {logo}
        </span>
        <span className="kab-name">
          <b title={item.name}>{item.name}</b>
          {detail && <span>{detail}</span>}
        </span>
      </>
    );
  }
  function agentCard(a: BoardAgent, kind: "lead" | "agent") {
    const count = arrived.filter((u) =>
      kind === "lead"
        ? (a as BoardLead).agents.includes(u.agent)
        : u.agent === a.id,
    ).length;
    const text = count + " 条更新";
    return card(
      kind,
      a,
      `${a.name}，${a.status === "working" ? "运行中" : "空闲"}，${text}`,
      <>
        {heading(a, mark(a), <Swap value={text}>{text}</Swap>)}
        <i className="kab-dot" data-status={a.status} />
      </>,
    );
  }
  function projectCard(p: BoardProject) {
    const history = arrived.filter((u) => u.project === p.id);
    const last = history.at(-1);
    const author = p.needs?.agent ?? last?.agent;
    const text = p.needs?.text ?? last?.text ?? "暂无更新";
    const crew = agents.filter((a) => history.some((u) => u.agent === a.id));
    const count = history.length + " 条更新";
    return card(
      "project",
      p,
      `${p.name}，${p.needs ? "待确认，" : ""}${text}`,
      <>
        <div className="kab-head">
          {heading(p, p.logo ?? <Folder />, p.source)}
          {p.needs && <i className="kab-dot" data-status="needs" />}
        </div>
        <div className="kab-last" data-needs={!!p.needs}>
          <Swap value={p.needs?.text ?? last?.id ?? ""}>
            <span
              className="kab-by"
              style={{ color: author && !p.needs ? tone(author) : undefined }}
            >
              {author && byId.get(author)?.name}
              {p.needs && " 请求确认"}
            </span>
            <span className="kab-note" title={text}>
              {text}
            </span>
          </Swap>
        </div>
        <div className="kab-bars" aria-hidden="true">
          {Array.from({ length: Math.max(0, 14 - history.length) }, (_, i) => (
            <i key={"blank-" + i} />
          ))}
          {history.slice(-14).map((u) => (
            <i key={"update-" + u.id} style={{ background: tone(u.agent) }} />
          ))}
        </div>
        <div className="kab-foot">
          {p.needs ? (
            <b>待确认</b>
          ) : (
            <>
              <span className="kab-crew">
                {crew.map((a) => (
                  <span title={a.name} key={a.id}>
                    {mark(a)}
                  </span>
                ))}
              </span>
              <Swap value={count}>{count}</Swap>
            </>
          )}
        </div>
      </>,
      p.needs && onReview && (
        <button
          type="button"
          className="kab-review"
          onClick={() => onReview(p)}
        >
          查看
        </button>
      ),
    );
  }
  function outputCard(o: BoardOutput, kind: "output" | "destination") {
    const list = updates.filter(
      (u) =>
        phase(u.id) >= (kind === "output" ? 3 : 4) &&
        (kind === "output"
          ? u.output === o.id
          : u.output && (o as BoardDestination).from.includes(u.output)),
    );
    const ref = list.at(-1)?.ref;
    const text = "今日 " + list.length;
    return card(
      kind,
      o,
      o.name + "，" + text + (ref ? "，" + ref : ""),
      heading(
        o,
        o.icon ?? <Folder />,
        <Swap value={text + ref}>
          {text}
          {ref && (
            <>
              {" "}
              · <span className="kab-ref">{ref}</span>
            </>
          )}
        </Swap>,
      ),
    );
  }
  const latest = arrived.at(-1);
  return (
    <div
      role="region"
      className={"kalos-agent-board " + className}
      aria-label={title}
    >
      <style href={boardStyleHref} precedence="kalos">
        {boardCss}
      </style>
      {leads.length > 0 && (
        <>
          <ul aria-label="负责人">{leads.map((a) => agentCard(a, "lead"))}</ul>
          <Wires
            top={leads}
            bottom={agents}
            links={wires[0]}
            highlight={highlight}
          />
        </>
      )}
      <ul aria-label="智能体">{agents.map((a) => agentCard(a, "agent"))}</ul>
      <Wires
        top={agents}
        bottom={projects}
        links={wires[1]}
        highlight={highlight}
      />
      <ul className="kab-projects" aria-label="工作项">
        {projects.map(projectCard)}
      </ul>
      {outputs.length > 0 && (
        <>
          <Wires
            top={projects}
            bottom={outputs}
            links={wires[2]}
            highlight={highlight}
          />
          <ul aria-label="产出">
            {outputs.map((o) => outputCard(o, "output"))}
          </ul>
          {destinations.length > 0 && (
            <>
              <Wires
                top={outputs}
                bottom={destinations}
                links={wires[3]}
                highlight={highlight}
              />
              <ul aria-label="目的地">
                {destinations.map((o) => outputCard(o, "destination"))}
              </ul>
            </>
          )}
        </>
      )}
      <span className="kab-live" role="status">
        {latest &&
          !initial.has(latest.id) &&
          [
            byId.get(latest.agent)?.name,
            projects.find((p) => p.id === latest.project)?.name,
            latest.text,
          ].join("，")}
      </span>
    </div>
  );
}
