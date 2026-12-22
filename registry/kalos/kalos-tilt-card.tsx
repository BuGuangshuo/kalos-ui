"use client";

import { useEffect, useId, useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { styleHref, styleText } from "@/components/ui/kalos-tilt-card-styles";

export type KalosTiltCardProps = {
  children?: ReactNode;
  maxTilt?: number;
  glare?: boolean;
  scale?: number;
  perspective?: number;
  className?: string;
  style?: CSSProperties;
};

function McLarenCard() {
  const id = useId();
  return (
    <svg
      className="ktc-face" viewBox="45 19 538 339" role="img"
      aria-label="McLaren Formula 1 Team 和 HSBC UK 联名 World Elite Mastercard 借记卡"
      fill="currentColor"
    >
      <defs>
        <linearGradient id={id + "-foil"} x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#565657" />
          <stop offset=".46" stopColor="#737578" />
          <stop offset="1" stopColor="#44474a" />
        </linearGradient>
        <linearGradient id={id + "-silver"} x1="0" y1="1" x2="1" y2=".4">
          <stop stopColor="#f0eee7" />
          <stop offset=".52" stopColor="#b9babc" />
          <stop offset="1" stopColor="#d6d7d9" />
        </linearGradient>
        <linearGradient id={id + "-rim"} x2=".4" y2="1">
          <stop stopColor="#fff5da" />
          <stop offset=".48" stopColor="#938975" />
          <stop offset="1" stopColor="#353536" />
        </linearGradient>
      </defs>

      {/* Tonal speedmark across the black finish. */}
      <path fillOpacity=".024" d="M45 125C160 73 310 21 419 31C553 44 483 154 203 350C330 178 241 140 45 165Z" />

      <g aria-hidden="true">
        <path fill="var(--ktc-papaya)" d="M219 56C227 52 242 47 248 48C255 49 247 56 234 65C244 54 234 53 219 56Z" />
        <path d="M77 73 95 58H101V68L113 58H117V73H111V64L100 73H95V64L84 73Z" />
        <path d="M138 60V63.5H127Q124 63.5 124 66.5T127 69.5H138V73H126Q118 73 118 66.5T126 60Z" />
        <path d="M139.5 58H145.5V69.5H152V73H139.5Z" />
        <path fillRule="evenodd" d="M155 60H168Q174.5 60 174.5 65V69Q174.5 73 169 73H159Q153.5 73 153.5 69T159 65H169Q169 63.3 166.5 63.3H155ZM169 68H160.5A1.1 1.1 0 0 0 160.5 70.2H167Q169 70.2 169 68Z" />
        <path d="M176 73V65Q176 60 182 60H189V63.5H184Q181.5 63.5 181.5 66V73Z" />
        <path fillRule="evenodd" d="M209 73H197Q188.5 73 188.5 66.5T197 60H203Q210 60 210 64.5Q210 68 205 68H194.5Q194.5 69.8 197 69.8H209ZM194.5 65.2H203.5A1 1 0 0 0 203.5 63.2H197Q194.5 63.2 194.5 65.2Z" />
        <path d="M211.5 73V60H224Q231 60 231 65.5V73H225.5V66Q225.5 63.5 223 63.5H217V73Z" />
        <text x="110" y="91" fontSize="8" fontWeight="700" letterSpacing="4" textLength="124" lengthAdjust="spacing">FORMULA 1 TEAM</text>
      </g>

      <path fill="none" stroke="currentColor" strokeWidth="3.7" strokeLinecap="round"
        d="M532 63Q534.5 68 532 73M538.5 60Q542.5 68 538.5 76M545.5 56.5Q551.5 68 545.5 79.5M552.5 53Q560.5 68 552.5 83" />
      <g textAnchor="end" fontSize="20">
        <text x="556" y="186" fontWeight="650" textLength="102" lengthAdjust="spacingAndGlyphs">world elite</text>
        <text x="556" y="205.5" textLength="50" lengthAdjust="spacingAndGlyphs">debit</text>
      </g>

      <g transform="translate(77 312)">
        <path fill="var(--ktc-hsbc)" d="M0 9.5 9.5 0H29L38.5 9.5 29 19H9.5Z" />
        <path d="M9.5 0V19L29 0V19Z" />
        <text x="42" y="13.5" fontSize="11" letterSpacing="-.3"><tspan fontWeight="700">HSBC</tspan> UK</text>
      </g>

      <g strokeWidth="1.2">
        <circle cx="502.5" cy="295" r="24.5" fill={`url(#${id}-foil)`} stroke={`url(#${id}-rim)`} />
        <circle cx="533" cy="295" r="24.5" fill={`url(#${id}-silver)`} />
        <path d="M517.75 275.825a24.5 24.5 0 0 0 0 38.35 24.5 24.5 0 0 0 0-38.35Z"
          fill="#a9a9aa" stroke={`url(#${id}-rim)`} />
        <text x="481" y="333" fontSize="13" fontWeight="500" textLength="73" lengthAdjust="spacingAndGlyphs">mastercard</text>
        <text x="555" y="333" fontSize="3.5">®</text>
      </g>
    </svg>
  );
}

export function KalosTiltCard({
  children, maxTilt = 10, glare = true, scale = 1.02, perspective = 900, className = "", style,
}: KalosTiltCardProps) {
  const frame = useRef(0);
  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function track({ pointerType, currentTarget, clientX, clientY }: PointerEvent<HTMLDivElement>) {
    if (pointerType === "touch") return;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const card = surface.current;
      if (!card) return;
      // Measure the stationary wrapper so perspective never shifts the pointer origin.
      const rect = currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const y = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
      card.style.setProperty("--ktc-rx", ((1 - 2 * y) * maxTilt).toFixed(2) + "deg");
      card.style.setProperty("--ktc-ry", ((2 * x - 1) * maxTilt).toFixed(2) + "deg");
      card.style.setProperty("--ktc-x", (100 * x).toFixed(1) + "%");
      card.style.setProperty("--ktc-y", (100 * y).toFixed(1) + "%");
      card.dataset.tracking = "";
    });
  }

  function reset() {
    cancelAnimationFrame(frame.current);
    if (surface.current) delete surface.current.dataset.tracking;
  }

  return (
    <div
      className={`kalos-tilt-card ktc-root ${className}`}
      style={{ perspective, "--ktc-scale": scale, ...style } as CSSProperties}
      onPointerEnter={track} onPointerMove={track} onPointerLeave={reset} onPointerCancel={reset}
    >
      <style href={styleHref} precedence="default">{styleText}</style>
      <div ref={surface} className="ktc-surface">
        {children ?? <McLarenCard />}
        {glare && <span className="ktc-glare" aria-hidden="true" />}
      </div>
    </div>
  );
}
