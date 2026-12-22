// Generated from design/white-arrows-transparent.svg by pnpm brand:build.
export function WorkspaceLogo({ size = 18, className, framed = true }: {
  size?: number;
  className?: string;
  framed?: boolean;
}) {
  return (
    <svg aria-hidden="true" className={className} width={size} height={size}
      viewBox="66.5 59 140 140" fill={framed ? "#ffffff" : "var(--kalos-brand-fill, currentColor)"}>
      {framed && (
        <rect x="68.6" y="61.1" width="135.8" height="135.8"
          rx="40.6" fill="#0b0c0f" stroke="#28292c" strokeWidth="4.2" />
      )}
      <g transform={framed ? "translate(64.155 60.630) scale(0.53)" : undefined}>
        <path d="M123.72 66.72 A18.04 18.04 0 0 1 149.23 92.23 L118.85 122.61 A9 9 0 0 0 118.85 135.34 L130.45 146.94 H87.02 A18.04 18.04 0 0 1 74.26 116.14 Z" />
        <path d="M149.14 191.14 A18 18 0 0 1 123.68 165.68 L154.25 135.11 A9 9 0 0 0 154.25 122.38 L142.84 110.97 H185.56 A18 18 0 0 1 198.29 141.70 Z" />
      </g>
    </svg>
  );
}
