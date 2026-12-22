"use client";

import { useId, useState, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { styleHref, styleText } from "@/components/ui/kalos-layer-stack-styles";

// Adapted from affectUI Layer Stack (MIT). The notice ships with the styles.
export type LayerStackItem = {
  /** Main line of the entry */
  title: string;
  /** Short muted hint on the right */
  hint?: string;
  /** Icon drawn onto the layer: one of the built-in names */
  icon?: LayerIcon;
};

export type LayerIcon = "bolt" | "database" | "plug" | "spark" | "pulse";

export type LayerStackProps = {
  /** Up to five entries, top layer first */
  items?: LayerStackItem[];
  /** Entry to start on */
  defaultIndex?: number;
  /** Time per entry while it plays on its own, in ms */
  interval?: number;
  /** Called when an entry is picked by the user */
  onChange?: (index: number) => void;
  className?: string;
  style?: CSSProperties;
};

const defaultItems: LayerStackItem[] = [
  { title: "Triggered by events", hint: "Webhooks", icon: "bolt" },
  { title: "Grounded in your data", hint: "Context", icon: "database" },
  { title: "Connected to your apps", hint: "APIs", icon: "plug" },
  { title: "Works with any model", hint: "Routing", icon: "spark" },
  { title: "Traced at every step", hint: "Logs", icon: "pulse" },
];

/* Layer geometry on the 600 × 400 grid */
const SIZE = 104; // side of a layer before the isometric projection (rhombus 208 × 104)
const STEP = 26; // vertical distance between resting layers
const GAP = 34; // the chosen layer lifts off the ones below it
const ABOVE = 24; // and the layers above it lift a little further, so it shows
const THICK = 9; // layer thickness
const CX = 168; // stack centre
const TOP = 109; // y of the top layer's back corner when nothing is lifted

export function KalosLayerStack({
  items = defaultItems,
  defaultIndex = 0,
  interval = 2600,
  onChange,
  className = "",
  style,
}: LayerStackProps) {
  const id = "kls" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const list = (items.length ? items : defaultItems).slice(0, 5);
  const last = list.length - 1;
  const [index, setIndex] = useState(() => Math.max(0, Math.min(Math.trunc(defaultIndex) || 0, last)));
  const active = Math.min(index, last);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [picked, setPicked] = useState(false);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (hovered || focused || picked || list.length < 2 || interval <= 0) return;
    const timer = window.setInterval(() => setIndex(i => (Math.min(i, last) + 1) % list.length), interval);
    return () => window.clearInterval(timer);
  }, [hovered, focused, picked, interval, last, list.length]);

  const pick = (i: number) => {
    setPicked(true);
    setIndex(i);
    onChange?.(i);
  };

  // The bottom layer stays grounded. Open extra space above the active face.
  const yOf = (i: number) => TOP + i * STEP - (i < active ? GAP + ABOVE : i === active && active < last ? GAP : 0);

  return (
    <div className={`kalos-layer-stack ${className}`} style={style}>
      <style href={styleHref} precedence="kalos">{styleText}</style>
      <div
        className="kls-frame"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
      >
        <svg className="kls-stack" viewBox="0 0 600 400" aria-hidden="true">
          <defs>
            <filter id={`${id}-glow`} x="-60%" y="-120%" width="220%" height="340%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
          </defs>

          {/* Bottom layer first, so the upper ones overlap it */}
          {list
            .map((item, i) => (
              <g
                key={i}
                className="kls-layer"
                data-active={i === active ? "" : undefined}
                data-above={i < active ? "" : undefined}
                style={{ transform: `translate(${CX}px, ${yOf(i)}px)` }}
              >
                {/* Glow just beneath this layer – fades in while it's the chosen one, same strength on every layer */}
                <ellipse className="kls-glow" cx={0} cy={SIZE / 2 + THICK + 18} rx={70} ry={24} filter={`url(#${id}-glow)`} />
                {/* Thickness: the same rhombus, shifted down, peeks out below the top face */}
                <g transform={`translate(0 ${THICK}) matrix(1 0.5 -1 0.5 0 0)`}>
                  <rect className="kls-side" width={SIZE} height={SIZE} rx={9} />
                  <rect className="kls-side-on" width={SIZE} height={SIZE} rx={9} />
                </g>
                <g transform="matrix(1 0.5 -1 0.5 0 0)">
                  <rect className="kls-face" width={SIZE} height={SIZE} rx={9} />
                  <rect className="kls-face-on" width={SIZE} height={SIZE} rx={9} />
                  <g className="kls-icon" transform={`translate(${SIZE / 2 - 18} ${SIZE / 2 - 18}) scale(1.5)`}>
                    {icons[item.icon ?? "bolt"]}
                  </g>
                </g>
              </g>
            ))
            .reverse()}
        </svg>

        <div className="kls-menu" role="tablist" aria-label="图层" aria-orientation="vertical">
          <span className="kls-pill" aria-hidden="true" style={{ transform: `translateY(calc(${active} * var(--kls-row)))` }} />
          {list.map((item, i) => (
            <button
              key={i}
              ref={node => { buttons.current[i] = node; }}
              type="button"
              role="tab"
              aria-selected={i === active}
              tabIndex={i === active ? 0 : -1}
              className="kls-row"
              onClick={() => pick(i)}
              onKeyDown={(e) => {
                const next = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? i - 1 : null;
                if (next === null) return;
                e.preventDefault();
                const n = (next + list.length) % list.length;
                pick(n);
                buttons.current[n]?.focus();
              }}
            >
              <span className="kls-title">{item.title}</span>
              {item.hint && <span className="kls-hint">{item.hint}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const icons: Record<LayerIcon, ReactNode> = {
  bolt: <path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z" />,
  database: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
    </>
  ),
  plug: <path d="M9 3v5M15 3v5M6.5 8h11v3a5.5 5.5 0 0 1-11 0V8ZM12 16.5V21" />,
  spark: <path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7ZM18.5 15.5c.2 1.5.8 2.1 2.3 2.3-1.5.2-2.1.8-2.3 2.3-.2-1.5-.8-2.1-2.3-2.3 1.5-.2 2.1-.8 2.3-2.3Z" />,
  pulse: <path d="M3 12h4l2.5-6 5 12 2.5-6h4" />,
};
