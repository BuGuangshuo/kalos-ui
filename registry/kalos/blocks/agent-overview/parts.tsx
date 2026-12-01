import type { ComponentProps, ReactNode } from "react";

export type AgentCardProps = {
  /** Frame heading. */
  title?: string;
  /** Small mark before the title. */
  icon?: ReactNode;
  /** Label of the top-right button. */
  actionLabel?: string;
  /** Shows the top-right button. */
  onAction?: () => void;
  className?: string;
};

export type AgentRef = { id: string; name: string };

type FrameProps = Omit<ComponentProps<"div">, "title"> & {
  kind: string;
  heading: string;
  icon: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
};

export const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ");

export function CardFrame({ kind, heading, icon, actionLabel = "Open", onAction, className, children, ...rest }: FrameProps) {
  return (
    <div {...rest} className={cx("kao-card", `kao-${kind}`, className)}>
      <header className="kao-head">
        <span className="kao-icon">{icon}</span>
        <span className="kao-title" title={heading}>{heading}</span>
        {onAction ? (
          <button type="button" className="kao-open" onClick={onAction}>
            {actionLabel}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 12h16m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ) : null}
      </header>
      {children}
    </div>
  );
}

export function Pill({ label, value, className }: { label: string; value: ReactNode; className?: string }) {
  return (
    <span className={cx("kao-pill", className)}>
      {label}
      <span className="kao-sep">·</span>
      <b>{value}</b>
    </span>
  );
}

// A mirrored 3 × 3 pixel mark derived from the agent id, so every agent keeps the same face.
function pixels(id: string) {
  let seed = 0;
  for (const char of id) seed = (seed * 31 + char.charCodeAt(0)) >>> 0;
  for (let attempt = 0; attempt < 64; attempt++) {
    const bits = (seed >>> attempt % 26) & 63;
    const cells = [0, 1, 2].flatMap((row) => {
      const side = (bits >> (row * 2)) & 1;
      return [side, (bits >> (row * 2 + 1)) & 1, side];
    });
    if (cells.filter(Boolean).length >= 5) return cells;
    seed = (seed * 1103515245 + 12345) >>> 0;
  }
  return [1, 0, 1, 0, 1, 0, 1, 0, 1];
}

export function AgentMark({ id, busy }: { id: string; busy?: boolean }) {
  return (
    <span className="kao-mark" data-busy={busy ? "" : undefined} aria-hidden="true">
      {pixels(id).map((on, index) => (
        <i
          key={index}
          data-on={on ? "" : undefined}
          style={{ animationDelay: `${(Math.floor(index / 3) + (index % 3)) * 120}ms` }}
        />
      ))}
    </span>
  );
}

const stroke = { stroke: "currentColor", strokeWidth: 1.5 } as const;

export const icons = {
  bolt: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M9.2 1.6 3.4 9h4.1l-.9 5.4L12.6 7H8.4l.8-5.4Z" fill="currentColor" />
    </svg>
  ),
  stopwatch: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="9" r="5.25" {...stroke} />
      <path d="M8 6.5V9l1.6 1.2M6.5 1.75h3m2.7 2.55.9-.9" {...stroke} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  coins: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <ellipse cx="8" cy="5" rx="5.25" ry="2.5" {...stroke} />
      <path
        d="M2.75 5v6c0 1.38 2.35 2.5 5.25 2.5s5.25-1.12 5.25-2.5V5m-10.5 3c0 1.38 2.35 2.5 5.25 2.5s5.25-1.12 5.25-2.5"
        {...stroke}
      />
    </svg>
  ),
  pulse: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M1.5 8.5h2.6l1.6-4 2.6 8 1.8-5.5 1 1.5h3.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  route: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="3.5" cy="12.5" r="2" fill="currentColor" />
      <circle cx="12.5" cy="3.5" r="2" fill="currentColor" />
      <path d="M5.5 12.5H10a2.25 2.25 0 0 0 0-4.5H6a2.25 2.25 0 0 1 0-4.5h4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
    </svg>
  ),
  calendar: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="2" y="3" width="12" height="11" rx="2.5" {...stroke} />
      <path d="M5.25 1.75v2.5m5.5-2.5v2.5M2 6.75h12" {...stroke} strokeLinecap="round" />
      <rect x="5" y="9" width="6" height="2.5" rx="1" fill="currentColor" />
    </svg>
  ),
};
