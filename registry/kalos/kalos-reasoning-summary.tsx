"use client";

import {
  ChartColumn,
  CodeXml,
  FlaskConical,
  List,
  Search,
  Square,
} from "lucide-react";
import {
  useEffect,
  useId,
  useState,
  type ReactNode,
  type KeyboardEvent,
} from "react";
import {
  summaryCss,
  summaryHref,
} from "@/components/ui/kalos-reasoning-summary-styles";

export type ReasonStep = {
  id: string;
  kind: string;
  label?: string;
  model?: string;
  ms?: number;
  running?: boolean;
};
export type ReasonModel = {
  id: string;
  name: string;
  logo?: ReactNode;
  effort?: "low" | "medium" | "high" | "max";
  role?: string;
  provider?: string;
  tokens?: { input?: number; output?: number };
  cost?: number;
  note?: string;
};
export type ReasonSource = {
  name: string;
  detail?: string;
  logo?: ReactNode;
  href?: string;
};
export type ReasonKind = { label: string; color: string; icon?: ReactNode };
export type KalosReasoningSummaryProps = {
  steps: readonly ReasonStep[];
  models?: readonly ReasonModel[];
  sources?: readonly ReasonSource[];
  sourceCount?: number;
  running?: boolean;
  estimate?: number;
  kinds?: Record<string, ReasonKind>;
  agent?: { id: string; color?: string };
  defaultOpen?: boolean;
  className?: string;
};

const defaults = new Map<string, ReasonKind>([
  ["search", { label: "Search", color: "var(--krs-search)", icon: <Search /> }],
  [
    "analyze",
    { label: "Analyze", color: "var(--krs-analyze)", icon: <ChartColumn /> },
  ],
  ["code", { label: "Code", color: "var(--krs-code)", icon: <CodeXml /> }],
  ["test", { label: "Test", color: "var(--krs-test)", icon: <FlaskConical /> }],
]);
const effort = { low: "低", medium: "中", high: "高", max: "最高" };
const valid = (n = 0) => (Number.isFinite(n) ? Math.max(0, n) : 0);
function duration(ms: number) {
  const s = Math.round(ms / 1000);
  if (ms < 9950) return (ms / 1000).toFixed(1) + "s";
  if (s < 60) return s + "s";
  const minutes = Math.floor(s / 60);
  return minutes < 60
    ? minutes + "m " + String(s % 60).padStart(2, "0") + "s"
    : Math.floor(minutes / 60) +
        "h " +
        String(minutes % 60).padStart(2, "0") +
        "m";
}
function tokens(n: number) {
  return (
    (n >= 1e6
      ? (n / 1e6).toFixed(1) + "M"
      : n >= 1000
        ? (n / 1000).toFixed(1) + "k"
        : n) + " tokens"
  );
}

function useStepClock(id?: string) {
  const [tick, setTick] = useState({ id, ms: 0 });
  useEffect(() => {
    if (id === undefined) return;
    const start = performance.now();
    const timer = setInterval(
      () => setTick({ id, ms: performance.now() - start }),
      50,
    );
    return () => clearInterval(timer);
  }, [id]);
  return tick.id === id ? tick.ms : 0;
}

function Fold({
  id,
  open,
  children,
}: {
  id: string;
  open: boolean;
  children: ReactNode;
}) {
  return (
    <div id={id} className="krs-fold" inert={!open} data-open={open}>
      <div>{children}</div>
    </div>
  );
}

function useNavigation(ids: string[], columns: number) {
  const [focus, setFocus] = useState<string>();
  return (id: string, index: number) => ({
    tabIndex: (focus && ids.includes(focus) ? focus : ids[0]) === id ? 0 : -1,
    onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
      const targets: Record<string, number> = {
        Home: 0,
        End: ids.length - 1,
        ArrowRight: index + 1,
        ArrowLeft: index - 1,
        ArrowDown: index + columns,
        ArrowUp: index - columns,
      };
      const next = targets[event.key];
      if (next === undefined) return;
      event.preventDefault();
      if (ids[next] === undefined) return;
      setFocus(ids[next]);
      event.currentTarget
        .closest('[role="group"]')
        ?.querySelectorAll("button")
        [next]?.focus();
    },
    onFocus: () => setFocus(id),
  });
}

type Highlight = { kind?: string; model?: string; step?: string };
export function KalosReasoningSummary({
  steps,
  models = [],
  sources = [],
  sourceCount,
  running,
  estimate,
  kinds,
  agent,
  defaultOpen = false,
  className = "",
}: KalosReasoningSummaryProps) {
  const uid = useId();
  const [expanded, setExpanded] = useState<string>();
  const [panel, setPanel] = useState<"steps" | "sources" | null>(
    defaultOpen ? "steps" : null,
  );
  const [hover, setHover] = useState<Highlight>();
  const [focus, setFocus] = useState<Highlight>();
  const active =
    hover ??
    focus ??
    (models.some((m) => m.id === expanded) ? { model: expanded } : undefined);
  const busy = running ?? steps.some((s) => s.running);
  const current = busy
    ? steps.find((s) => s.running && s.ms === undefined)?.id
    : undefined;
  const elapsed = useStepClock(current);
  const rows = steps.map((s) => ({
    ...s,
    ms: s.id === current ? elapsed : valid(s.ms),
  }));
  const total = rows.reduce((sum, s) => sum + s.ms, 0);
  const rest = Math.max(
    0,
    (valid(estimate) || (busy ? total * 1.25 : 0)) - total,
  );
  const count = Math.max(sources.length, Math.floor(valid(sourceCount)));
  const groups = new Map<string, number>();
  const byModel = new Map<string, typeof rows>();
  const modelMap = new Map(models.map((m) => [m.id, m]));
  for (const row of rows) {
    groups.set(row.kind, (groups.get(row.kind) ?? 0) + row.ms);
    if (row.model) {
      if (!byModel.has(row.model)) byModel.set(row.model, []);
      byModel.get(row.model)!.push(row);
    }
  }
  const navigateKind = useNavigation([...groups.keys()], 2);
  const navigateModel = useNavigation(
    models.map((m) => m.id),
    1,
  );
  const kindFor = (key: string): ReasonKind =>
    (kinds && Object.hasOwn(kinds, key) ? kinds[key] : undefined) ??
    defaults.get(key) ?? { label: key, color: "var(--krs-muted)" };
  const icon = (key: string) => {
    const kind = kindFor(key);
    return (
      <span aria-hidden className="krs-icon">
        {kind.icon ?? <Square />}
      </span>
    );
  };
  const matches = (s: ReasonStep) =>
    !active ||
    (active.step !== undefined
      ? s.id === active.step
      : active.kind !== undefined
        ? s.kind === active.kind
        : s.model === active.model);
  const highlight = (value: Highlight) => ({
    onMouseEnter: () => setHover(value),
    onMouseLeave: () => setHover(undefined),
    onFocus: (e: React.FocusEvent<HTMLButtonElement>) => {
      if (e.currentTarget.matches(":focus-visible")) setFocus(value);
    },
    onBlur: () => setFocus(undefined),
  });
  const pattern = agent
    ? Array.from(agent.id).reduce(
        (hash, c) => (hash * 31 + c.charCodeAt(0)) >>> 0,
        17,
      )
    : 0b101101010;
  const sourceLogo = (s: ReasonSource) => (
    <span className="krs-tile" key={s.name} title={s.name} aria-hidden>
      {s.logo ?? s.name[0]}
    </span>
  );
  return (
    <section
      className={"kalos-reasoning-summary " + className}
      aria-label="推理摘要"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (e.target instanceof HTMLAnchorElement)
            document.getElementById(uid + "-trigger")?.focus();
          setExpanded(undefined);
          setPanel(null);
        }
      }}
    >
      <style href={summaryHref} precedence="kalos">
        {summaryCss}
      </style>
      <div className="krs-main">
        <div className="krs-head">
          <span
            className="krs-mark"
            aria-hidden
            data-busy={busy}
            style={{ color: agent?.color }}
          >
            {Array.from({ length: 9 }, (_, i) => (
              <i
                key={i}
                data-lit={!!((pattern || 1) & (1 << i))}
                style={{ animationDelay: i * 120 + "ms" }}
              />
            ))}
          </span>
          <span className={busy ? "krs-live" : undefined}>
            {busy ? "Reasoning" : "Reasoned for"}
          </span>
          <b>{duration(total)}</b>
        </div>
        <div
          className="krs-bar"
          role="img"
          aria-label={
            Array.from(
              groups,
              ([key, ms]) => kindFor(key).label + " " + duration(ms),
            ).join("，") || "暂无步骤"
          }
        >
          {rows.map((s) => (
            <i
              key={s.id}
              title={
                (s.label || kindFor(s.kind).label) + " · " + duration(s.ms)
              }
              style={{ background: kindFor(s.kind).color, flexGrow: s.ms }}
              data-running={busy && s.running}
              data-dim={!matches(s)}
              onMouseEnter={() => setHover({ step: s.id })}
              onMouseLeave={() => setHover(undefined)}
            />
          ))}
          {(rest > 0 || !total) && <i style={{ flexGrow: rest || 1 }} />}
        </div>
        <div
          className="krs-kinds"
          role="group"
          aria-label="步骤分类"
          style={{ height: Math.ceil(groups.size / 2) * 28 }}
        >
          {Array.from(groups, ([key, ms], index) => {
            const nav = navigateKind(key, index),
              events = highlight({ kind: key });
            return (
              <button
                key={key}
                type="button"
                {...nav}
                {...events}
                onFocus={(e) => {
                  nav.onFocus();
                  events.onFocus(e);
                }}
                data-dim={
                  !!active && !rows.some((s) => s.kind === key && matches(s))
                }
              >
                {icon(key)}
                <span className="krs-name" title={kindFor(key).label}>
                  {kindFor(key).label}
                </span>
                <span>{duration(ms)}</span>
              </button>
            );
          })}
        </div>
      </div>
      {!!models.length && (
        <div className="krs-models" role="group" aria-label="模型">
          {models.map((m, index) => {
            const own = byModel.get(m.id) ?? [];
            const time = duration(own.reduce((sum, s) => sum + s.ms, 0));
            const totals = new Map<string, number>();
            for (const s of own)
              totals.set(s.kind, (totals.get(s.kind) ?? 0) + s.ms);
            const dominant = [...totals].sort((a, b) => b[1] - a[1])[0]?.[0];
            const open = expanded === m.id;
            const nav = navigateModel(m.id, index),
              events = highlight({ model: m.id });
            const facts = [
              m.provider,
              own.length + " 个步骤",
              m.tokens &&
                tokens(valid(m.tokens.input) + valid(m.tokens.output)),
              m.cost != null && "$" + valid(m.cost).toFixed(2),
            ].filter(Boolean);
            return (
              <div
                key={m.id}
                className="krs-model"
                data-dim={
                  !!active && active.model !== m.id && !own.some(matches)
                }
              >
                <button
                  type="button"
                  {...nav}
                  {...events}
                  onFocus={(e) => {
                    nav.onFocus();
                    events.onFocus(e);
                  }}
                  aria-expanded={open}
                  aria-controls={uid + "-model-" + index}
                  aria-label={[
                    m.name,
                    m.role,
                    time,
                    m.effort && "推理强度" + effort[m.effort],
                  ]
                    .filter(Boolean)
                    .join("，")}
                  onClick={() => setExpanded(open ? undefined : m.id)}
                >
                  <span className="krs-tile" aria-hidden>
                    {m.logo ?? m.name[0]}
                  </span>
                  <b title={m.name}>{m.name}</b>
                  {m.effort && (
                    <span
                      className="krs-meter"
                      title={"推理强度" + effort[m.effort]}
                      style={{
                        color: dominant
                          ? kindFor(dominant).color
                          : "var(--krs-test)",
                      }}
                    >
                      {[0, 1, 2, 3].map((n) => (
                        <i
                          key={n}
                          data-lit={n <= Object.keys(effort).indexOf(m.effort!)}
                          style={{ height: 4.5 + n * 1.5 }}
                        />
                      ))}
                    </span>
                  )}
                  <span
                    className={
                      busy && own.some((s) => s.running)
                        ? "krs-role krs-live"
                        : "krs-role"
                    }
                    title={m.role}
                  >
                    {m.role}
                  </span>
                  <b>{time}</b>
                </button>
                <Fold id={uid + "-model-" + index} open={open}>
                  <div className="krs-details">
                    {!!own.length && (
                      <div className="krs-bar">
                        {own.map((s) => (
                          <i
                            key={s.id}
                            style={{
                              flexGrow: s.ms,
                              background: kindFor(s.kind).color,
                            }}
                            title={
                              (s.label || kindFor(s.kind).label) +
                              " · " +
                              duration(s.ms)
                            }
                          />
                        ))}
                      </div>
                    )}
                    <div>{facts.join("  ·  ")}</div>
                    {m.note && <span>{m.note}</span>}
                  </div>
                </Fold>
              </div>
            );
          })}
        </div>
      )}
      <div className="krs-foot">
        {count > 0 && (
          <button
            type="button"
            id={uid + "-trigger"}
            className="krs-sources"
            aria-controls={uid + "-sources"}
            aria-expanded={panel === "sources"}
            onClick={() => setPanel(panel === "sources" ? null : "sources")}
          >
            {!!sources.length && (
              <span>{sources.slice(0, 4).map(sourceLogo)}</span>
            )}
            已搜索 {count.toLocaleString("en-US")} 个来源
          </button>
        )}
        <button
          type="button"
          className="krs-toggle"
          title="步骤"
          aria-label="步骤"
          aria-expanded={panel === "steps"}
          aria-controls={uid + "-steps"}
          onClick={() => setPanel(panel === "steps" ? null : "steps")}
        >
          <List size={16} strokeWidth={1.6} />
        </button>
      </div>
      <Fold id={uid + "-steps"} open={panel === "steps"}>
        <div className="krs-list">
          {rows.map((s) => {
            const model = s.model ? modelMap.get(s.model) : undefined;
            const label = s.label || kindFor(s.kind).label;
            return (
              <div key={s.id}>
                {icon(s.kind)}
                <span
                  className={
                    busy && s.running ? "krs-name krs-live" : "krs-name"
                  }
                  title={label}
                >
                  {label}
                </span>
                {model && (
                  <span
                    className="krs-mini"
                    title={model.name}
                    aria-label={model.name}
                  >
                    {model.logo ?? model.name[0]}
                  </span>
                )}
                <span className="krs-time">{duration(s.ms)}</span>
              </div>
            );
          })}
        </div>
      </Fold>
      <Fold id={uid + "-sources"} open={panel === "sources"}>
        <div className="krs-list">
          {sources.map((s) => {
            const content = (
              <>
                {sourceLogo(s)}
                <span className="krs-name" title={s.name}>
                  {s.name}
                </span>
                <span title={s.detail}>{s.detail}</span>
              </>
            );
            return s.href ? (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {content}
              </a>
            ) : (
              <div key={s.name}>{content}</div>
            );
          })}
          {count > sources.length && (
            <div>
              另有 {(count - sources.length).toLocaleString("en-US")} 个来源
            </div>
          )}
        </div>
      </Fold>
      <span className="sr-only" role="status">
        {!busy &&
          "推理耗时 " + duration(total) + "，共 " + rows.length + " 个步骤"}
      </span>
    </section>
  );
}
