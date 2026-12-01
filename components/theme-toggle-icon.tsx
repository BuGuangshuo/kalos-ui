import { useId } from "react";

export function ThemeToggleIcon() {
  const maskId = `theme-moon-${useId()}`;
  return (
    <svg viewBox="0 0 24 24" className="theme-toggle-icon" aria-hidden="true">
      <mask id={maskId}>
        <rect width="24" height="24" fill="white" />
        <circle
          className="theme-toggle-cutout"
          cx="16.5"
          cy="7.5"
          r="7"
          fill="black"
        />
      </mask>
      <g mask={`url(#${maskId})`}>
        <circle
          className="theme-toggle-disc"
          cx="12"
          cy="12"
          r="5"
          fill="currentColor"
        />
      </g>
      <g
        className="theme-toggle-rays"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      >
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" />
      </g>
    </svg>
  );
}
