import { useId, type CSSProperties } from "react";
import { styleHref, styleText } from "@/components/ui/kalos-enrichment-orbit-styles";

// Adapted from affectUI Enrichment Orbit (MIT). The notice ships with the styles.
export type EnrichmentOrbitProps = {
  className?: string;
  label?: string;
  style?: CSSProperties;
};

const nodeDelays = ["0s", "-7.33s", "-14.66s"];

function TileShadow({ id, node = false }: { id: string; node?: boolean }) {
  const inset = node ? "-60%" : "-30%";
  const size = node ? "220%" : "160%";
  return (
    <filter id={id} x={inset} y={inset} width={size} height={size}>
      <feGaussianBlur in="SourceAlpha" stdDeviation={node ? 2.5 : 4} result="blur" />
      <feOffset in="blur" dy={node ? 2 : 3} result="offset" />
      <feFlood floodOpacity={node ? "var(--keo-node-shadow)" : "var(--keo-tile-shadow)"} result="color" />
      <feComposite in="color" in2="offset" operator="in" result="drop" />
      <feOffset in="SourceAlpha" dy={node ? -3 : -4} result="up" />
      <feComposite in="SourceAlpha" in2="up" operator="out" result="sliver" />
      <feFlood floodColor="var(--keo-sliver)" result="innerColor" />
      <feComposite in="innerColor" in2="sliver" operator="in" result="inner" />
      <feMerge>
        <feMergeNode in="drop" />
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="inner" />
      </feMerge>
    </filter>
  );
}

export function KalosEnrichmentOrbit({
  className = "", label = "三个数据节点环绕 Grok 图标运行", style,
}: EnrichmentOrbitProps) {
  const id = "keo" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <div className={`kalos-enrichment-orbit ${className}`} style={style} role="img" aria-label={label}>
      <style href={styleHref} precedence="kalos">{styleText}</style>
      <svg className="keo-art" viewBox="0 0 320 240" aria-hidden="true">
        <defs>
          <TileShadow id={`${id}-tile`} />
          <TileShadow id={`${id}-node`} node />
          {/* Comet gradient, fading out at both ends */}
          <linearGradient id={`${id}-comet`}>
            <stop offset="0%" stopColor="var(--keo-coral)" stopOpacity="0" />
            <stop offset="22%" stopColor="var(--keo-peach)" stopOpacity="0.9" />
            <stop offset="50%" stopColor="var(--keo-lilac)" stopOpacity="0.9" />
            <stop offset="78%" stopColor="var(--keo-blue)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--keo-blue)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Two concentric rings */}
        <g fill="none" stroke="var(--keo-ring)" strokeWidth="1.2">
          <circle cx="160" cy="120" r="56" strokeOpacity="0.45" />
          <circle cx="160" cy="120" r="80" />
        </g>

        {/* Comets running around each ring in opposite directions */}
        <g className="keo-spin">
          <path
            fill="none"
            stroke={`url(#${id}-comet)`}
            strokeWidth="1.6"
            strokeLinecap="round"
            d="M114.1 54.5 A80 80 0 0 1 205.9 54.5"
          />
        </g>
        <g className="keo-spin keo-reverse">
          <path
            fill="none"
            stroke={`url(#${id}-comet)`}
            strokeWidth="1.6"
            strokeLinecap="round"
            d="M120.4 80.4 A56 56 0 0 1 199.6 80.4"
          />
        </g>

        <rect x="134" y="94" width="52" height="52" rx="12" fill="var(--keo-tile)" stroke="var(--keo-edge)" strokeWidth="0.5" filter={`url(#${id}-tile)`} />
        <svg x="147" y="107" width="26" height="26" viewBox="0 0 33.4 32" overflow="visible" fill="var(--keo-mark)">
          <path d="M12.8734 20.5407L23.9549 12.3506C24.4982 11.9491 25.2747 12.1057 25.5336 12.7294C26.896 16.0185 26.2873 19.9712 23.5766 22.6851C20.866 25.3989 17.0944 25.9941 13.6471 24.6386L9.88123 26.3843C15.2826 30.0806 21.8416 29.1665 25.9403 25.0601C29.1914 21.8051 30.1983 17.3683 29.2568 13.3673L29.2653 13.3758C27.9 7.49809 29.601 5.14871 33.0853 0.344576C33.1677 0.230667 33.2502 0.116757 33.3327 0L28.7476 4.59055V4.57631L12.8706 20.5436" />
          <path d="M10.5867 22.5312C6.70979 18.8234 7.37821 13.0852 10.6862 9.77618C13.1323 7.3271 17.14 6.32755 20.6385 7.79698L24.3959 6.05986C23.719 5.57005 22.8514 5.04322 21.8559 4.67301C17.3562 2.81914 11.969 3.7418 8.31115 7.40114C4.79271 10.9238 3.68626 16.3402 5.58628 20.9621C7.0056 24.4164 4.67893 26.8597 2.3352 29.3259C1.50465 30.2001 0.67126 31.0744 0 31.9999L10.5838 22.534" />
        </svg>

        {/* Three nodes orbiting the outer ring, 120° apart; the inner group turns back so the icons stay upright */}
        {nodeDelays.map((delay) => (
          <g key={delay} className="keo-orbit" style={{ animationDelay: delay }}>
            <g className="keo-upright" style={{ animationDelay: delay }}>
              <circle cx="160" cy="40" r="17" fill="var(--keo-tile)" stroke="var(--keo-edge)" strokeWidth="0.5" filter={`url(#${id}-node)`} />
              <g transform="translate(154 34) scale(0.0288)" fill="var(--keo-icon)" fillOpacity="var(--keo-icon-opacity)">
                <path d="M278 88C278 115.614 300.386 138 328 138H366C393.614 138 416 160.386 416 188V228C416 255.614 393.614 278 366 278H328C300.386 278 278 300.386 278 328V366C278 393.614 255.614 416 228 416H188C160.386 416 138 393.614 138 366V328C138 300.386 115.614 278 88 278H50C22.3858 278 0 255.614 0 228V188C0 160.386 22.3858 138 50 138H88C115.614 138 138 115.614 138 88V50C138 22.3858 160.386 0 188 0H228C255.614 0 278 22.3858 278 50V88ZM140 226C140 253.614 162.386 276 190 276H226C253.614 276 276 253.614 276 226V190C276 162.386 253.614 140 226 140H190C162.386 140 140 162.386 140 190V226Z" />
              </g>
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
